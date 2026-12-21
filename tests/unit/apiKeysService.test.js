const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const db = require('../../apps/api/src/database/database-adapter');
const apiKeysService = require('../../apps/api/src/modules/api-keys/api-keys.service');

describe('ApiKeysService security', () => {
  it('redacts hashedSecret from createKey response and verifies keys safely', async () => {
    const orig = db.insert;
    db.insert = async (_col, doc) => ({ id: 'k1', ...doc });
    try {
      const { apiKey, rawSecretKey } = await apiKeysService.createKey('CI Runner', ['read:metrics']);
      assert.equal(apiKey.hashedSecret, undefined);
      assert.ok(rawSecretKey.startsWith('geonet_live_'));

      const validHash = crypto.createHash('sha256').update(rawSecretKey).digest('hex');
      assert.equal(apiKeysService.verifyKey(rawSecretKey, validHash), true);
      assert.equal(apiKeysService.verifyKey('wrong', validHash), false);
      assert.equal(apiKeysService.verifyKey(rawSecretKey, 'not-hex'), false);
    } finally {
      db.insert = orig;
    }
  });

  it('rejects empty name or non-array scopes', async () => {
    await assert.rejects(() => apiKeysService.createKey('', ['read:all']), /name is required/);
    await assert.rejects(() => apiKeysService.createKey('Key', 'read:all'), /array/);
  });
});
