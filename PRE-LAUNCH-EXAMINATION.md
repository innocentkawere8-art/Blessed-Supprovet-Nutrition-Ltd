# Blessed Supprovet — pre-launch examination

## Visual changes in this build

- Reworked the Products and Gallery product cards into a consistent diagonal sequence on desktop and tablet.
- Removed the exaggerated card/image rotations in the product catalogue and replaced them with clean image stages, consistent spacing, restrained shadows and clearer product enquiry links.
- Kept the product sequence level on narrow mobile screens so cards remain easy to read and tap.
- Added recognizable Facebook, Instagram, TikTok and YouTube SVG icons to the shared footer.
- The icons are intentionally not linked yet. The company's official profile URLs were not included in the supplied project, so generic social network homepages are not presented as company accounts.

## Checks completed in this review

- JavaScript syntax: `node --check` passed for `js/main.js`, `backend/server.js`, `backend/auth.js` and `backend/database.js`.
- HTML/local references: 10 HTML pages scanned; no missing local links, stylesheets, scripts or image references were found; no duplicate IDs were found.
- CSS parsing: `css/style.css` parsed with zero top-level CSS syntax errors.
- Product assets: all six product image files decoded successfully.

## Checks not completed — do not treat this as a full production sign-off

- `npm ci` could not complete in the review environment because the npm registry connection timed out. The installed runtime dependencies could therefore not be loaded for a server smoke test.
- `npm audit` could not reach the npm registry (`EAI_AGAIN`), so dependency vulnerability status is unknown.
- The Express server, contact form submission, administrator sign-in and database persistence have not been end-to-end tested against the target hosting provider.
- A browser screenshot/visual QA run did not complete in the review environment.
- The official social profile URLs still need to be supplied and added to the footer.

## Required before accepting real customer enquiries

1. Choose hosting that supports Node.js 22.5 or newer (Node 24 LTS is recommended by the project README), not static-only hosting.
2. Ensure the host provides a durable private writable disk/volume for the SQLite database. Set `DATA_DIR` to a path outside the public website directory and confirm it persists across deploys/restarts.
3. Set `NODE_ENV=production` and configure HTTPS. Do not expose `.env`, the SQLite database, backups, logs, `backend/`, `scripts/` or `node_modules/` publicly.
4. On the deployment environment, run `npm ci`, then `npm audit`. Resolve any high/critical dependency findings before launch.
5. Create the first administrator securely using `npm run admin:create` on a trusted terminal. Use a unique password of at least 14 characters and store it in a password manager.
6. Test `/api/health`, public page loading, a real test enquiry, admin login, enquiry review, sign-out and database persistence on the actual host. Delete test enquiries after verification where appropriate.
7. Configure the host's reverse proxy only according to its documented trusted-proxy settings. Do not blindly trust forwarded client-IP headers.
8. Add the company's official social-media profile URLs and publish a company-approved privacy notice and data-retention process.
9. Back up the private database and test restoring it before the website is used for real enquiries.

**Release status: visual/source checks passed; production deployment checks remain outstanding.** This archive is an updated candidate for deployment testing, not a claim that the live hosting environment has been certified.


## Changes in this deployment candidate

- Added a discreet footer credit: “Website designed & developed by Innocent Sha K.”
- Added SMTP email notifications for public enquiries to `blessedsupprovetnutritionltd@gmail.com`; customer email is used as Reply-To.
- Added `DEPLOYMENT-EMAIL-SETUP.md` with Gmail App Password setup and live acceptance checks.
- SMTP delivery is not certified until the production host environment variables are configured and a real test enquiry is received in the company mailbox.
