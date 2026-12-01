const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {DatabaseSync}=require('node:sqlite');

test('existing SQLite records survive schema migration',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'erp-migrate-'));
  const databasePath=path.join(dir,'legacy.sqlite');
  const database=new DatabaseSync(databasePath);
  database.exec(`CREATE TABLE records(
    id INTEGER PRIMARY KEY,
    kind TEXT NOT NULL,
    name TEXT NOT NULL,
    client INTEGER,
    project INTEGER,
    site INTEGER,
    amount INTEGER NOT NULL DEFAULT 0,
    date TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT NOT NULL,
    ref TEXT UNIQUE,
    created TEXT DEFAULT CURRENT_TIMESTAMP
  )`);
  database.prepare('INSERT INTO records(kind,name,amount,date,status,notes,ref) VALUES(?,?,?,?,?,?,?)')
    .run('Drawings','Legacy drawing',0,'2026-11-28','Approved','Preserve this record','LEGACY-DRAWING');
  database.close();
  const env={...process.env,DB_PATH:databasePath,PORT:'19385'};
  delete env.ERP_PASSWORD;
  const child=spawn(process.execPath,['server.js'],{env});
  try{
    await new Promise((resolve,reject)=>{child.stdout.once('data',resolve);child.once('exit',reject)});
    const base='http://127.0.0.1:19385/api/';
    const rows=await (await fetch(base+'records?kind=Drawings')).json();
    assert.equal(rows.length,1);
    assert.equal(rows[0].name,'Legacy drawing');
    assert.equal(rows[0].ref,'LEGACY-DRAWING');
    assert.equal(rows[0].invoice,null);
    assert.equal(rows[0].due_date,null);
    assert.deepEqual(await (await fetch(base+'records/'+rows[0].id+'/images')).json(),[]);
  }finally{
    child.kill();
    await new Promise(r=>child.once('exit',r));
    fs.rmSync(dir,{recursive:true,force:true});
  }
});

test('public records API, persistence, search and duplicate reference',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'erp-'));
  const env={...process.env,DB_PATH:path.join(dir,'test.sqlite'),PORT:'19383'};
  delete env.ERP_PASSWORD;
  const child=spawn(process.execPath,['server.js'],{env});
  try{
    await new Promise((resolve,reject)=>{child.stdout.once('data',resolve);child.once('exit',reject)});
    const page=await fetch('http://127.0.0.1:19383/');
    const html=await page.text();
    assert.equal(page.status,200);
    assert.match(html,/id="appShell"/);
    assert.doesNotMatch(html,/loginForm|sign in/i);
    assert.doesNotMatch(html,/Marwal HQ|workspaceSwitcher/);
    assert.match(html,/data-form-field="clientName"/);
    assert.doesNotMatch(html,/data-form-field="site"|<select name="client">|<select name="site">/);
    const base='http://127.0.0.1:19383/api/';
    assert.equal((await fetch(base+'records')).status,200);
    assert.equal((await fetch(base+'login',{method:'POST',body:'{}'})).status,404);
    const create=()=>fetch(base+'records',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'Clients',name:'Rahul Sharma',date:'2026-11-28',amount:0,ref:'C001'})});
    const clientResponse=await create();
    assert.equal(clientResponse.status,201);
    const createdClient=await clientResponse.json();
    assert.ok(createdClient.followUpTaskId);
    assert.equal((await create()).status,400);
    const rows=await (await fetch(base+'records?kind=Clients&q=Rahul')).json();
    assert.equal(rows.length,1);
    const followUps=await (await fetch(base+'records?kind=Tasks&q=Rahul')).json();
    assert.equal(followUps.length,1);
    assert.equal(followUps[0].id,createdClient.followUpTaskId);
    assert.equal(followUps[0].client,rows[0].id);
    const expectedDate=new Date(new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Calcutta'})+'T12:00:00Z');
    expectedDate.setUTCDate(expectedDate.getUTCDate()+14);
    assert.equal(followUps[0].date,expectedDate.toISOString().slice(0,10));

    const post = payload => fetch(base+'records',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    assert.equal((await post({...rows[0],name:'Rahul Sharma Updated'})).status,200);
    assert.equal((await (await fetch(base+'records?kind=Tasks&q=Rahul')).json()).length,1);
    assert.equal((await fetch(base+'records/'+createdClient.followUpTaskId,{method:'DELETE'})).status,200);
    assert.equal((await fetch(base+'records/'+rows[0].id,{method:'DELETE'})).status,200);

    const crmClientResponse=await post({kind:'Clients',name:'CRM Client',date:'2026-11-28',amount:0,ref:'CRM-CLIENT'});
    const clientId=(await crmClientResponse.json()).id;
    const projectResponse=await post({kind:'Projects',name:'CRM Project',client:clientId,date:'2026-11-28',amount:250000,ref:'CRM-PROJECT'});
    const projectId=(await projectResponse.json()).id;
    const siteResponse=await post({kind:'Sites',name:'CRM Site',project:projectId,date:'2026-11-28',amount:0,ref:'CRM-SITE'});
    const siteId=(await siteResponse.json()).id;
    const invoiceResponse=await post({kind:'Invoices',name:'CRM Invoice',project:projectId,client:null,date:'2026-11-28',due_date:'2026-12-28',amount:125000,status:'Pending',ref:'CRM-INVOICE'});
    assert.equal(invoiceResponse.status,201);
    const invoiceId=(await invoiceResponse.json()).id;
    const linkedInvoice=(await (await fetch(base+'records?q=CRM Invoice')).json())[0];
    assert.equal(linkedInvoice.client,clientId);
    assert.equal(linkedInvoice.project,projectId);
    assert.equal(linkedInvoice.site,null);
    assert.equal(linkedInvoice.due_date,'2026-12-28');
    assert.equal((await post({...linkedInvoice,due_date:'2027-01-15'})).status,200);
    const updatedInvoice=(await (await fetch(base+'records?q=CRM Invoice')).json())[0];
    assert.equal(updatedInvoice.due_date,'2027-01-15');
    assert.equal((await post({...updatedInvoice,amount:999999})).status,400);
    const paymentResponse=await post({
      kind:'Payments',name:'CRM Invoice Receipt',invoice:invoiceId,project:null,client:null,
      date:'2026-12-01',amount:25000,status:'Paid',ref:'CRM-INVOICE-RECEIPT'
    });
    assert.equal(paymentResponse.status,201);
    const linkedPayment=(await (await fetch(base+'records?q=CRM Invoice Receipt')).json())[0];
    assert.equal(linkedPayment.invoice,invoiceId);
    assert.equal(linkedPayment.project,projectId);
    assert.equal(linkedPayment.client,clientId);
    assert.equal((await fetch(base+'records/'+invoiceId,{method:'DELETE'})).status,409);
    assert.equal((await fetch(base+'records/'+linkedPayment.id,{method:'DELETE'})).status,200);
    assert.equal((await fetch(base+'records/'+invoiceId,{method:'DELETE'})).status,200);

    const drawingResponse=await post({kind:'Drawings',name:'CRM Drawing',project:projectId,date:'2026-11-28',amount:0,status:'Draft',ref:'CRM-DRAWING'});
    assert.equal(drawingResponse.status,201);
    const drawingId=(await drawingResponse.json()).id;
    const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jT7sAAAAASUVORK5CYII=','base64');
    const uploadImage=()=>fetch(base+'records/'+drawingId+'/images',{
      method:'POST',
      headers:{'Content-Type':'image/png','X-File-Name':encodeURIComponent('reference.png')},
      body:png
    });
    const imageResponse=await uploadImage();
    assert.equal(imageResponse.status,201);
    const imageId=(await imageResponse.json()).id;
    const duplicateImageResponse=await uploadImage();
    assert.equal(duplicateImageResponse.status,200);
    assert.equal((await duplicateImageResponse.json()).duplicate,true);
    const drawingImages=await (await fetch(base+'records/'+drawingId+'/images')).json();
    assert.equal(drawingImages.length,1);
    assert.equal(drawingImages[0].bytes,png.length);
    assert.equal((await fetch(base+'records/'+drawingId+'/images',{
      method:'POST',
      headers:{'Content-Type':'image/png','X-File-Name':'invalid.png'},
      body:Buffer.from('not an image')
    })).status,415);
    const maxSizePng=Buffer.concat([png,Buffer.alloc(1048576-png.length)]);
    const maxSizeResponse=await fetch(base+'records/'+drawingId+'/images',{
      method:'POST',
      headers:{'Content-Type':'image/png','X-File-Name':'maximum.png'},
      body:maxSizePng
    });
    assert.equal(maxSizeResponse.status,201);
    const maxSizeImageId=(await maxSizeResponse.json()).id;
    const maxSizeImage=(await (await fetch(base+'records/'+drawingId+'/images')).json()).find(image=>image.id===maxSizeImageId);
    assert.equal(maxSizeImage.bytes,1048576);
    const fetchedImage=await fetch(base+'drawing-images/'+imageId);
    assert.equal(fetchedImage.headers.get('content-type'),'image/png');
    assert.deepEqual(Buffer.from(await fetchedImage.arrayBuffer()),png);
    assert.equal((await fetch(base+'records/'+drawingId+'/images',{
      method:'POST',
      headers:{'Content-Type':'image/png','X-File-Name':'too-large.png'},
      body:Buffer.alloc(1048577)
    })).status,400);
    assert.equal((await fetch(base+'records/'+drawingId+'/images/'+imageId,{method:'DELETE'})).status,200);
    assert.equal((await fetch(base+'records/'+drawingId+'/images/'+maxSizeImageId,{method:'DELETE'})).status,200);
    assert.equal((await fetch(base+'records/'+drawingId,{method:'DELETE'})).status,200);
    assert.equal((await fetch(base+'records/'+siteId,{method:'DELETE'})).status,200);
    assert.equal((await fetch(base+'records/'+projectId,{method:'DELETE'})).status,200);
    const crmFollowUp=(await (await fetch(base+'records?kind=Tasks&q=CRM Client')).json())[0];
    assert.ok(crmFollowUp);
    assert.equal((await fetch(base+'records/'+crmFollowUp.id,{method:'DELETE'})).status,200);
    assert.equal((await fetch(base+'records/'+clientId,{method:'DELETE'})).status,200);

    const namedProject = await post({
      kind:'Projects',name:'Named Client Project',clientName:'Northstar Build Group',
      date:'2026-11-28',amount:0,ref:'NAMED-PROJECT-1'
    });
    assert.equal(namedProject.status,201);
    const namedProjectRecord=(await (await fetch(base+'records?kind=Projects&q=Named Client Project')).json())[0];
    const namedClientId=namedProjectRecord.client;
    assert.ok(namedClientId);
    const repeatedNameProject=await post({
      kind:'Projects',name:'Second Northstar Project',clientName:'  northstar   build group ',
      date:'2026-11-28',amount:0,ref:'NAMED-PROJECT-2'
    });
    assert.equal(repeatedNameProject.status,201);
    const repeatedProjectRecord=(await (await fetch(base+'records?kind=Projects&q=Second Northstar Project')).json())[0];
    assert.equal(repeatedProjectRecord.client,namedClientId);
    const namedClients=await (await fetch(base+'records?kind=Clients&q=Northstar Build Group')).json();
    assert.equal(namedClients.length,1);
    const namedFollowUps=await (await fetch(base+'records?kind=Tasks&q=Northstar Build Group')).json();
    assert.equal(namedFollowUps.filter(task=>task.client===namedClientId).length,1);
    const duplicateRefProject=await post({
      kind:'Projects',name:'Rejected Project',clientName:'Rollback Client',
      date:'2026-11-28',amount:0,ref:'NAMED-PROJECT-1'
    });
    assert.equal(duplicateRefProject.status,400);
    assert.equal((await (await fetch(base+'records?kind=Clients&q=Rollback Client')).json()).length,0);
  }finally{
    child.kill();
    await new Promise(r=>child.once('exit',r));
    fs.rmSync(dir,{recursive:true,force:true});
  }
});

