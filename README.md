# Blessed Supprovet Nutrition Limited — Website & Admin Platform 1.2

This project continues the existing Blessed Supprovet public website. It keeps the eight public pages, the supplied company logo, six supplied product photographs, the animated homepage product showcase, the interior-page logo watermark, the WhatsApp shortcut and the customer enquiry form.

Version 1.2 adds a private administrator sign-in and enquiry workspace. The admin area lets an authorised administrator review customer enquiries, see enquiry totals, filter by status, mark enquiries as new / in progress / resolved, and change the administrator password.

## Requirements

- Node.js 22.5 or newer. Node 24 LTS is recommended for a new deployment. The project uses Node's built-in SQLite module.
- VS Code (recommended).
- A modern browser.

## Run on Windows with VS Code

1. Extract the ZIP file to a normal folder, for example `Documents\Blessed-Supprovet-Platform`.
2. Open that extracted folder in VS Code. Make sure the folder containing `package.json` is the folder you opened.
3. Select **Terminal → New Terminal**.
4. Create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

5. Install the project packages:

   ```powershell
   npm install
   ```

6. Create the first administrator account. This command asks for an email and a password. The password is typed without being displayed and is not saved in the project files:

   ```powershell
   npm run admin:create
   ```

   Use a unique password of at least 14 characters. Keep it in a trusted password manager. Do not send it in ChatGPT or put it in a screenshot.

7. Start the website:

   ```powershell
   npm start
   ```

8. Open the public website at `http://localhost:3000`.
9. Open the private administrator sign-in at `http://localhost:3000/admin`.
10. To stop the server, return to the terminal and press **Ctrl + C**.

If PowerShell says that `Copy-Item` cannot find `.env.example`, check that VS Code is opened in the extracted project folder. Do not create an empty `.env` by mistake.

## Administrator workspace

- Sign-in: `/admin`
- Dashboard: `/admin/dashboard`
- The public website has no public administrator registration page.
- Create or add an administrator only from the trusted computer using `npm run admin:create`.
- Administrator passwords are hashed with Node's scrypt password derivation function and a unique random salt.
- Session identifiers are random and only their SHA-256 hashes are stored in SQLite.
- The session cookie is HttpOnly and SameSite=Strict. In production it is also Secure and uses the `__Host-` cookie prefix.
- Admin write actions require a CSRF token. Sign-in attempts are rate-limited.
- Password changes revoke all active sessions, so the administrator must sign in again.
- Enquiry messages are rendered as text in the dashboard, not inserted as executable HTML.

## Private database and existing enquiries

The database is stored by default in a sibling folder named `blessed-supprovet-private-data`, outside the public website directory. The first run creates the database and tables. If an existing enquiries database is already there, the application adds the enquiry status column without deleting the previous enquiries.

You can choose another private folder by editing `DATA_DIR` in `.env`. The application checks that the resolved folder is outside the public website folder and refuses to start if it is inside it. Never put the database under `assets`, `public`, or another folder served to website visitors.

Back up the private database securely. The SQLite database may create `-wal` and `-shm` companion files while the server is running; use a SQLite-aware backup method or stop the server before copying the database files.

## Main folders

```text
assets/                 Company logo and supplied product photographs
admin/                  Private sign-in and enquiry workspace interface
backend/                Express API, database setup and password/session helpers
css/                    Public website styles
js/                     Public website interactions
scripts/                Local administrator account setup command
```

## What is included

- Public pages: Home, About, Products, Services, Experts, Projects, Gallery and Contact.
- Responsive navigation and mobile layouts.
- Six supplied product photographs used in the homepage slideshow, product catalogue and gallery.
- Company logo watermark on the interior green page banners.
- Product catalogue search and enquiry links.
- WhatsApp shortcut.
- Customer contact / quotation enquiry form.
- Server-side input validation, request size limits, a honeypot field and public enquiry rate limiting.
- Private SQLite enquiry storage outside the website root.
- Admin sign-in, protected enquiry inbox, enquiry status management, summary counts and password change.
- Admin audit records for sign-in, sign-out, password change and enquiry status changes.
- Helmet security headers and blocked access to backend source, scripts, dependencies, package manifests and private paths.

## Still to build in later phases

This is a development platform foundation, not yet a finished enterprise system. Later phases should add staff roles and permissions, multi-factor authentication, a proper audit-log viewer, a verified privacy notice and retention rules, secure email notifications, managed production database and backups, product/content management, customer accounts, order tracking and analytics. Company-approved email, physical address, staff biographies, project descriptions and detailed product information also need to be verified before public launch.

Do not invent veterinary indications, dosage, ingredients, treatment claims, performance claims, prices or availability. The public product descriptions are deliberately limited to visible wording on the supplied photographs until the company approves official product documentation.

## Deployment warning — do not skip

Do not publish this development build to a public hosting account yet. Before launch:

1. Use a supported Node.js LTS release and run `npm ci` from the committed lock file.
2. Run `npm audit` and review/fix any dependency findings.
3. Deploy behind HTTPS only. Set `NODE_ENV=production` so the admin cookie receives the Secure attribute.
4. Configure the hosting reverse proxy and rate-limit client IP handling according to that host's exact documented proxy-hop configuration. Do not blindly trust arbitrary `X-Forwarded-For` headers.
5. Keep `.env`, the SQLite database, backups and logs outside the public web root. Never upload them to Git or share them.
6. Use a durable private database volume and test backup restoration before accepting real customer enquiries.
7. Add a company-approved privacy notice, data-retention and deletion process, and official contact details.
8. Add multi-factor authentication and role-based staff access before multiple employees use the dashboard.
9. Perform an independent security review and test on the actual hosting provider.

Never paste administrator passwords, private environment values or credentials into a chat, support ticket or public code repository.


## Version 1.4 visual refresh
- Homepage product showcase now displays all six supplied product photos together in a responsive grid across the full green hero section.
- Company logo is used as a subtle watermark in interior green page banners and selected feature panels.
- Homepage now includes a livestock-care photo section with poultry, cattle and small-ruminant content.
- Product catalogue includes a practical guide to selecting and using products responsibly.
- Existing product photos, pages, backend, admin area, contact links and other project files are retained.


## Platform 1.5 — Professional Farm Solutions
- Refreshed the homepage hero with a responsive green farm-photo background and all six existing product images.
- Added image-led Animal Health, Nutrition Solutions and Farmer Guidance cards.
- Added farmer-support and product-supply project highlights without inventing customer names, dates or performance figures.
- Improved shared header and footer logo sizing while preserving the original company logo file.
- Improved logo watermark visibility on green page banners and feature panels.
- Kept the existing backend, admin area, product image files and project structure.
- Some new livestock/farm photographs are loaded from Unsplash and require an internet connection.
