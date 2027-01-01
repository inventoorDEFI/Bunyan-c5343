# Bunyan production operations

Use the existing Netlify project lambent-chebakia-8bc17e, linked to inventoorDEFI/Bunyan-c5343 on main. Preserve the production build and function setting BUNYAN_INVESTOR_ALERT_FORM, Netlify form detection, receipt hook, domains and DNS. Investor records are in Netlify Blobs, bunyan-leads, requests/ followed by the reference. Only reference and timestamp go to the notification form. Check Forms for filtered receipts and leads function logs for delivery errors. Never use the static standalone preview as a deployment.

Run npm ci, npm run build and npm test. For local tests use a clean unlinked checkout with no provider credentials. Run npm run dev -- --offline --internal-disable-edge-functions and then npm run test:browser, python3 scripts/layout.py and python3 scripts/demo-browser.py. This app has no edge functions. Browser submissions use only local Blobs. For rollback publish the previous known good deploy under Netlify Deploys and revert the affected commit before subsequent releases.

## Account provisioning

The default build has no provider client or login controls. The retired Netlify Identity hook denies signup. Do not enable Netlify Identity. Use a dedicated Supabase project after approval of account access, data processing and storage region. Do not connect the external Wasl application database.

1. A verified owner should enable MFA for their Supabase dashboard login and grant the first explicitly approved, verified operator the least project access needed for Auth administration and SQL Editor. Use individual MFA-protected operator accounts. There is no public Bunyan administrator role. Never supply a privileged key to Netlify or a browser.
2. Use an empty isolated test project first. Inspect existing tables, grants and auth triggers and back up before applying every SQL file in supabase/migrations in filename order once as owner. Apply 202701010002_invitation_timing.sql before sending any invitations. GoTrue records invited_at after inserting the account, so the trigger reads the committed invitation status at transaction end. The trigger applies to all new Auth users. It creates a private schema with RLS and no API table access. Expose only public, never bunyan. Two authenticated, fixed-search-path functions return only authorized records or accept the caller's invitation. Check migration compatibility with auth.sessions and auth.users on the selected project. Existing users are not imported.
3. Enable email/password signup and email confirmation, secure email change, minimum 12 characters with letters and numbers, provider rate limits and one-hour email OTP expiry. Disable anonymous and unused social providers. Use a verified SMTP sender and disable email click tracking. Set Site URL and exact redirect allowlist to https://bunyan.capital/ in production. Use a separate test origin in staging. Set the destination in the confirmation, invite and recovery email templates respectively to the following URLs, using the same origin as Site URL. Keep template wording bilingual. Do not use implicit access tokens in fragments.

```
{{ .SiteURL }}/#token_hash={{ .TokenHash }}&type=signup
{{ .SiteURL }}/#token_hash={{ .TokenHash }}&type=invite
{{ .SiteURL }}/#token_hash={{ .TokenHash }}&type=recovery
```

Ensure the rendered link contains a single slash before #. Hashes are consumed with verifyOtp and scrubbed from history. Arabic is the fallback on a new device. Complete password entry in the original tab. Test invalid, expired, reused and revoked links as well as refresh and sign-out. Review Auth audit logs and send only to approved isolated mailboxes.

4. In an isolated build set BUNYAN_SUPABASE_URL to the dedicated HTTPS project origin, BUNYAN_SUPABASE_PUBLISHABLE_KEY to its sb_publishable_ key and BUNYAN_AUTH_ENABLED to true. The build generates an origin-specific CSP. For local mock browser tests use a temporary checkout, a dummy project ref of twenty lowercase a characters and a dummy publishable key with the same suffix, serve dist on 127.0.0.1 port 3111 and run python3 scripts/auth-browser.py. The script intercepts all external calls. Rebuild without these settings afterwards.
5. Verify signup, duplicate handling, both roles, recovery, invitation, session expiry, suspension and cross-institution reads with real provider test accounts. After passing, configure the dedicated production project the same way and set the three Netlify production build variables. Redeploy and test using authorized accounts. To disable, unset the flag and rebuild. For immediate database shutdown revoke execute on public.bunyan_workspace() and public.bunyan_accept() from authenticated, disable new signups and detach the trigger with DROP TRIGGER bunyan_signup ON auth.users only after disabling signup. Preserve schemas and data for recovery. Restore the trigger and grants from the migration before reopening.

## Operator procedures

Use Supabase Authentication → Users and Audit Logs for email confirmation, session and account activity. Use SQL Editor as an approved operator. Replace parameters below with verified values via a parameterized database client or edit the values in SQL Editor. Never run updates without the scoped predicates.

```sql
select id,role,institution,active,consent_at from bunyan.profiles;
insert into bunyan.institutions(name,licence) values ($1,$2) returning id;
insert into bunyan.invitations(email,institution) values (lower(trim($1)),$2);
select institution,expires,accepted,revoked from bunyan.invitations where email=lower(trim($1));
update bunyan.invitations set revoked=true where email=lower(trim($1)) and accepted is null;
update bunyan.profiles set active=false where id=$1;
update bunyan.profiles set active=true where id=$1;
```

Check the licence and corporate address independently. Create the institution and invitation row first. Only with separate authorization, choose Authentication → Users → Add user → Send invitation for that exact new email. Never promote a developer based on user metadata. The signup trigger binds the provider-issued invitation to the approved institution. The recipient opens the link, sets a password and accepts the notice. Verify consent_at. For revocation before acceptance also ban the pending user in Auth. For accepted accounts suspend the profile and ban the user, reversing both for reactivation. For a reissue after expiry, check the original institution, renew the unaccepted row's expires to now()+interval '1 hour' and clear revoked only with renewed approval. Use the provider's resend invite action if available. If the provider refuses existing pending addresses, revoke the old row, keep the old profile suspended and invite a newly verified corporate address. Never delete or repurpose an existing developer. Reissue behavior needs provider testing.

Records are read-only. Insert authorized text records into bunyan.items with a developer owner_id and section such as projects, documents, notifications or monitoring. Explicitly grant each institution each relevant record in bunyan.shares using item and institution IDs. Remove that specific pair to revoke sharing. Never put secrets or public file links in details. No document binary storage, transaction service or automatic application synchronization is enabled. Review access and retention requirements before handling real records.
