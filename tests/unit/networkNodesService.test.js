const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const nodesService = require('../../apps/api/src/modules/network/nodes.service');

describe('NetworkNodesService guards', () => {
  it('handles sparse records during search without throwing', async () => {
    const orig = db.query;
    db.query = async () => [{ name: undefined, ipAddress: undefined }, { name: 'Edge-1', ipAddress: '10.0.0.1' }];
    try {
      const res = await nodesService.listNodes({ search: 'edge' });
      assert.equal(res.total, 1);
    } finally {
      db.query = orig;
    }
  });

  it('requires name and ipAddress on create and strips disallowed update keys', async () => {
    await assert.rejects(() => nodesService.createNode({}), /name is required/);
    await assert.rejects(() => nodesService.createNode({ name: 'gw' }), /ipAddress is required/);

    const orig = db.update;
    let captured;
    db.update = async (_c, _id, u) => { captured = u; return u; };
    try {
      await nodesService.updateNode('n1', { name: 'Core', healthScore: 999, __evil: true });
      assert.equal(captured.name, 'Core');
      assert.equal(captured.healthScore, undefined);
      assert.equal(captured.__evil, undefined);
    } finally {
      db.update = orig;
    }
  });
});
