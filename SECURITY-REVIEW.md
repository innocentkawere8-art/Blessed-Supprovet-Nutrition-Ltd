# Security review — 10 November 2026

## Verified project foundation

- Public enquiry data is stored in SQLite outside the public website directory.
- The database helper resolves the private data folder and rejects a folder that resolves inside the website root, including a symlinked path that resolves back into the public root.
- Existing enquiry tables are upgraded by adding a default `new` status; existing enquiry rows are not deleted.
- Public enquiry input has server-side validation, bounded request bodies and fields, a honeypot and a rate limit.
- SQL statements use prepared parameters.
- Express identification is disabled and Helmet security headers are enabled.
- Static access is blocked for backend source, account-creation scripts, dependencies, package manifests, environment files and private storage paths.

## Admin authentication added in version 1.2

- No public administrator registration or default password exists.
- The first administrator is created locally with `npm run admin:create`; password input is hidden in an interactive terminal.
- Passwords are stored as scrypt-derived hashes with random 16-byte salts. Passwords are never written to the project files.
- Sessions use cryptographically random 32-byte tokens. Only SHA-256 token hashes are stored in the database.
- Sessions expire after eight hours. Cookies are HttpOnly and SameSite=Strict; production cookies also use Secure and the `__Host-` prefix.
- Admin write requests require a per-session CSRF token. The login endpoint also rejects a mismatched browser Origin header when one is supplied.
- Login and password-change attempts are rate-limited. Admin APIs send no-store cache headers.
- Password changes invalidate all active sessions.
- Customer-provided enquiry text is inserted into the dashboard using DOM text nodes, not HTML interpretation.
- Admin sign-in, sign-out, password changes and enquiry status updates are recorded in a private audit table.

## Remaining security work — not production-ready

- There is no multi-factor authentication, role-based access control, account lockout shared across multiple servers, password-reset workflow or administrator management screen.
- The login rate limiter uses the default in-memory store. A multi-instance deployment needs a shared rate-limit store and correctly configured trusted proxy hops.
- The dashboard currently shows the latest 50 enquiries per filter; it has no pagination, export or audit-log viewer.
- SQLite is suitable for this local single-server foundation. Production needs a durable private volume, tested backup/restore and a clear plan for database growth and concurrent access. Consider a managed database before scaling to multiple application instances.
- No email notification is sent when a new enquiry arrives.
- A privacy notice, data-retention/deletion rules and verified company contact details are still required.
- A full dependency audit and independent security test on the final hosting provider have not yet been completed.
- Production must enforce HTTPS and set `NODE_ENV=production`. Reverse-proxy trust must be configured only to the exact trusted proxy hops documented by the host.

## Historical issue in an earlier archive

An earlier website archive placed its SQLite database inside the static website root. Do not deploy that old archive. The current database helper stores private data outside the website root and blocks known private paths from static hosting.
