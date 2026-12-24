# Uptime and Backup

## Uptime alert

An external cron job checks the live site on a fixed interval.

- Target 1: `https://heckmedia.in/`
- Target 2: `https://heckmedia.in/api/health`
- Expected: HTTP 200 from both targets.
- `/api/health` returns `{ ok: true, service, time }` and must not be cached.
- If either check fails or times out, the cron job sends an alert to the founder.
- The cron job runs outside this app, so an app outage does not stop the alert.

## Supabase backup (founder steps)

1. Open the Supabase Dashboard for the project.
2. Go to Database > Backups.
3. Confirm that daily backups run on the current plan.
4. Check whether Point-in-Time Recovery (PITR) is available on the plan. Enable it if the plan supports it and the project needs it.
5. To restore: open Database > Backups, pick a backup or recovery point, and follow the restore flow. Test a restore on a non-production project before relying on it.
6. Keep all database data, connection strings, API keys, and service role keys private. Never share them in chat, email, screenshots, or commits.