const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const deviceKeyService = require('../../apps/api/src/modules/devices/device-key.service');

describe('DeviceKeyService', () => {
  it('generates and verifies device credentials in constant time', () => {
    const { rawKey, hash } = deviceKeyService.generateCredentials('dev-100');
    assert.ok(rawKey.startsWith('geonet_dev_'));
    assert.equal(hash.length, 64);
    assert.equal(deviceKeyService.verifyCredentials(rawKey, hash), true);
    assert.equal(deviceKeyService.verifyCredentials('bad', hash), false);
    assert.equal(deviceKeyService.verifyCredentials(rawKey, 'zzzz'), false);
  });
});
