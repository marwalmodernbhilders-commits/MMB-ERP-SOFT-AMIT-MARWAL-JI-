const {test}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');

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
    const base='http://127.0.0.1:19383/api/';
    assert.equal((await fetch(base+'records')).status,200);
    assert.equal((await fetch(base+'login',{method:'POST',body:'{}'})).status,404);
    const create=()=>fetch(base+'records',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'Clients',name:'Rahul Sharma',date:'2026-11-28',amount:0,ref:'C001'})});
    assert.equal((await create()).status,201);
    assert.equal((await create()).status,400);
    const rows=await (await fetch(base+'records?q=Rahul')).json();
    assert.equal(rows.length,1);
    assert.equal((await fetch(base+'records/'+rows[0].id,{method:'DELETE'})).status,200);
    assert.equal((await (await fetch(base+'records?q=Rahul')).json()).length,0);

    const post = payload => fetch(base+'records',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const clientResponse=await post({kind:'Clients',name:'CRM Client',date:'2026-11-28',amount:0,ref:'CRM-CLIENT'});
    const clientId=(await clientResponse.json()).id;
    const projectResponse=await post({kind:'Projects',name:'CRM Project',client:clientId,date:'2026-11-28',amount:250000,ref:'CRM-PROJECT'});
    const projectId=(await projectResponse.json()).id;
    const siteResponse=await post({kind:'Sites',name:'CRM Site',project:projectId,date:'2026-11-28',amount:0,ref:'CRM-SITE'});
    const siteId=(await siteResponse.json()).id;
    const invoiceResponse=await post({kind:'Invoices',name:'CRM Invoice',project:projectId,site:siteId,client:null,date:'2026-11-28',amount:125000,status:'Pending',ref:'CRM-INVOICE'});
    assert.equal(invoiceResponse.status,201);
    const invoiceId=(await invoiceResponse.json()).id;
    const linkedInvoice=(await (await fetch(base+'records?q=CRM Invoice')).json())[0];
    assert.equal(linkedInvoice.client,clientId);
    assert.equal(linkedInvoice.project,projectId);
    assert.equal(linkedInvoice.site,siteId);
    assert.equal((await fetch(base+'records/'+invoiceId,{method:'DELETE'})).status,200);
    assert.equal((await fetch(base+'records/'+siteId,{method:'DELETE'})).status,200);
    assert.equal((await fetch(base+'records/'+projectId,{method:'DELETE'})).status,200);
    assert.equal((await fetch(base+'records/'+clientId,{method:'DELETE'})).status,200);
  }finally{
    child.kill();
    await new Promise(r=>child.once('exit',r));
    fs.rmSync(dir,{recursive:true,force:true});
  }
});

