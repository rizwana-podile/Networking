const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const auditExplorer = require('../../apps/api/src/modules/audit/audit-explorer.service');

describe('AuditExplorerService null guards and pagination', () => {
  const origQuery = db.query;
  afterEach(() => { db.query = origQuery; });

  it('guards null action/userName fields and clamps limit/offset', async () => {
    db.query = async () => [
      { id: '1', action: null, userName: 'alice', resource: 'NODE' },
      { id: '2', action: 'UPDATE_NODE', userName: null, resource: 'NODE' },
      { id: '3', action: 'DELETE_NODE', userName: 'bob', resource: 'NODE' },
      { id: '4', action: 'CREATE_NODE', userName: 'bob', resource: 'NODE' }
    ];
    const filtered = await auditExplorer.search({ user: 'bob', limit: 1, offset: 0 });
    assert.equal(filtered.total, 2);
    assert.equal(filtered.items[0].id, '4');

    const clamped = await auditExplorer.search({ limit: 9999, offset: -5 });
    assert.equal(clamped.limit, 200);
    assert.equal(clamped.offset, 0);
  });
});
