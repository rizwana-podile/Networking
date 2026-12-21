const SEVERITY_LEVELS = Object.freeze({
  INFO: Object.freeze({ priority: 1, color: '#3B82F6', sound: false }),
  LOW: Object.freeze({ priority: 2, color: '#10B981', sound: false }),
  MEDIUM: Object.freeze({ priority: 3, color: '#F59E0B', sound: false }),
  HIGH: Object.freeze({ priority: 4, color: '#F97316', sound: true }),
  CRITICAL: Object.freeze({ priority: 5, color: '#EF4444', sound: true })
});

function getSeverityConfig(sev) {
  if (typeof sev !== 'string') return SEVERITY_LEVELS.INFO;
  const key = sev.trim().toUpperCase();
  if (!Object.prototype.hasOwnProperty.call(SEVERITY_LEVELS, key)) {
    return SEVERITY_LEVELS.INFO;
  }
  return SEVERITY_LEVELS[key];
}

module.exports = { SEVERITY_LEVELS, getSeverityConfig };
