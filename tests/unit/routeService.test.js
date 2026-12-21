const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const routeService = require('../../apps/api/src/modules/locations/route.service');

describe('RouteService validation and guards', () => {
  it('rejects invalid or inverted date ranges', async () => {
    await assert.rejects(() => routeService.getRoute('dev1', 'bad', '2026-12-01'), /startDate/);
    await assert.rejects(() => routeService.getRoute('dev1', '2026-12-10', '2026-12-01'), /after endDate/);
  });

  it('ignores non-finite coordinates without producing NaN distance', async () => {
    const orig = db.query;
    db.query = async () => [
      { deviceId: 'dev1', timestamp: '2026-12-01T10:00:00Z', latitude: 12.9716, longitude: 77.5946 },
      { deviceId: 'dev1', timestamp: '2026-12-01T10:05:00Z', latitude: NaN, longitude: 77.5946 },
      { deviceId: 'dev1', timestamp: '2026-12-01T10:10:00Z', latitude: 12.9720, longitude: 77.5950 }
    ];
    try {
      const res = await routeService.getRoute('dev1', '2026-12-01T00:00:00Z', '2026-12-01T23:59:59Z');
      assert.equal(res.totalPoints, 3);
      assert.notEqual(res.totalDistanceKm, 'NaN');
    } finally {
      db.query = orig;
    }
  });
});
