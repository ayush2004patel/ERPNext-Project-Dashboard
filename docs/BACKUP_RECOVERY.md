# Backup and Recovery

ERPNext remains the system of record. Back up the ERPNext database, public files, private files, site configuration, encryption keys, and any custom app code using the supported ERPNext/Bench process. The React build contains no authoritative business data and can be recreated from source.

## Recovery procedure

1. Restore ERPNext into an isolated recovery environment.
2. Verify database migrations, private attachments, users, roles, Projects, Tasks, Timesheets, comments, and notifications.
3. Build this frontend from the tagged source revision with `npm ci` and `npm run verify`.
4. Apply the production proxy, TLS, security headers, and same-origin session configuration.
5. Test login expiry, direct route refresh, CRUD permissions, file access, and representative analytics totals.
6. Switch traffic only after ERPNext and frontend checks pass.

Schedule restore drills and document recovery point and recovery time objectives. Store backups encrypted, off-site, access-controlled, and separately from the production host.
