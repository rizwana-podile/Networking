const crypto = require('crypto');

class DeviceKeyService {
  generateCredentials(deviceId) {
    if (deviceId !== undefined && (typeof deviceId !== 'string' || !deviceId.trim())) {
      throw new Error('deviceId must be a non-empty string when provided');
    }
    const rawKey = `geonet_dev_${crypto.randomBytes(24).toString('hex')}`;
    const hash = crypto.createHash('sha256').update(rawKey).digest('hex');
    return { rawKey, hash };
  }

  verifyCredentials(rawKey, storedHashHex) {
    if (typeof rawKey !== 'string' || !rawKey) return false;
    if (typeof storedHashHex !== 'string' || !/^[a-fA-F0-9]{64}$/.test(storedHashHex)) return false;
    const actual = crypto.createHash('sha256').update(rawKey).digest();
    const expected = Buffer.from(storedHashHex, 'hex');
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  }
}

module.exports = new DeviceKeyService();
