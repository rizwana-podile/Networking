const test = require('node:test');
const assert = require('node:assert/strict');
const devicesService = require('../../apps/api/src/modules/devices/devices.service');
const db = require('../../apps/api/src/database/database-adapter');

test('validateCoordinates preserves 0,0 equator/prime meridian and rejects out-of-bounds', () => {
  assert.deepEqual(devicesService.validateCoordinates(0, 0), { latitude: 0, longitude: 0 });
  assert.throws(() => devicesService.validateCoordinates(95, 0), /Latitude/);
  assert.throws(() => devicesService.validateCoordinates(0, -181), /Longitude/);
});

test('createDevice rejects empty name and preserves 0 coordinates with unique crypto deviceId', async () => {
  await assert.rejects(() => devicesService.createDevice({ name: '   ' }), /required/i);

  const origInsert = db.insert;
  db.insert = async (_col, doc) => doc;
  try {
    const { device } = await devicesService.createDevice({
      name: '  Gateway Node 01 ',
      latitude: 0,
      longitude: 0
    });
    assert.equal(device.name, 'Gateway Node 01');
    assert.equal(device.latitude, 0);
    assert.equal(device.longitude, 0);
    assert.match(device.deviceId, /^DEV-[A-F0-9]{8}$/);
  } finally {
    db.insert = origInsert;
  }
});

test('updateDevice strips sensitive non-allowlisted fields like apiKeyHash', async () => {
  let capturedPatch = null;
  const origUpdate = db.update;
  db.update = async (_col, _id, patch) => {
    capturedPatch = patch;
    return patch;
  };
  try {
    await devicesService.updateDevice('d1', { name: 'Renamed', apiKeyHash: 'forged' });
    assert.deepEqual(capturedPatch, { name: 'Renamed' });
  } finally {
    db.update = origUpdate;
  }
});
