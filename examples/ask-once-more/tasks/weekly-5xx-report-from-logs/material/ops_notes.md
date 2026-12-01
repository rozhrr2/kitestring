# web tier - ops notes (keep updated pls)

## hosts
app-01 .. app-06   (behind lb-a, lb-b)
app-03 is the canary, gets ~5% of traffic

## logs
- access log: /var/log/shopfront/access.json.log, one JSON object per line
- logrotate: daily, gzip, keep 7
- ~8-10 GB/day per host uncompressed at peak (Nov/Dec more)

## log shipping
- shipper agent on every host tails the access log
- loads into the analytics warehouse, table analytics.web_access, every 15 min
- columns: ts (utc), host, method, route, status, duration_ms, bytes
- route is the templated path (/product/{id}), not the raw URL
- retention 180 days
- owned by data platform; all of eng has read access via the SQL console
  (console can schedule queries + email CSV, finance uses it for weekly sales)

## deploys
- Tue/Thu 10:00 UTC, rolling, canary first
- rollback: deployctl rollback shopfront

## on-call
see rota sheet, swap via #web-oncall
