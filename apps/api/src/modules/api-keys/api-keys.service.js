const crypto = require('crypto');
const db = require('../../database/database-adapter');

class ApiKeysService {
  async createKey(name, scopes = ['read:all'], userId = 'usr-admin') {
    if (typeof name !== 'string' || !name.trim()) {
      throw new Error('API key name is required');
    }
    if (!Array.isArray(scopes) || scopes.length === 0) {
      throw new Error('scopes must be a non-empty array');
    }

    const rawSecret = `geonet_live_${crypto.randomBytes(24).toString('hex')}`;
    const hashedSecret = crypto.createHash('sha256').update(rawSecret).digest('hex');
    const keyPrefix = rawSecret.slice(0, 16);
    const key = {
      name: name.trim(),
      keyPrefix,
      hashedSecret,
      userId,
      scopes: scopes.map(s => String(s).trim()).filter(Boolean),
      rateLimitPerMinute: 120,
      totalRequests: 0,
      isActive: true,
      lastUsedAt: null
    };
    const created = await db.insert('api_keys', key);
    const { hashedSecret: _redacted, ...safeApiKey } = created || key;
    return { apiKey: safeApiKey, rawSecretKey: rawSecret };
  }

  verifyKey(rawSecret, storedHashHex) {
    if (typeof rawSecret !== 'string' || !rawSecret) return false;
    if (typeof storedHashHex !== 'string' || !/^[a-fA-F0-9]{64}$/.test(storedHashHex)) return false;
    const actual = crypto.createHash('sha256').update(rawSecret).digest();
    const expected = Buffer.from(storedHashHex, 'hex');
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  }

  async listKeys() {
    const keys = await db.query('api_keys');
    return (Array.isArray(keys) ? keys : []).map(k => ({
      id: k.id,
      name: k.name,
      keyPrefix: k.keyPrefix,
      scopes: k.scopes,
      isActive: k.isActive,
      totalRequests: k.totalRequests,
      createdAt: k.createdAt
    }));
  }

  async revokeKey(id) {
    if (!id) throw new Error('API key id is required');
    return db.update('api_keys', id, { isActive: false });
  }
}

module.exports = new ApiKeysService();
