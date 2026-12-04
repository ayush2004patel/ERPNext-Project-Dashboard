# Deployment Checklist

1. Serve the production build behind the same trusted origin as ERPNext or an authenticated reverse proxy.
2. Use ERPNext session authentication. Never place API secrets in `VITE_*` production variables because browser bundles are public.
3. Route `/api`, `/files`, `/private/files`, `/login`, and ERPNext login assets to ERPNext while preserving cookies and CSRF behavior. The example Nginx configuration includes these routes.
4. Configure the web server to return `index.html` for client-side application routes such as `/projects/:id`.
5. Run `npm run verify:full` and `npm run verify:staging` before deployment.
6. Verify project/task permissions, private attachment access, session expiry, mobile navigation, and direct URL refreshes in staging.
7. Enable HTTPS, secure cookies, server access logs, error monitoring, backups, and an ERPNext recovery procedure.

An example Nginx same-origin proxy with security headers and SPA routing is available at `deploy/nginx.conf.example`. Adapt hosts, certificates, upload limits, and Content Security Policy to the real environment before use.

Development API tokens are supported only for local development. Production deployment must not expose ERPNext API keys in client JavaScript.

For multi-user access, leave `VITE_API_KEY` and `VITE_API_SECRET` unset in production. Each user follows the dashboard’s ERPNext sign-in link and authenticates with their own ERPNext email/password (and OTP when enabled); ERPNext then applies that user’s roles and permissions through the same-origin session cookie.

## Vercel deployment

The repository's `vercel.json` configures `velo-pm.vercel.app` as a same-origin gateway to the ERPNext site at `https://test.pmppl.com`. Specific ERPNext login, API, file, and login-asset paths are rewritten to that origin; the final catch-all rewrite serves `index.html` for React routes such as `/settings` and `/projects/:id`.

In the Vercel project settings:

1. Use the Vite framework preset and keep the build command as `npm run build` and output directory as `dist`.
2. Remove `VITE_API_KEY`, `VITE_API_SECRET`, and `VITE_API_BASE_URL` from every production and preview environment.
3. Redeploy after changes to `vercel.json` because routing configuration is applied at deployment time.
4. Open `/settings` directly, sign in through `/login`, and verify `/api/method/frappe.auth.get_logged_user` reports the signed-in ERPNext user.

The upstream ERPNext site should issue its `sid` cookie without a fixed `Domain=test.pmppl.com` attribute. A fixed upstream cookie domain prevents the browser from storing the session for the Vercel hostname. If login succeeds but the dashboard remains a Guest session, inspect the `/login` response cookie in browser developer tools and use the Nginx same-origin deployment instead or adjust the ERPNext proxy/cookie configuration.
