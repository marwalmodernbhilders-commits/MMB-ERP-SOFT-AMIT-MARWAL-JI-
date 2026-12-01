const http = require('node:http');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(process.env.DB_PATH || 'erp.sqlite');
db.exec(`
  PRAGMA foreign_keys=ON;
  CREATE TABLE IF NOT EXISTS records(
    id INTEGER PRIMARY KEY,
    kind TEXT NOT NULL,
    name TEXT NOT NULL,
    client INTEGER REFERENCES records(id),
    project INTEGER REFERENCES records(id),
    site INTEGER REFERENCES records(id),
    invoice INTEGER REFERENCES records(id),
    amount INTEGER NOT NULL DEFAULT 0 CHECK(amount >= 0),
    date TEXT NOT NULL,
    due_date TEXT,
    status TEXT NOT NULL,
    notes TEXT NOT NULL,
    ref TEXT UNIQUE,
    created TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS idx_kind ON records(kind);
  CREATE TABLE IF NOT EXISTS drawing_images(
    id INTEGER PRIMARY KEY,
    record_id INTEGER NOT NULL REFERENCES records(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    sha256 TEXT NOT NULL,
    bytes INTEGER NOT NULL CHECK(bytes > 0 AND bytes <= 1048576),
    data BLOB NOT NULL,
    created TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(record_id, sha256)
  );
  CREATE INDEX IF NOT EXISTS idx_drawing_images_record ON drawing_images(record_id);
  CREATE TABLE IF NOT EXISTS audit(
    id INTEGER PRIMARY KEY,
    record_id INTEGER,
    action TEXT,
    at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

const recordColumns = new Set(db.prepare('PRAGMA table_info(records)').all().map(column => column.name));
if (!recordColumns.has('invoice')) db.exec('ALTER TABLE records ADD COLUMN invoice INTEGER REFERENCES records(id)');
if (!recordColumns.has('due_date')) db.exec('ALTER TABLE records ADD COLUMN due_date TEXT');

const kinds = [
  'Clients', 'Projects', 'Sites', 'Payments', 'Expenses', 'Tasks',
  'Site Visits', 'Materials', 'Employees', 'Labour', 'Contractors',
  'Suppliers', 'Purchases', 'Daily Progress', 'Drawings',
  'Quotations', 'Invoices'
];

const staticFiles = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/style.css': ['style.css', 'text/css']
};

function send(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(JSON.stringify(data));
}

async function body(req) {
  let value = '';
  for await (const chunk of req) {
    value += chunk;
    if (value.length > 65536) throw Error('Request too large');
  }
  return JSON.parse(value || '{}');
}

async function rawBody(req, maxBytes) {
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > maxBytes) throw Error('Image exceeds the 1 MB limit');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function validImageSignature(mimeType, data) {
  if (mimeType === 'image/png') return data.length >= 8 && data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mimeType === 'image/jpeg') return data.length >= 3 && data[0] === 255 && data[1] === 216 && data[2] === 255;
  if (mimeType === 'image/gif') return data.length >= 6 && ['GIF87a', 'GIF89a'].includes(data.subarray(0, 6).toString('ascii'));
  if (mimeType === 'image/webp') return data.length >= 12 && data.subarray(0, 4).toString('ascii') === 'RIFF' && data.subarray(8, 12).toString('ascii') === 'WEBP';
  return false;
}

function safeImageName(value) {
  let name = 'drawing-reference';
  if (value) {
    try {
      name = decodeURIComponent(value);
    } catch {
      throw Error('Invalid image filename');
    }
  }
  name = name.replace(/[\\/\0-\x1f\x7f]/g, '_').trim().slice(0, 180);
  return name || 'drawing-reference';
}

function today() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

function dateAfter(date, days) {
  const result = new Date(date + 'T12:00:00Z');
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

function createClientFollowUp(clientId, clientName) {
  const ref = 'AUTO-FU-' + clientId;
  const existing = db.prepare('SELECT id, client, kind FROM records WHERE ref=?').get(ref);
  if (existing) {
    if (existing.kind === 'Tasks' && existing.client === clientId) return Number(existing.id);
    throw Error('Generated client follow-up reference already exists');
  }

  const result = db.prepare(
    'INSERT INTO records(kind,name,client,amount,date,status,notes,ref) VALUES(?,?,?,?,?,?,?,?)'
  ).run(
    'Tasks',
    'Follow up with ' + clientName,
    clientId,
    0,
    dateAfter(today(), 14),
    'Pending',
    'Automatically scheduled 14 days after client creation.',
    ref
  );
  db.prepare('INSERT INTO audit(record_id,action) VALUES(?,?)').run(result.lastInsertRowid, 'create');
  return Number(result.lastInsertRowid);
}

function clientNameKey(name) {
  return String(name || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
}

function resolveProjectClient(record) {
  if (record.kind !== 'Projects') return null;

  const name = String(record.clientName || '').trim().replace(/\s+/g, ' ');
  if (!name) {
    if (record.client) return null;
    throw Error('A client name is required for projects');
  }

  const key = clientNameKey(name);
  const existing = db.prepare('SELECT id, name FROM records WHERE kind=? ORDER BY id').all('Clients')
    .find(client => clientNameKey(client.name) === key);
  if (existing) {
    record.client = Number(existing.id);
    return null;
  }

  const result = db.prepare(
    'INSERT INTO records(kind,name,amount,date,status,notes) VALUES(?,?,?,?,?,?)'
  ).run('Clients', name, 0, record.date, 'Active', '');
  const clientId = Number(result.lastInsertRowid);
  db.prepare('INSERT INTO audit(record_id,action) VALUES(?,?)').run(clientId, 'create');
  record.client = clientId;
  return createClientFollowUp(clientId, name);
}

function validateRecord(record) {
  if (
    !kinds.includes(record.kind) ||
    typeof record.name !== 'string' ||
    !record.name.trim() ||
    !/^\d{4}-\d{2}-\d{2}$/.test(record.date) ||
    !Number.isSafeInteger(record.amount) ||
    record.amount < 0
  ) {
    throw Error('Invalid record');
  }

  if (record.kind === 'Invoices' &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(record.due_date || '') || record.due_date < record.date)) {
    throw Error('Invoice due date must be on or after the invoice date');
  }

  if (record.kind === 'Projects' && !record.client) {
    throw Error('A client name is required for projects');
  }

  for (const [field, kind] of [['client', 'Clients'], ['project', 'Projects'], ['site', 'Sites'], ['invoice', 'Invoices']]) {
    if (record[field] && !db.prepare('SELECT id FROM records WHERE id=? AND kind=?').get(record[field], kind)) {
      throw Error('Invalid ' + field);
    }
  }

  if (record.invoice && record.kind !== 'Payments') throw Error('Only payments can be linked to an invoice');

  if (['Payments', 'Expenses', 'Invoices'].includes(record.kind) &&
      (!record.project || !record.client || !record.ref)) {
    throw Error('Financial records require a client-linked project and unique reference');
  }

  if (record.project && record.client) {
    const project = db.prepare('SELECT client FROM records WHERE id=?').get(record.project);
    if (project.client && project.client !== record.client) throw Error('Project belongs to another client');
  }

  if (record.site && record.project) {
    const site = db.prepare('SELECT project FROM records WHERE id=?').get(record.site);
    if (site.project && site.project !== record.project) throw Error('Site belongs to another project');
  }
}

function normalizeRelationships(record) {
  if (record.invoice) {
    const invoice = db.prepare('SELECT client, project FROM records WHERE id=? AND kind=?').get(record.invoice, 'Invoices');
    if (!invoice) throw Error('Invalid invoice');
    if (record.project && invoice.project && record.project !== invoice.project) {
      throw Error('Invoice belongs to another project');
    }
    if (record.client && invoice.client && record.client !== invoice.client) {
      throw Error('Invoice belongs to another client');
    }
    if (!record.project && invoice.project) record.project = invoice.project;
    if (!record.client && invoice.client) record.client = invoice.client;
  }

  if (record.site) {
    const site = db.prepare('SELECT client, project FROM records WHERE id=? AND kind=?').get(record.site, 'Sites');
    if (site) {
      if (!record.project && site.project) record.project = site.project;
      if (!record.client && site.client) record.client = site.client;
    }
  }
  if (record.project && !record.client) {
    const project = db.prepare('SELECT client FROM records WHERE id=? AND kind=?').get(record.project, 'Projects');
    if (project?.client) record.client = project.client;
  }
  return record;
}

function searchRows(rows, query) {
  if (!query) return rows;
  if (query === 'pending payments') {
    return rows.filter(row => row.kind === 'Invoices' && row.status !== 'Paid');
  }
  if (query === "today's tasks") {
    return rows.filter(row => row.kind === 'Tasks' && row.date === today());
  }
  return rows.filter(row =>
    Object.values(row).join(' ').toLowerCase().includes(query) ||
    String(row.amount / 100).includes(query)
  );
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;

    if (!path.startsWith('/api/')) {
      const file = staticFiles[path];
      if (!file) return send(res, 404, { error: 'Not found' });
      res.writeHead(200, {
        'Content-Type': file[1],
        'Cache-Control': 'no-cache',
        'Content-Security-Policy': "default-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'",
        'X-Content-Type-Options': 'nosniff'
      });
      return res.end(fs.readFileSync(__dirname + '/public/' + file[0]));
    }

    if (['POST', 'PUT', 'DELETE'].includes(req.method) &&
        req.headers.origin &&
        req.headers.origin !== `http://${req.headers.host}`) {
      return send(res, 403, { error: 'Invalid origin' });
    }

    if (path === '/api/records' && req.method === 'GET') {
      let rows = db.prepare('SELECT * FROM records ORDER BY id DESC').all();
      const kind = url.searchParams.get('kind');
      const query = (url.searchParams.get('q') || '').trim().toLowerCase();
      const status = url.searchParams.get('status');
      const from = url.searchParams.get('from');
      const to = url.searchParams.get('to');

      if (kind) rows = rows.filter(row => row.kind === kind);
      if (status) rows = rows.filter(row => row.status === status);
      if (from) rows = rows.filter(row => row.date >= from);
      if (to) rows = rows.filter(row => row.date <= to);
      rows = searchRows(rows, query);

      const sort = url.searchParams.get('sort');
      const direction = url.searchParams.get('direction') === 'asc' ? 1 : -1;
      if (['id', 'name', 'kind', 'amount', 'date', 'status', 'created'].includes(sort)) {
        rows.sort((a, b) => {
          const left = a[sort] ?? '';
          const right = b[sort] ?? '';
          return (left > right ? 1 : left < right ? -1 : 0) * direction;
        });
      }

      return send(res, 200, rows);
    }

    const drawingImagesMatch = path.match(/^\/api\/records\/(\d+)\/images$/);
    if (drawingImagesMatch && ['GET', 'POST'].includes(req.method)) {
      const recordId = Number(drawingImagesMatch[1]);
      const drawing = db.prepare('SELECT id FROM records WHERE id=? AND kind=?').get(recordId, 'Drawings');
      if (!drawing) return send(res, 404, { error: 'Drawing record not found' });

      if (req.method === 'GET') {
        const images = db.prepare(
          'SELECT id, record_id AS recordId, file_name AS fileName, mime_type AS mimeType, bytes, created FROM drawing_images WHERE record_id=? ORDER BY id'
        ).all(recordId);
        return send(res, 200, images);
      }

      const mimeType = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      const allowedTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
      if (!allowedTypes.has(mimeType)) return send(res, 415, { error: 'Use a PNG, JPG, WebP or GIF image' });
      const data = await rawBody(req, 1048576);
      if (!validImageSignature(mimeType, data)) return send(res, 415, { error: 'The file contents do not match a supported image format' });

      const sha256 = crypto.createHash('sha256').update(data).digest('hex');
      const existing = db.prepare('SELECT id FROM drawing_images WHERE record_id=? AND sha256=?').get(recordId, sha256);
      if (existing) return send(res, 200, { id: Number(existing.id), duplicate: true });

      db.exec('BEGIN');
      try {
        const image = db.prepare(
          'INSERT INTO drawing_images(record_id,file_name,mime_type,sha256,bytes,data) VALUES(?,?,?,?,?,?)'
        ).run(recordId, safeImageName(req.headers['x-file-name']), mimeType, sha256, data.length, data);
        db.prepare('INSERT INTO audit(record_id,action) VALUES(?,?)').run(recordId, 'image_upload');
        db.exec('COMMIT');
        return send(res, 201, { id: Number(image.lastInsertRowid) });
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    }

    const imageReadMatch = path.match(/^\/api\/drawing-images\/(\d+)$/);
    if (imageReadMatch && req.method === 'GET') {
      const image = db.prepare('SELECT file_name, mime_type, data FROM drawing_images WHERE id=?').get(Number(imageReadMatch[1]));
      if (!image) return send(res, 404, { error: 'Drawing image not found' });
      res.writeHead(200, {
        'Content-Type': image.mime_type,
        'Content-Disposition': "inline; filename*=UTF-8''" + encodeURIComponent(image.file_name),
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
        'Cross-Origin-Resource-Policy': 'same-origin'
      });
      return res.end(Buffer.from(image.data));
    }

    const drawingImageDeleteMatch = path.match(/^\/api\/records\/(\d+)\/images\/(\d+)$/);
    if (drawingImageDeleteMatch && req.method === 'DELETE') {
      const result = db.prepare('DELETE FROM drawing_images WHERE id=? AND record_id=?').run(
        Number(drawingImageDeleteMatch[2]),
        Number(drawingImageDeleteMatch[1])
      );
      if (!result.changes) return send(res, 404, { error: 'Drawing image not found' });
      db.prepare('INSERT INTO audit(record_id,action) VALUES(?,?)').run(Number(drawingImageDeleteMatch[1]), 'image_delete');
      return send(res, 200, { id: Number(drawingImageDeleteMatch[2]) });
    }

    if (path === '/api/records' && req.method === 'POST') {
      const record = await body(req);
      const old = record.id ? db.prepare('SELECT * FROM records WHERE id=?').get(record.id) : null;

      if (record.id && !old) throw Error('Record not found');
      if (old && old.kind !== record.kind) throw Error('Cannot change record type');
      if (old && ['Payments', 'Expenses', 'Purchases'].includes(old.kind)) {
        throw Error('Financial records cannot be edited; contact administrator for correction');
      }
      record.invoice = Number(record.invoice) || null;
      record.due_date = record.due_date || null;

      if (!record.ref) {
        record.ref = old?.ref || record.kind.slice(0, 3).toUpperCase() + '-' + crypto.randomUUID().slice(0, 12);
      }
      db.exec('BEGIN');
      try {
        const clientFollowUpTaskId = resolveProjectClient(record);
        normalizeRelationships(record);
        validateRecord(record);

        if (old) {
          if (old.kind === 'Invoices' && (
            old.name !== record.name.trim() ||
            old.client !== (record.client || null) ||
            old.project !== (record.project || null) ||
            old.site !== (record.site || null) ||
            old.invoice !== (record.invoice || null) ||
            old.amount !== record.amount ||
            old.date !== record.date ||
            old.status !== record.status ||
            old.notes !== (record.notes || '') ||
            old.ref !== record.ref
          )) {
            throw Error('Invoice details are locked; only the due date can be updated');
          }
          db.prepare(
            'UPDATE records SET name=?,client=?,project=?,site=?,invoice=?,amount=?,date=?,due_date=?,status=?,notes=?,ref=? WHERE id=?'
          ).run(
            record.name.trim(),
            record.client || null,
            record.project || null,
            record.site || null,
            record.invoice || null,
            record.amount,
            record.date,
            record.due_date,
            record.status || 'Pending',
            record.notes || '',
            record.ref,
            record.id
          );
          db.prepare('INSERT INTO audit(record_id,action) VALUES(?,?)').run(record.id, 'update');
          db.exec('COMMIT');
          return send(res, 200, {
            id: Number(record.id),
            ...(clientFollowUpTaskId ? { followUpTaskId: clientFollowUpTaskId } : {})
          });
        }

        const result = db.prepare(
          'INSERT INTO records(kind,name,client,project,site,invoice,amount,date,due_date,status,notes,ref) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)'
        ).run(
          record.kind,
          record.name.trim(),
          record.client || null,
          record.project || null,
          record.site || null,
          record.invoice || null,
          record.amount,
          record.date,
          record.due_date,
          record.status || 'Pending',
          record.notes || '',
          record.ref || null
        );
        db.prepare('INSERT INTO audit(record_id,action) VALUES(?,?)').run(result.lastInsertRowid, 'create');
        const followUpTaskId = clientFollowUpTaskId || (record.kind === 'Clients'
          ? createClientFollowUp(Number(result.lastInsertRowid), record.name.trim())
          : null);
        db.exec('COMMIT');
        return send(res, 201, {
          id: Number(result.lastInsertRowid),
          ...(followUpTaskId ? { followUpTaskId } : {})
        });
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    }

    const deleteMatch = path.match(/^\/api\/records\/(\d+)$/);
    if (deleteMatch && req.method === 'DELETE') {
      const id = Number(deleteMatch[1]);
      const record = db.prepare('SELECT * FROM records WHERE id=?').get(id);
      if (!record) return send(res, 404, { error: 'Record not found' });

      const linked = db.prepare(
        'SELECT COUNT(*) AS count FROM records WHERE id<>? AND (client=? OR project=? OR site=? OR invoice=?)'
      ).get(id, id, id, id, id);
      if (linked.count) {
        return send(res, 409, { error: 'This record is linked to other records and cannot be deleted' });
      }

      db.exec('BEGIN');
      try {
        db.prepare('INSERT INTO audit(record_id,action) VALUES(?,?)').run(id, 'delete');
        db.prepare('DELETE FROM records WHERE id=?').run(id);
        db.exec('COMMIT');
        return send(res, 200, { id });
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    }

    return send(res, 404, { error: 'Not found' });
  } catch (error) {
    return send(res, 400, { error: error.message });
  }
});

server.listen(
  Number(process.env.PORT || 3000),
  '0.0.0.0',
  () => console.log('ERP: http://localhost:' + (process.env.PORT || 3000))
);

