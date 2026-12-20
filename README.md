# Xaurum Fintech Website

Standalone marketing website for Xaurum Fintech Private Limited and its orob product family.

## Product family

- **orob** — a free consumer app for comparing live gold and silver prices across bullions.
- **orob Desk** — a hosted live-rate platform for bullions to stream their own prices to customers.
- **orob Sync** — keeps a business's Tally Prime books in sync.

The public site presents all three; orob links to its App Store and Google Play listings through badges. Product screens on the site are illustrations with illustrative values. Set `VITE_SHOW_CONSUMER_APP=false` to hide the orob consumer app's card, page and links.

## Routes

- `/` Home (sections `#products`, `#company`, `#security` and `#contact` can be linked directly)
- `/orob` orob
- `/orob-desk` orob Desk
- `/orob-sync` orob Sync
- `/company` Company
- `/support` Support

Each page is built as its own HTML file (`orob-desk.html` and so on) carrying that page's title, description, canonical address, share image (`public/og-image.png`, source in `build/og-image.html`) and structured data, so every address answers 200 and unknown addresses get `404.html` with a real 404 status. The build also writes `sitemap.xml` and `robots.txt`. Titles and descriptions live in `src/seo/pages.js`; `build/sitePages.js` writes the files.

The `/orob/{privacy,terms,delete-account,support}/` paths are static, JavaScript-free pages copied directly from `public/` into the build output. `/orob/privacy/` and `/orob/terms/` redirect to the canonical pages on orob.app; `/orob/delete-account/` and `/orob/support/` are served locally.

## Local Setup

```bash
npm install
npm run dev
```

## Build and Test

```bash
npm run test
npm run build
```

## Environment Variables

Copy `.env.example` to `.env` and set:

- `VITE_SITE_URL` - public website URL used in canonical addresses, the sitemap and share previews (default `https://xaurum.in`)
- `VITE_GA_MEASUREMENT_ID` - Google Analytics 4 measurement ID (see below)
- `VITE_CONTACT_EMAIL` - the inbox that receives Contact us enquiries (default `contact@xaurum.in`)
- `VITE_ENQUIRY_ENDPOINT` - the CRM Lead Capture address that receives the form (see below)
- `VITE_SHOW_CONSUMER_APP` - set to `false` to hide the orob consumer app

Both deploy workflows (Cloudflare Pages and GitHub Pages) read the build variables from repository variables of the same names (`Settings -> Secrets and variables -> Actions -> Variables`).

## Contact us form

The homepage form asks for a name, business, an email or a mobile number (at least one of the two), city, products of interest and a note. It posts each enquiry straight to the orob CRM (EspoCRM) through its built-in Lead Capture, which creates a Lead; no extra server is involved.

- `VITE_ENQUIRY_ENDPOINT` is the Lead Capture address, `https://crm.orobapp.com/api/v1/LeadCapture/<api key>`. The key is a public form key that can only create Leads, so it is safe in the browser bundle.
- The form sends `lastName` (the whole name), `accountName`, `emailAddress`, `phoneNumber` (in +91 form), `addressCity` and a `description` holding the products of interest, the visitor's note, and the landing page, outside referrer and campaign tags of the visit. The Lead Capture record's field list must include all of these, with none marked required, and "Opt-in confirmation" must be off, because an enquiry may carry only a mobile number.
- Until the endpoint is set, submitting the form opens the visitor's email app with the enquiry filled in, addressed to `VITE_CONTACT_EMAIL`.

A hidden honeypot field drops most bot submissions.

## Analytics

Google Analytics 4 runs only with the visitor's consent. With `VITE_GA_MEASUREMENT_ID` empty, no analytics code loads and no banner shows. With it set, a banner asks first; `gtag.js` loads only after the visitor accepts, advertising storage stays denied, and the choice is kept in the browser and can be changed from "Cookie settings" in the footer. Declining after accepting stops collection and clears the `_ga` cookies.

Page views come from GA4's enhanced measurement (page changes based on browser history events, on by default). The site also sends:

- `book_demo_click` - any "Book a demo" style button, with `link_location` (`nav`, `home_hero`, `desk_hero`, `sync_hero`, `contact_band`)
- `generate_lead` - the enquiry form was sent, with `method` (`crm`, or `mailto` while the CRM endpoint is unset)
- `app_store_click` and `google_play_click` - the store badges, with `link_location` (`home_card`, `orob_hero`, `orob_download`)

Mark `generate_lead` as a key event in GA4. After the move to Cloudflare Pages, register the site in Google Search Console and submit `/sitemap.xml`.

## CI

Workflow: `.github/workflows/ci.yml`

- `npm ci`
- `npm run test`
- `npm run build`

## Deploy / Publish

### Cloudflare Pages (target host)

The site is deployed to the Cloudflare Pages project `xaurum-web` in the orob Cloudflare account, at https://xaurum-web.pages.dev. Cloudflare Pages serves every page with a 200, unknown addresses with a real 404, and the long caching and security headers in `public/_headers`.

Workflow: `.github/workflows/deploy-cloudflare-pages.yml`. On every push to `main` (or a manual run) it runs `npm ci`, `npm run test` and `npm run build` with the build variables above, then uploads `dist` with `wrangler pages deploy` (direct upload; Cloudflare does not build from the repository). `VITE_BASE_PATH` stays unset because the site is served from `/`.

It needs the repository secret `CLOUDFLARE_API_TOKEN`: a Cloudflare API token limited to the orob account with the single permission Account, Cloudflare Pages, Edit. Without the secret the workflow deploys nothing and leaves a warning. To deploy by hand instead, run `npx wrangler pages deploy dist --project-name xaurum-web --branch main` after a build, signed in to the orob account.

How addresses resolve there: `/orob-desk` is served from `orob-desk.html` with a 200; `/orob-desk.html` and `/orob/` redirect to the address without the suffix; anything unknown gets `404.html` with a 404 status; the static legal pages under `/orob/` are served as they are. `npx wrangler pages dev dist` reproduces this locally.

DNS: the `xaurum.in` zone is in the same Cloudflare account. It holds the mail records copied unchanged from Porkbun as DNS only (the three Lark MX records `mx1`, `mx2`, `mx3.larksuite.com` at priority 1, 5 and 10, the SPF TXT, the `_dmarc` TXT, the Lark verification TXT and both `google-site-verification` TXT records), the apex and `www` as proxied CNAMEs to `xaurum-web.pages.dev`, the Pages custom domains `xaurum.in` and `www.xaurum.in`, and a redirect rule from `www.xaurum.in` to `https://xaurum.in` (301). Porkbun has no DKIM record for the domain today, so none was copied.

Cutting `xaurum.in` over needs separate approval at the time. Until then Porkbun answers for the domain and GitHub Pages keeps serving the site. The steps:

1. Before changing nameservers, confirm in the Lark admin console (Email > Domains) whether Lark expects a DKIM record for `xaurum.in`; if it does, add that record to the Cloudflare zone first. Then change the nameservers at Porkbun to `decker.ns.cloudflare.com` and `lara.ns.cloudflare.com`. Cloudflare deletes a zone that stays pending (nameservers not switched) for about four weeks, so if the switch waits longer, check that the zone still exists first.
2. Once the zone is active, check `dig MX xaurum.in` and send and receive a test email, then check that `https://xaurum.in` and `https://www.xaurum.in` serve the site from Cloudflare.
3. Only then remove the custom domain from the GitHub Pages settings and turn off the `Deploy to GitHub Pages` workflow.
4. Make the repository private, as the last step. Do not do this before steps 1-3 are done: on a free GitHub plan a private repository stops serving GitHub Pages, so making it private while Porkbun still points `xaurum.in` at GitHub Pages takes the site down.

### Vercel

1. Import repository in Vercel.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Configure env variables from `.env.example`

### Netlify

1. Connect repository in Netlify.
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Configure env variables from `.env.example`

### GitHub Pages + Custom Domain

This repo includes `.github/workflows/deploy-pages.yml` to deploy on every push to `main`.
The current custom domain is `xaurum.in` (from `public/CNAME`); the workflow also supports an optional `CUSTOM_DOMAIN` repository variable.

1. In GitHub: `Settings -> Pages`, set `Source` to `GitHub Actions`.
2. In GitHub: `Settings -> Secrets and variables -> Actions -> Variables`, add:
   - `CUSTOM_DOMAIN=yourdomain.com` (or `www.yourdomain.com`)
3. Push to `main` and wait for the `Deploy to GitHub Pages` workflow to pass.

GoDaddy DNS records (for apex domain `yourdomain.com`):

- `A` record, host `@` -> `185.199.108.153`
- `A` record, host `@` -> `185.199.109.153`
- `A` record, host `@` -> `185.199.110.153`
- `A` record, host `@` -> `185.199.111.153`
- `CNAME` record, host `www` -> `<your-github-username>.github.io`

Then, in GitHub `Settings -> Pages`, set `Custom domain` to the same value used in `CUSTOM_DOMAIN` and enable `Enforce HTTPS` after certificate issuance.

Notes:
- Remove conflicting `A`, `AAAA`, or `CNAME` records for the same host.
- DNS propagation can take from a few minutes up to 24-48 hours.
- The build writes one HTML file per page and a `404.html` for unknown addresses. GitHub Pages serves `/orob-desk` from `orob-desk.html` with a 200, but `/orob` collides with the `public/orob/` folder of legal pages and still redirects to `/orob/`; Cloudflare Pages does not have that problem.
- The workflow also sets Vite base path automatically:
  - no custom domain -> `/<repo-name>/`
  - custom domain set -> `/`

## Publishing Checklist

- [ ] Repo is accessible in GitHub org.
- [ ] `.env` configured for production.
- [ ] `npm run test` passes.
- [ ] `npm run build` passes.
- [ ] CI is green on `main`.
- [ ] Deployment target is configured.
