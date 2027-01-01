import {notifyAccount} from '../../server/accounts.mjs';

export default {
 // Runs when an account is requested, before it is stored.
 userValidate(event) {
  // Legacy Netlify Identity registrations are retired, including direct requests.
  return event.deny();
 },
 // Runs once the email address is confirmed.
 async userSignup(event) {
  const production=globalThis.Netlify?.context?.deploy?.context==='production';
  if(production) await notifyAccount(event.user,process.env.BUNYAN_INVESTOR_ALERT_FORM);
 },
};
