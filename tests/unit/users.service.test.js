const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const usersService = require('../../apps/api/src/modules/users/users.service');

describe('UsersService allowlist and null guards', () => {
  const origQuery = db.query;
  const origUpdate = db.update;
  afterEach(() => { db.query = origQuery; db.update = origUpdate; });

  it('guards null name/email fields during search', async () => {
    db.query = async () => [
      { id: '1', name: null, email: 'alice@example.com', role: 'USER', isActive: true },
      { id: '2', name: 'Bob', email: null, role: 'USER', isActive: true }
    ];
    const res = await usersService.listUsers({ search: 'alice' });
    assert.equal(res.total, 1);
    assert.equal(res.items[0].id, '1');
  });

  it('blocks mass assignment of role and password_hash in updateUser', async () => {
    let saved = null;
    db.update = async (_c, _id, patch) => { saved = patch; return { id: 'u1', ...patch, password_hash: 'secret' }; };
    await assert.rejects(() => usersService.updateUser('u1', { role: 'ADMIN', password_hash: 'hacked' }), /No valid/);
    const updated = await usersService.updateUser('u1', { name: '  Alice  ', role: 'ADMIN', password_hash: 'x' });
    assert.deepEqual(saved, { name: 'Alice' });
    assert.equal('password_hash' in updated, false);
  });
});
