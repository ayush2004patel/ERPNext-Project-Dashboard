# Deployment Checklist

1. Serve the production build behind the same trusted origin as ERPNext or an authenticated reverse proxy.
2. Use ERPNext session authentication. Never place API secrets in `VITE_*` production variables because browser bundles are public.
3. Route `/api`, `/files`, and `/private/files` to ERPNext while preserving cookies and CSRF behavior.
4. Configure the web server to return `index.html` for client-side application routes such as `/projects/:id`.
5. Run `npm run verify:full` and `npm run verify:staging` before deployment.
6. Verify project/task permissions, private attachment access, session expiry, mobile navigation, and direct URL refreshes in staging.
7. Enable HTTPS, secure cookies, server access logs, error monitoring, backups, and an ERPNext recovery procedure.

An example Nginx same-origin proxy with security headers and SPA routing is available at `deploy/nginx.conf.example`. Adapt hosts, certificates, upload limits, and Content Security Policy to the real environment before use.

Development API tokens are supported only for local development. Production deployment must not expose ERPNext API keys in client JavaScript.
