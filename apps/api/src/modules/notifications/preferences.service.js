const ALLOWED_KEYS = ['emailAlerts', 'inAppToasts', 'criticalOnly', 'networkAlerts', 'deviceAlerts'];
const DEFAULT_PREFS = Object.freeze({
  emailAlerts: true,
  inAppToasts: true,
  criticalOnly: false,
  networkAlerts: true,
  deviceAlerts: true
});

class PreferencesService {
  constructor() {
    this.prefs = new Map();
  }

  get(userId) {
    if (typeof userId !== 'string' || !userId.trim()) {
      return { ...DEFAULT_PREFS };
    }
    const stored = this.prefs.get(userId.trim());
    return stored ? { ...stored } : { ...DEFAULT_PREFS };
  }

  set(userId, preferences) {
    if (typeof userId !== 'string' || !userId.trim()) {
      throw new Error('userId must be a non-empty string');
    }
    if (!preferences || typeof preferences !== 'object' || Array.isArray(preferences)) {
      throw new Error('preferences must be an object');
    }
    const key = userId.trim();
    const next = this.get(key);
    for (const field of ALLOWED_KEYS) {
      if (Object.prototype.hasOwnProperty.call(preferences, field)) {
        if (typeof preferences[field] !== 'boolean') {
          throw new Error(`Preference '${field}' must be a boolean`);
        }
        next[field] = preferences[field];
      }
    }
    this.prefs.set(key, next);
    return { ...next };
  }

  reset(userId) {
    if (typeof userId !== 'string' || !userId.trim()) return false;
    return this.prefs.delete(userId.trim());
  }
}

module.exports = new PreferencesService();
