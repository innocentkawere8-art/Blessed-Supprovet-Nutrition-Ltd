# Production email and deployment setup

## Enquiry delivery

The public enquiry form posts to `POST /api/enquiries`. Valid enquiries are saved in the private SQLite database and an email notification is sent to:

`blessedsupprovetnutritionltd@gmail.com`

The email's Reply-To is the customer's submitted email address. Delivery uses authenticated SMTP over TLS; SMTP credentials are read only from server environment variables and are never sent to the browser.

### Gmail SMTP environment variables

Set these in your Node.js hosting dashboard (do not commit a real `.env` file):

- `SMTP_HOST=smtp.gmail.com`
- `SMTP_PORT=465`
- `SMTP_USER=blessedsupprovetnutritionltd@gmail.com`
- `SMTP_PASS=<Google App Password for this mailbox>`
- `SMTP_FROM=blessedsupprovetnutritionltd@gmail.com`
- `NODE_ENV=production`
- `PORT=<the port supplied by your host>`
- `DATA_DIR=<persistent private directory outside the public website root>`

For Gmail, enable 2-Step Verification on the mailbox and create an App Password. Use that App Password as `SMTP_PASS`, not the normal Google account password. If Google Workspace administrator policy blocks App Passwords, use the approved SMTP relay or transactional email provider and its documented SMTP host/port/credentials instead.

Do not publish the App Password, add it to frontend JavaScript, or upload a populated `.env` file to a public repository.

## Deployment requirements

- Use a Node.js host supporting Node 22.5+ (Node 24 recommended); static-only hosting cannot run this backend.
- Install with `npm ci` and start with `npm start`.
- Set `NODE_ENV=production`, enable HTTPS, and configure a durable private `DATA_DIR` outside the public website root.
- Keep `backend/`, `scripts/`, `.env`, database files, backups and `node_modules/` inaccessible over HTTP.
- Create the first admin account on a trusted terminal with `npm run admin:create` and a unique strong password.
- Configure and test SMTP before accepting live enquiries.

## Acceptance test

1. Visit `/api/health` and confirm it returns `{"status":"ok"...}`.
2. Submit a real test enquiry from the contact page using an email address you control.
3. Confirm the customer receives the success message, the email arrives in `blessedsupprovetnutritionltd@gmail.com`, and Reply works to the customer's address.
4. Check spam/quarantine if the email is not in the inbox. Confirm SMTP credentials and provider outbound SMTP policy if delivery fails.
5. Sign in to `/admin` and confirm the enquiry is also present in the admin dashboard.
6. Remove the test enquiry after verification if it should not remain in customer records.

If SMTP is missing or delivery fails, the enquiry is still saved in the private database, but the API returns an error explaining that the email notification was not delivered. Do not treat that test as a successful email-delivery check.
