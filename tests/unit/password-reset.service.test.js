const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const resetService = require('../../apps/api/src/modules/auth/password-reset.service');

describe('PasswordResetService token hashing', () => {
  const origQuery = db.query;
  const origUpdate = db.update;
  afterEach(() => { db.query = origQuery; db.update = origUpdate; });

  it('stores only SHA-256 token digests, enforces password length, and resets lockout', async () => {
    db.query = async () => [{ id: 'u-reset', email: 'reset@example.com' }];
    let patch = null;
    db.update = async (_c, _id, data) => { patch = data; };

    const res = await resetService.requestReset(' RESET@example.com ');
    assert.ok(res.resetToken);
    assert.equal(resetService.resetTokens.has(res.resetToken), false);

    await assert.rejects(() => resetService.confirmReset(res.resetToken, 'short'), /8 characters/);
    await resetService.confirmReset(res.resetToken, 'StrongPass@123');
    assert.equal(patch.failedLoginAttempts, 0);
    assert.equal(patch.lockoutUntil, null);

    await assert.rejects(() => resetService.confirmReset(res.resetToken, 'AnotherStrong@123'), /Invalid or expired/);
  });
});
