const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const auditService = require('../../apps/api/src/modules/audit/audit.service');

describe('AuditService getLogs bounds', () => {
  it('clamps zero, negative, and huge limits safely', async () => {
    const orig = db.query;
    db.query = async () => Array.from({ length: 60 }, (_, i) => ({ id: i }));
    try {
      assert.equal((await auditService.getLogs(0)).length, 50);
      assert.equal((await auditService.getLogs(-5)).length, 50);
      assert.equal((await auditService.getLogs(2)).length, 2);
      assert.deepEqual((await auditService.getLogs(2)).map(x => x.id), [59, 58]);
    } finally {
      db.query = orig;
    }
  });
});
