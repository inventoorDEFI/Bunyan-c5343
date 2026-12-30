import {test} from 'node:test';
import assert from 'node:assert/strict';
import {handleLead,validate} from '../server/leads.mjs';
const input={type:'investor',lang:'ar',consent:true,data:{name:'اختبار بنيان',email:'test@example.com',ticket:'500-10k',interest:['fractional'],city:['riyadh']}};
const req=(body=input,headers={})=>new Request('https://bunyan.capital/api/leads',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://bunyan.capital',...headers},body:JSON.stringify(body)});
test('persists Arabic and consent before acknowledging receipt',async()=>{let saved;const response=await handleLead(req(),{save:async r=>{saved=r;}});assert.equal(response.status,201);assert.match((await response.json()).id,/^BN-[A-F0-9]{12}$/);assert.equal(saved.data.name,'اختبار بنيان');assert.equal(saved.consent.pdpl,true);});
test('storage failure never reports success',async()=>{assert.equal((await handleLead(req(),{save:async()=>{throw Error('offline');}})).status,503);});
test('rejects cross-origin submissions',async()=>{assert.equal((await handleLead(req(input,{Origin:'https://other.example'}))).status,403);});
test('validates consent, email, required fields, enum values and array types',()=>{for(const patch of [{consent:false},{type:'__proto__'},{data:{...input.data,email:'wrong'}},{data:{...input.data,ticket:'anything'}},{data:{...input.data,interest:'fractional'}},{data:{...input.data,interest:[]}},{data:{...input.data,city:['invalid']}},{data:{...input.data,name:''}},{data:{...input.data,mobile:{value:'test'}}}]) assert.equal(validate({...input,...patch}),null);});
test('stores only defined fields',()=>{assert.equal(validate({...input,data:{...input.data,nationalId:'private'}}).data.nationalId,undefined);});
test('rejects oversized payload, malformed JSON, and wrong content type',async()=>{assert.equal((await handleLead(req({...input,padding:'a'.repeat(17000)}))).status,413);assert.equal((await handleLead(new Request('https://bunyan.capital/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'}))).status,400);assert.equal((await handleLead(req(input,{'Content-Type':'text/plain'}))).status,415);});
test('rejects bots and rate limit without storing leads',async()=>{assert.equal((await handleLead(req({...input,website:'spam'}))).status,422);assert.equal((await handleLead(req(),{allow:async()=>false})).status,429);});
test('accepts institutional and broker applications',()=>{assert.ok(validate({type:'institution',consent:true,data:{org:'Company',licence:'123',name:'Test',title:'Director',email:'test@example.com',mobile:'0500000000'}}));assert.ok(validate({type:'broker',consent:true,data:{name:'Test',fal:'123',email:'test@example.com',mobile:'0500000000',city:'Riyadh'}}));});

import {storeLead,sendInvestorAlert} from '../server/investor-alert.mjs';
const production={deploy:{context:'production'}};
test('only a committed investor registration schedules a reference-only notification',async()=>{
 const records=new Map([['requests/previous','unchanged']]);
 const store={setJSON:async(key,value)=>records.set(key,value)};
 const tasks=[],messages=[];
 const context={...production,waitUntil:task=>tasks.push(task)};
 const send=async(receipt,name)=>{
  messages.push({receipt,name,stored:records.has('requests/'+receipt.id)});
 };
 const save=record=>storeLead(store,record,context,'alerts',send);
 const response=await handleLead(req(),{save});
 const {id}=await response.json();
 await Promise.all(tasks);
 const record=records.get('requests/'+id);
 assert.equal(response.status,201);
 assert.equal(record.data.email,input.data.email);
 assert.equal(records.get('requests/previous'),'unchanged');
 assert.equal(tasks.length,1);
 assert.deepEqual(messages,[{receipt:{id,createdAt:record.createdAt},name:'alerts',stored:true}]);
 for(const type of ['broker','institution']) await save({...record,type,id:type});
 await storeLead(store,record,{deploy:{context:'dev'}},'alerts',send);
 await handleLead(req({...input,consent:false}),{save});
 const failed=await handleLead(req(),{save:r=>storeLead({setJSON:async()=>{throw Error()}},r,context,'alerts',send)});
 assert.equal(failed.status,503);
 assert.equal(messages.length,1);
});
test('email failure after storage preserves success and logs only the reference',async t=>{
 const log=t.mock.method(console,'error',()=>{});
 let saved;
 const response=await handleLead(req(),{save:r=>storeLead({setJSON:async(k,v)=>{saved=v;}},r,production,'alerts',async()=>{throw Error('mail unavailable')})});
 assert.equal(response.status,201);
 assert.equal((await response.json()).id,saved.id);
 assert.deepEqual(log.mock.calls[0].arguments,['Investor notification failed',saved.id]);
});
test('notification transport retries server rejection with only the saved receipt',async()=>{
 const calls=[];
 const post=async(url,options)=>{
  calls.push({url,method:options.method,fields:Object.fromEntries(options.body)});
  return new Response(null,{status:calls.length===1?503:303});
 };
 await sendInvestorAlert({...input,id:'BN-000000000001',createdAt:'2026-12-30T00:00:00Z'},'alerts',post);
 assert.equal(calls.length,2);
 assert.deepEqual(calls[0],{url:'https://bunyan.capital/',method:'POST',fields:{'form-name':'alerts',reference:'BN-000000000001',received:'2026-12-30T00:00:00Z'}});
 assert.deepEqual(calls[0],calls[1]);
});
