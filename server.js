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
    amount INTEGER NOT NULL DEFAULT 0 CHECK(amount >= 0),
    date TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT NOT NULL,
    ref TEXT UNIQUE,
    created TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS idx_kind ON records(kind);
  CREATE TABLE IF NOT EXISTS audit(
    id INTEGER PRIMARY KEY,
    record_id INTEGER,
    action TEXT,
    at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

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

function today() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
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

  for (const [field, kind] of [['client', 'Clients'], ['project', 'Projects'], ['site', 'Sites']]) {
    if (record[field] && !db.prepare('SELECT id FROM records WHERE id=? AND kind=?').get(record[field], kind)) {
      throw Error('Invalid ' + field);
    }
  }

  if (['Payments', 'Expenses', 'Invoices'].includes(record.kind) &&
      (!record.project || !record.site || !record.client || !record.ref)) {
    throw Error('Financial records require client, project, site and unique reference');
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

    if (path === '/api/records' && req.method === 'POST') {
      const record = await body(req);
      const old = record.id ? db.prepare('SELECT * FROM records WHERE id=?').get(record.id) : null;

      if (record.id && !old) throw Error('Record not found');
      if (old && old.kind !== record.kind) throw Error('Cannot change record type');
      if (old && ['Payments', 'Expenses', 'Invoices', 'Purchases'].includes(old.kind)) {
        throw Error('Financial records cannot be edited; contact administrator for correction');
      }

      if (!record.ref) {
        record.ref = old?.ref || record.kind.slice(0, 3).toUpperCase() + '-' + crypto.randomUUID().slice(0, 12);
      }
      normalizeRelationships(record);
      validateRecord(record);

      if (old) {
        db.exec('BEGIN');
        try {
          db.prepare(
            'UPDATE records SET name=?,client=?,project=?,site=?,amount=?,date=?,status=?,notes=?,ref=? WHERE id=?'
          ).run(
            record.name.trim(),
            record.client || null,
            record.project || null,
            record.site || null,
            record.amount,
            record.date,
            record.status || 'Pending',
            record.notes || '',
            record.ref,
            record.id
          );
          db.prepare('INSERT INTO audit(record_id,action) VALUES(?,?)').run(record.id, 'update');
          db.exec('COMMIT');
          return send(res, 200, { id: Number(record.id) });
        } catch (error) {
          db.exec('ROLLBACK');
          throw error;
        }
      }

      db.exec('BEGIN');
      try {
        const result = db.prepare(
          'INSERT INTO records(kind,name,client,project,site,amount,date,status,notes,ref) VALUES(?,?,?,?,?,?,?,?,?,?)'
        ).run(
          record.kind,
          record.name.trim(),
          record.client || null,
          record.project || null,
          record.site || null,
          record.amount,
          record.date,
          record.status || 'Pending',
          record.notes || '',
          record.ref || null
        );
        db.prepare('INSERT INTO audit(record_id,action) VALUES(?,?)').run(result.lastInsertRowid, 'create');
        db.exec('COMMIT');
        return send(res, 201, { id: Number(result.lastInsertRowid) });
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
        'SELECT COUNT(*) AS count FROM records WHERE id<>? AND (client=? OR project=? OR site=?)'
      ).get(id, id, id, id);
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
  '127.0.0.1',
  () => console.log('ERP: http://localhost:' + (process.env.PORT || 3000))
);

