# TiLTN Towing — Live Driver Tracker

A small full-stack web app for **TilTN Towing and Transport** (Phoenix, AZ): customers see the tow driver's position on a live map with an ETA and can scan a QR code to call dispatch; the driver's phone or telematics system posts location updates to a simple REST API. Includes the company's marketing landing page.

<!-- Screenshot: add a capture of the running app at docs/screenshot.png and uncomment the line below -->
<!-- ![Screenshot](docs/screenshot.png) -->

## Features

- **Live map** (Leaflet + OpenStreetMap) with the driver marker and ETA, polling every 5 s
- **QR code** that dials the business phone (`tel:` URI)
- **REST API:** `GET /api/driver`, `POST /api/driver/update` with coordinate validation
- Optional **bearer-token auth** for updates (`DRIVER_TOKEN`)
- **Landing page** at `/home` (merged from the `TiLTNin99` repo) whose tracker widget reads the live ETA from the API
- Automated API smoke test + GitHub Actions CI

## Getting started

```bash
npm install
npm start                    # http://localhost:3000  (tracker)  ·  /home (landing page)
```

Send a location update (e.g. from a driver app):

```bash
curl -X POST http://localhost:3000/api/driver/update \
  -H 'Content-Type: application/json' \
  -d '{"lat":33.4255,"lng":-111.94,"eta_minutes":8}'
```

To require auth: `DRIVER_TOKEN=secret npm start` and add `-H 'Authorization: Bearer secret'`.

## Tests

```bash
npm test
```

## Tech stack

Node.js · Express 4 · Leaflet 1.9 · qrcodejs · node:test · GitHub Actions

## Status

**Working.** Fixed in this pass: the Leaflet `<script>`/`<link>` tags had invalid Subresource-Integrity hashes, so browsers blocked Leaflet and the map never loaded.

**Next steps:** persist state (driver state is in memory), multiple drivers/jobs with per-job tracking links, WebSockets instead of polling, and a minimal driver-side page that shares GPS via `navigator.geolocation`.

## License

MIT — see [LICENSE](LICENSE).
