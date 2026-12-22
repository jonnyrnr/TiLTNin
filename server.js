const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory driver state (for demo). Replace by real DB or external API.
let driverState = {
  id: 'driver-1',
  lat: 33.448376,    // Phoenix default sample location
  lng: -112.074036,
  eta_minutes: 12,
  updated_at: new Date().toISOString()
};

// Get current driver info
app.get('/api/driver', (req, res) => {
  res.json(driverState);
});

// Update driver location & ETA (driver mobile app or management system can POST here)
// Optional shared-secret auth: set DRIVER_TOKEN and send it as `Authorization: Bearer <token>`.
const DRIVER_TOKEN = process.env.DRIVER_TOKEN;

app.post('/api/driver/update', (req, res) => {
  if (DRIVER_TOKEN && req.get('authorization') !== `Bearer ${DRIVER_TOKEN}`) {
    return res.status(401).json({ ok: false, message: 'Unauthorized' });
  }
  const { id, lat, lng, eta_minutes } = req.body || {};
  const validCoords = typeof lat === 'number' && typeof lng === 'number' &&
    lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  if (validCoords) {
    driverState.id = id || driverState.id;
    driverState.lat = lat;
    driverState.lng = lng;
    driverState.eta_minutes = typeof eta_minutes === 'number' ? eta_minutes : driverState.eta_minutes;
    driverState.updated_at = new Date().toISOString();
    return res.json({ ok: true, driverState });
  }
  return res.status(400).json({ ok: false, message: 'Invalid payload. Expect { lat: number, lng: number, eta_minutes?: number }' });
});

// Marketing landing page (merged from the TiLTNin99 repo)
app.get('/home', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'home.html'));
});

// serve index.html for all other routes (optional SPA support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
