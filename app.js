// TiLTN Tow Tracker: QR call card, live map, ETA.
// Live mode: polls the Express API (GET api/driver).
// Demo mode: when no API answers (e.g. the static GitHub Pages build), a simulated
// tow truck drives a real route across central Phoenix to the customer.

const PHONE_URI = 'tel:+16025795145';
const API_DRIVER_URL = 'api/driver';
const POLL_MS = 5000;

const CUSTOMER = [33.4942, -112.0740]; // pickup location (demo)
const DEMO_ROUTE = [ // yard → I-17 → Indian School → Central Ave
  [33.4255, -112.1155], [33.4340, -112.1150], [33.4483, -112.1140], [33.4630, -112.1135],
  [33.4775, -112.1130], [33.4945, -112.1125], [33.4943, -112.0995], [33.4942, -112.0860], [33.4942, -112.0740]
];

document.addEventListener('DOMContentLoaded', () => {
  new QRCode(document.getElementById('qrcode'), { text: PHONE_URI, width: 200, height: 200, colorDark: '#07090d' });
  document.getElementById('phone-link').href = PHONE_URI;

  const map = L.map('map', { zoomControl: false }).setView([33.46, -112.095], 13);
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors' }).addTo(map);

  const truckIcon = L.divIcon({ className: 'truck', html: '🛻', iconSize: [30, 30], iconAnchor: [15, 15] });
  const pinIcon = L.divIcon({ className: 'truck', html: '📍', iconSize: [30, 30], iconAnchor: [15, 28] });
  const marker = L.marker(DEMO_ROUTE[0], { icon: truckIcon }).addTo(map);
  L.marker(CUSTOMER, { icon: pinIcon }).addTo(map).bindTooltip('Pickup', { direction: 'top', offset: [0, -24] });

  const $ = (id) => document.getElementById(id);
  const mode = $('mode');

  function setStep(i) {
    document.querySelectorAll('#steps li').forEach((li, n) => {
      li.className = n < i ? 'done' : n === i ? 'active' : '';
    });
  }
  function render({ lat, lng, eta_minutes, updated_at }, progress, speed) {
    marker.setLatLng([lat, lng]);
    $('eta').textContent = eta_minutes <= 0 ? 'Arrived' : eta_minutes < 1 ? '<1 min' : `${Math.round(eta_minutes)} min`;
    $('updated').textContent = `Last update: ${new Date(updated_at).toLocaleTimeString()}`;
    if (progress != null) $('progress').style.width = `${Math.round(progress * 100)}%`;
    $('speed').textContent = speed ?? `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    setStep(eta_minutes <= 0 ? 3 : eta_minutes <= 2 ? 2 : 1);
  }

  async function fetchDriver() {
    const res = await fetch(API_DRIVER_URL, { cache: 'no-store' });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.includes('json')) throw new Error('no api');
    const d = await res.json();
    if (typeof d.lat !== 'number' || typeof d.lng !== 'number') throw new Error('bad data');
    return d;
  }

  async function live() {
    const first = await fetchDriver();
    mode.textContent = '● LIVE'; mode.className = 'pill live';
    const start = first.eta_minutes || 1;
    const tick = (d) => render(d, 1 - d.eta_minutes / Math.max(start, d.eta_minutes), null);
    tick(first); map.panTo([first.lat, first.lng]);
    setInterval(() => fetchDriver().then(tick).catch(() => { $('updated').textContent = 'Connection lost, retrying…'; }), POLL_MS);
  }

  function demo() {
    mode.textContent = '◐ DEMO · simulated driver'; mode.className = 'pill demo';
    const line = L.polyline(DEMO_ROUTE, { color: '#ffb020', weight: 5, opacity: .85, dashArray: '1 10', lineCap: 'round' }).addTo(map);
    map.fitBounds(line.getBounds(), { padding: [60, 60] });
    const done = L.polyline([DEMO_ROUTE[0]], { color: '#ff5a1f', weight: 5 }).addTo(map);
    // cumulative lengths for smooth interpolation
    const seg = DEMO_ROUTE.slice(1).map((p, i) => map.distance(DEMO_ROUTE[i], p));
    const total = seg.reduce((a, b) => a + b, 0);
    const TRIP_SECONDS = 60, ETA_START = 14;
    let t = 0;
    setStep(0);
    const timer = setInterval(() => {
      t = Math.min(1, t + 1 / (TRIP_SECONDS * 2));
      let dist = t * total, i = 0;
      while (i < seg.length - 1 && dist > seg[i]) { dist -= seg[i]; i++; }
      const f = Math.min(1, dist / seg[i]);
      const a = DEMO_ROUTE[i], b = DEMO_ROUTE[i + 1];
      const pos = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      done.setLatLngs([...DEMO_ROUTE.slice(0, i + 1), pos]);
      const speed = t >= 1 ? 'parked' : `${Math.round(38 + 10 * Math.sin(t * 20))} mph`;
      render({ lat: pos[0], lng: pos[1], eta_minutes: ETA_START * (1 - t), updated_at: Date.now() }, t, speed);
      if (t >= 1) { clearInterval(timer); setTimeout(() => { t = 0; demo.loop(); }, 6000); }
    }, 500);
    demo.loop = () => { map.removeLayer(line); map.removeLayer(done); demo(); };
  }

  live().catch(demo);
});
