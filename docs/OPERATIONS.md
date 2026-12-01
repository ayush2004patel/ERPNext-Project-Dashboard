# Operations and Diagnostics

The Settings page contains a session-local API diagnostics panel. It records method, resource URL, response status, error category, local request reference, and duration for the latest 50 requests. Request bodies, cookies, authorization headers, and API credentials are not recorded.

For a failure, capture the visible error message, request reference, timestamp, HTTP status, authenticated ERPNext user, and relevant server logs. A 401 indicates authentication/session recovery, 403 indicates ERPNext permission rules, 417/422 indicates validation, and 5xx requires ERPNext server investigation.

Client queries do not retry authentication, permission, not-found, conflict, or validation responses. Transient network and server failures may retry twice. Mutations are not retried automatically because duplicate writes can be unsafe.

Production monitoring should be implemented at the reverse proxy and ERPNext server. Alert on sustained 5xx rates, authentication anomalies, slow API responses, failed background jobs, storage pressure, and backup failures.
