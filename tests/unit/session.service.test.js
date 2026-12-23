const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const sessionService = require('../../apps/api/src/modules/auth/session.service');

describe('SessionService lifecycle guards', () => {
  it('enforces TTL expiration and owner-scoped revocation', async () => {
    assert.throws(() => sessionService.createSession(''), /userId/);
    const s1 = sessionService.createSession('u-a', '127.0.0.1', 'agent', 60000);
    const s2 = sessionService.createSession('u-a', '127.0.0.1', 'agent', 20);
    assert.equal(sessionService.revokeSession(s1.id, 'u-other'), false);
    await new Promise((r) => setTimeout(r, 35));
    assert.equal(sessionService.getUserSessions('u-a').length, 1);
    assert.equal(sessionService.revokeAllUserSessions('u-a'), 1);
    assert.equal(sessionService.getUserSessions('u-a').length, 0);
  });
});
