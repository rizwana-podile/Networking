const crypto = require('crypto');
const db = require('../../database/database-adapter');
const locationsService = require('../locations/locations.service');

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const randFraction = () => crypto.randomInt(0, 10000) / 10000;

class FleetMover {
  constructor() {
    this.interval = null;
    this.isRunning = false;
  }

  start(tickMs = 1500) {
    if (this.isRunning) return;
    const safeTickMs = Number.isFinite(tickMs) && tickMs >= 250 ? Math.min(tickMs, 60000) : 1500;
    this.isRunning = true;
    this.interval = setInterval(() => {
      this.tick().catch((err) => {
        console.error('[Simulation] FleetMover tick error:', err.message);
      });
    }, safeTickMs);
    if (typeof this.interval.unref === 'function') this.interval.unref();
    console.log('[Simulation] GPS Fleet Mover active');
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.isRunning = false;
  }

  async tick() {
    const devices = await db.query('devices');
    if (!Array.isArray(devices)) return 0;
    let updated = 0;
    for (const d of devices) {
      if (!d || !d.isSimulated || d.status === 'OFFLINE') continue;
      if (!Number.isFinite(d.latitude) || !Number.isFinite(d.longitude)) continue;

      const dLat = (randFraction() - 0.5) * 0.0012;
      const dLng = (randFraction() - 0.5) * 0.0012;
      const newLat = clamp(d.latitude + dLat, -90, 90);
      const newLng = clamp(d.longitude + dLng, -180, 180);
      const speed = parseFloat((35.0 + randFraction() * 25.0).toFixed(1));
      const battery = Number.isFinite(d.batteryLevel) ? d.batteryLevel : 100;

      try {
        await locationsService.ingestLocation({
          deviceId: d.deviceId,
          latitude: newLat,
          longitude: newLng,
          speedKph: speed,
          headingDegrees: crypto.randomInt(0, 360),
          batteryLevel: Math.max(10, battery - (randFraction() < 0.1 ? 1 : 0)),
          timestamp: new Date().toISOString()
        });
        updated++;
      } catch (err) {
        console.error(`[Simulation] Failed ingest for ${d.deviceId}:`, err.message);
      }
    }
    return updated;
  }
}

module.exports = new FleetMover();
