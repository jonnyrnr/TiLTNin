<div align="center">
<img src="docs/banner.svg" alt="TiLTN Tow Tracker" width="100%">

<a href="https://jonnyrnr.github.io/TiLTNin/"><img alt="demo live" src="https://img.shields.io/badge/demo-live-ff8a1f?style=for-the-badge&logo=githubpages&logoColor=fff"></a>
<a href="https://github.com/jonnyrnr/TiLTNin/actions"><img alt="deploy" src="https://img.shields.io/github/actions/workflow/status/jonnyrnr/TiLTNin/pages.yml?style=for-the-badge&label=build"></a>
<a href="LICENSE"><img alt="license MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge"></a>

<img alt="Node.js" src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=fff">
<img alt="Express" src="https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=fff">
<img alt="Leaflet" src="https://img.shields.io/badge/Leaflet-199900?style=flat-square&logo=leaflet&logoColor=fff">
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=000">
<img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=fff">
<img alt="CSS3" src="https://img.shields.io/badge/CSS3-663399?style=flat-square&logo=css&logoColor=fff">

### Live tow-truck tracking for a real Phoenix towing company: driver on a map, live ETA, and a QR code that calls dispatch.

**[▶ Open the live app](https://jonnyrnr.github.io/TiLTNin/)** · [landing page](https://jonnyrnr.github.io/TiLTNin/home.html)

</div>

<p align="center"><img src="docs/demo.gif" alt="TiLTN Tow Tracker demo" width="820"></p>

Built for **TilTN Towing & Transport** (Phoenix, AZ). The customer opens one link and sees where the truck is and when it arrives; the driver's phone or telematics posts GPS to a tiny REST API. The hosted demo has no backend, so it switches to **demo mode** and drives a simulated truck along a real route across central Phoenix.

## ✨ Features

- **Live map** (Leaflet + OpenStreetMap, dark-styled) with the truck, the pickup pin and the route travelled so far
- **ETA + job progress**: big ETA readout, progress bar and Dispatched → En route → Arriving → On scene steps
- **Call dispatch**: QR code (`tel:` URI) plus a tap-to-call button
- **REST API**: `GET /api/driver`, `POST /api/driver/update` with coordinate validation
- **Optional auth**: bearer token for updates via `DRIVER_TOKEN`
- **Auto demo mode**: no API reachable → a simulated driver loops the route, so the static site always shows the product
- **Marketing landing page** (`/home.html`) with a live ETA widget
- `node:test` smoke test + GitHub Actions CI; Pages auto-deploy from `public/`

<table><tr><td width="50%"><img src="docs/screenshot.png" alt="Tracker (demo mode)"><br><sub>Tracker (demo mode)</sub></td><td width="50%"><img src="docs/landing.png" alt="Company landing page"><br><sub>Company landing page</sub></td></tr></table>

## 🧠 How it works

```mermaid
sequenceDiagram
  participant D as Driver phone / telematics
  participant API as Express API (server.js)
  participant C as Customer browser (public/)
  D->>API: POST /api/driver/update {lat, lng, eta_minutes}<br/>Authorization: Bearer DRIVER_TOKEN
  loop every 5 s
    C->>API: GET /api/driver
    API-->>C: {lat, lng, eta_minutes, updated_at}
  end
  Note over C: No API (static hosting)?<br/>→ demo mode: simulated route
```

```text
server.js          Express app: static files + /api/driver (GET, POST update)
public/index.html  tracker: map, ETA, steps, QR call card
public/app.js      live polling + demo-mode route simulation
public/home.html   company landing page (/home)
test/              node:test API smoke test
```

## 🚀 Run it

```bash
git clone https://github.com/jonnyrnr/TiLTNin.git && cd TiLTNin
npm install
npm start          # http://localhost:3000  (tracker)  ·  /home  (landing page)
npm test
```
Push a position (from a driver app, a phone shortcut, or a telematics webhook):
```bash
curl -X POST http://localhost:3000/api/driver/update \
  -H 'Content-Type: application/json' \
  -d '{"lat":33.4255,"lng":-111.94,"eta_minutes":8}'
```
Require auth with `DRIVER_TOKEN=secret npm start` and send `-H 'Authorization: Bearer secret'`.

## 🗺️ Roadmap

- [ ] Multiple drivers and per-job tracking links
- [ ] WebSockets instead of polling
- [ ] Driver-side page that shares GPS with `navigator.geolocation`
- [ ] Persist jobs (SQLite / Postgres)
- [ ] SMS link to the customer when a job is dispatched

## 📄 License

MIT © Jonathan Wiese ([@jonnyrnr](https://github.com/jonnyrnr)). See [LICENSE](LICENSE).
