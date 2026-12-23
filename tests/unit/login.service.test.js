const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const passwordService = require('../../apps/api/src/modules/auth/password.service');
const loginService = require('../../apps/api/src/modules/auth/login.service');

describe('LoginService input and status guards', () => {
  const origQuery = db.query;
  const origUpdate = db.update;
  afterEach(() => { db.query = origQuery; db.update = origUpdate; });

  it('rejects non-string or empty credentials without crashing', async () => {
    await assert.rejects(() => loginService.login(null, 'pass'), /Invalid credentials/);
    await assert.rejects(() => loginService.login('a@b.com', ''), /Invalid credentials/);
  });

  it('blocks deactivated accounts and trims email on valid login', async () => {
    const hash = passwordService.hash('ValidPass@123');
    db.query = async () => [{ id: 'u1', name: 'Inactive', email: 'off@example.com', role: 'USER', isActive: false, password_hash: hash }];
    await assert.rejects(() => loginService.login('off@example.com', 'ValidPass@123'), /disabled/);

    let lastPatch = null;
    db.query = async () => [{ id: 'u2', name: 'Active', email: 'on@example.com', role: 'USER', isActive: true, password_hash: hash }];
    db.update = async (_c, _id, patch) => { lastPatch = patch; };
    const result = await loginService.login('  ON@Example.com  ', 'ValidPass@123', '203.0.113.7');
    assert.equal(result.user.id, 'u2');
    assert.equal(lastPatch.lastLoginIp, '203.0.113.7');
  });
});
