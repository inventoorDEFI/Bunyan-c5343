import {setTimeout as delay} from 'node:timers/promises';

// Netlify Forms routes this receipt to its form-specific email notification.
// Never send investor-supplied fields or consent metadata to the mail service.
export async function sendInvestorAlert({id,createdAt}, formName, post=fetch) {
 const body=new URLSearchParams({'form-name':formName,reference:id,received:createdAt});
 for(let attempt=0;attempt<3;attempt++) {
  const response=await post('https://bunyan.capital/',{
   method:'POST',body,redirect:'manual',signal:AbortSignal.timeout(4000)
  });
  await response.body?.cancel();
  if(response.ok || response.status===303) return;
  if(attempt===2 || (response.status!==429 && response.status<500)) {
   throw new Error('Notification rejected');
  }
  await delay(500 * 2**attempt);
 }
}

export async function storeLead(store,record,context,formName,send=sendInvestorAlert) {
 await store.setJSON('requests/'+record.id,record);
 if(!['investor','institution'].includes(record.type) || context.deploy?.context!=='production') return;

 // A mail failure must never turn a committed registration into a failed POST.
 const notify=async()=>{
  try {
   if(!formName) throw new Error('Missing form configuration');
   await send({id:record.id,createdAt:record.createdAt},formName);
  } catch {
   console.error('Investor notification failed',record.id);
  }
 };
 const task=notify();
 if(typeof context.waitUntil==='function') {
  try { context.waitUntil(task); return; } catch { /* Fall back to awaiting the same task. */ }
 }
 await task;
}
