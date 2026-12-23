const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const linksService = require('../../apps/api/src/modules/topology/links.service');

describe('LinksService validation', () => {
  const origInsert = db.insert;
  afterEach(() => { db.insert = origInsert; });

  it('blocks missing endpoints, self-loops, invalid types, and bad metrics', async () => {
    await assert.rejects(() => linksService.createLink({}), /required/);
    await assert.rejects(() => linksService.createLink({ sourceNodeId: 'a', targetNodeId: 'a' }), /Self-loop/);
    await assert.rejects(() => linksService.createLink({ sourceNodeId: 'a', targetNodeId: 'b', linkType: 'DIALUP' }), /linkType/);
    await assert.rejects(() => linksService.createLink({ sourceNodeId: 'a', targetNodeId: 'b', bandwidthMbps: 0 }), /bandwidthMbps/);
    await assert.rejects(() => linksService.createLink({ sourceNodeId: 'a', targetNodeId: 'b', latencyMs: -1 }), /latencyMs/);
  });

  it('preserves 0ms latency and normalizes linkType case', async () => {
    let saved = null;
    db.insert = async (_c, doc) => { saved = doc; return { id: 'l1', ...doc }; };
    await linksService.createLink({ sourceNodeId: 'a', targetNodeId: 'b', linkType: 'fiber', latencyMs: 0 });
    assert.equal(saved.linkType, 'FIBER');
    assert.equal(saved.latencyMs, 0);
  });
});
