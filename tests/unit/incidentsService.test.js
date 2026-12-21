const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const incidentsService = require('../../apps/api/src/modules/alerts/incidents.service');

describe('IncidentsService comment validation', () => {
  it('rejects missing incidentId or blank comment', async () => {
    await assert.rejects(() => incidentsService.addComment('', 'alice', 'hi'), /incidentId/);
    await assert.rejects(() => incidentsService.addComment('inc-1', 'alice', '   '), /Comment/);
  });

  it('returns defensive copies so callers cannot mutate internal state', async () => {
    const id = 'inc-copy-test';
    await incidentsService.addComment(id, 'alice', 'Investigating');
    const fetched = incidentsService.getComments(id);
    fetched[0].comment = 'tampered';
    fetched.push({ fake: true });
    const refetched = incidentsService.getComments(id);
    assert.equal(refetched.length, 1);
    assert.equal(refetched[0].comment, 'Investigating');
  });
});
