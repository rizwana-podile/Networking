const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const locationsService = require('../../apps/api/src/modules/locations/locations.service');
const fleetMover = require('../../apps/api/src/modules/simulation/fleet.mover');

describe('FleetMover simulation guards', () => {
  const origQuery = db.query;
  const origIngest = locationsService.ingestLocation;
  afterEach(() => {
    fleetMover.stop();
    db.query = origQuery;
    locationsService.ingestLocation = origIngest;
  });

  it('clamps boundary GPS coordinates, skips invalid/offline devices, and isolates errors', async () => {
    const ingested = [];
    db.query = async () => [
      { deviceId: 'd1', isSimulated: true, status: 'ONLINE', latitude: 89.9999, longitude: 179.9999, batteryLevel: 50 },
      { deviceId: 'd2', isSimulated: true, status: 'OFFLINE', latitude: 10, longitude: 10 },
      { deviceId: 'd3', isSimulated: true, status: 'ONLINE', latitude: NaN, longitude: 10 },
      { deviceId: 'd4', isSimulated: true, status: 'ONLINE', latitude: 0, longitude: 0 }
    ];
    locationsService.ingestLocation = async (pt) => {
      if (pt.deviceId === 'd4') throw new Error('boom');
      ingested.push(pt);
    };
    const count = await fleetMover.tick();
    assert.equal(count, 1);
    assert.ok(ingested[0].latitude >= -90 && ingested[0].latitude <= 90);
    assert.ok(ingested[0].longitude >= -180 && ingested[0].longitude <= 180);
    assert.ok(ingested[0].headingDegrees >= 0 && ingested[0].headingDegrees < 360);
  });

  it('clears interval handle cleanly on stop', () => {
    fleetMover.start(10000);
    assert.equal(fleetMover.isRunning, true);
    fleetMover.stop();
    assert.equal(fleetMover.isRunning, false);
    assert.equal(fleetMover.interval, null);
  });
});
