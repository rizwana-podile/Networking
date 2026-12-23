const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const prefs = require('../../apps/api/src/modules/notifications/preferences.service');

describe('PreferencesService allowlist guards', () => {
  it('returns immutable default copies and validates userId', () => {
    const def = prefs.get('u-pref-test');
    def.emailAlerts = false;
    assert.equal(prefs.get('u-pref-test').emailAlerts, true);
    assert.throws(() => prefs.set('', { emailAlerts: false }), /userId/);
  });

  it('allowlists boolean keys and strips unexpected properties', () => {
    const updated = prefs.set('u-pref-2', { emailAlerts: false, criticalOnly: true, role: 'ADMIN', __proto__: { polluted: true } });
    assert.equal(updated.emailAlerts, false);
    assert.equal(updated.criticalOnly, true);
    assert.equal('role' in updated, false);
    assert.equal({}.polluted, undefined);
    assert.throws(() => prefs.set('u-pref-2', { emailAlerts: 'yes' }), /boolean/);
    assert.equal(prefs.reset('u-pref-2'), true);
  });
});
