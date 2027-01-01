# Deploy Bunyan to Netlify

The official target is **bunyan.capital**. GoDaddy remains the domain registrar. This project is ready to build on Netlify; the custom domain is not live from this work session.

## Recommended: import the GitHub repository

1. In your Netlify account choose **Add new project → Import an existing project → GitHub** and select `inventoorDEFI/Bunyan`. The redesign is pushed to `main`.
2. Use the branch containing this redesign. Netlify reads `netlify.toml`: build command `npm run build`, publish directory `dist`, functions directory `netlify/functions`, Node 22.
3. Before production builds, enable Netlify form detection and set BUNYAN_INVESTOR_ALERT_FORM in the production build and function environments to a stable identifier of the form investor-alert- followed by 24 lowercase hexadecimal digits. Keep the same identifier across deploys. After the first deploy, configure a submission_created email notification scoped to that receipt form for info@bunyan.capital. Check that the hook is enabled and confirmed. Test submissions only in isolated Netlify Dev. The investor records remain in the bunyan-leads Blobs store under requests/. The notification contains only the reference and timestamp. Check the leads function logs for "Investor notification failed" and Netlify Forms for spam-filtered receipts. A notification failure does not undo a registration.
4. In Netlify **Domain management**, add `bunyan.capital` and `www.bunyan.capital`; make `bunyan.capital` primary. Use the precise DNS targets Netlify shows for this project.
5. In GoDaddy DNS, back up the existing zone. Update only the web records Netlify identifies. Preserve MX, SPF, DKIM, DMARC and other email records. Do not change nameservers unless intentionally migrating the complete DNS zone.
6. Wait for DNS verification and Netlify's HTTPS certificate, then enforce HTTPS. Verify both domains, Arabic/English, forms, and mobile navigation over HTTPS. Retain the prior deployment for rollback.

**Do not use Netlify Drop for this project.** Uploading only the static `dist/` folder omits the server function used by contact forms. Use a Git import or the CLI with functions.

## CLI alternative

From the project root, with Node 22 or newer:

```sh
npm ci
npm test
npm run build
npx netlify login
npx netlify deploy --site-name bunyan-capital --prod
```

If that site name is unavailable, choose an available name in the account UI and run `npx netlify link` before deploying. Linking uses the site's internal ID; the chosen Netlify site name does not determine the custom domain. On an existing site, use `npx netlify link`, then `npx netlify deploy --prod`. Never commit an authentication token or `.netlify/state.json`.

This cloud session has no Netlify account binding, and outbound access to `api.netlify.com` and `bunyan.capital` is denied by the environment policy. For deployment from the agent, allow `api.netlify.com` and configure `NETLIFY_AUTH_TOKEN` securely in environment settings. Add the assigned `*.netlify.app` hostname and `bunyan.capital` for live verification. Do not put tokens in chat. The environment configuration service could not confirm saving the credential requirement; do not assume it was saved.

## What is functional

- Original bilingual marketing pages, routing, responsive navigation, project filtering and project detail views.
- Licensed-institution and broker request forms use a same-origin server function and private Netlify Blobs storage. Server validation, consent timestamps, honeypot, payload limits, same-origin checks and conditional rate limits are included. Storage failure never reports success. No lead data is saved in browser local storage.
- Requests are private server data. There is no public lead listing endpoint. Netlify project access controls govern access to the Blobs store. Confirm your hosting region, operator permissions, retention and deletion process against your actual privacy practices before collecting production data. Rate-limit entries store a digest of the IP, not the raw address, and reuse one record per digest; rotate/purge these under your chosen retention process.

## Existing product integrations to verify before live financial operation

The upload is a frontend demonstration, not a financial transaction backend. Its original demo labels and disclosures remain visible. The investor, developer, institution, inspector, Shariah and admin workspaces retain the original demo functionality. Sign-in, Nafath approval, holdings, document signing, tranches and subscription flows in these workspaces are demonstrations; they do not authenticate real users, move funds, submit investments or write to Stellar. Do not enter real identity documents into demo screens.

Developer, broker and partnership applications open at `https://waslcapital.netlify.app` (a separate project). The site must not link to wasl.capital.

## Institution accounts

`accounts.jsx` provides sign-up, email confirmation, sign-in and password reset on bunyan.capital using Netlify Identity (`/.netlify/identity`, same origin).

- Enable it once under **Project configuration → Identity**, with open registration. Until then the Sign in page records institution access requests through `/api/leads` instead.
- `netlify/functions/identity.mjs` rejects incomplete sign-ups and sends a reference-only notification after the email is confirmed.
- Review accounts in the project's Identity user list. Add the role `verified` after checking the CMA licence; it shows at the user's next sign-in.
- Identity does not run under Netlify Dev. Test on a deploy.

## Copy preservation

The original English/Arabic UI copy, project examples, images, brand assets and regulatory disclosures were retained. Two Arabic grammatical corrections were made:

- `نبني من الأساس، طابق بعد طابق.` → `نبني من الأساس، طابقًا بعد طابق.`
- `استخدم رقم تجريبي` → `استخدم رقمًا تجريبيًا`

A new bilingual submission-error message was necessary to accurately report failed server submissions. New visual labels reuse existing brand/product wording. `scripts/copy-audit.py` checks 1,215 original quoted content strings against the supplied ZIP, with these two corrections allowed; it is a string-preservation check, not a legal review or translation certification.
