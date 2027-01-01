import {setTimeout as delay} from 'node:timers/promises';
import {sendInvestorAlert} from './investor-alert.mjs';

const required=['org','licence','full_name','title','mobile'];
export function accountIsComplete(user) {
 // Accounts created or invited by an administrator carry no self-registration details.
 if(user?.invitedAt) return true;
 const meta=user?.userMetadata;
 return meta?.account_type==='institution' && /^privacy-\d{4}-\d{2}$/.test(meta.consent?.version)
  && required.every(k=>typeof meta[k]==='string' && meta[k].trim() && meta[k].length<=200);
}

// Sends a reference and a time only. A mail failure or delay never blocks the account.
export async function notifyAccount(user,formName,send=sendInvestorAlert) {
 const reference='ACCOUNT-'+String(user.id).slice(0,8).toUpperCase();
 try {
  if(!formName) throw new Error('Missing form configuration');
  await Promise.race([
   send({id:reference,createdAt:new Date().toISOString()},formName),
   delay(4000,undefined,{ref:false}).then(()=>{throw new Error('Timed out');}),
  ]);
 } catch { console.error('Account notification failed',reference); }
}
