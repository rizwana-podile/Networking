const db = require('../../database/database-adapter');

const ALLOWED_SEVERITIES = ['INFO', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const ALLOWED_STATUSES = ['OPEN', 'ACKNOWLEDGED', 'RESOLVED'];

class AlertsService {
  async listAlerts(status) {
    let list = await db.query('alerts');
    if (!Array.isArray(list)) list = [];
    if (status) {
      const normalized = String(status).trim().toUpperCase();
      if (!ALLOWED_STATUSES.includes(normalized)) {
        throw new Error(`Invalid alert status: ${status}`);
      }
      list = list.filter(a => String(a.status || '').toUpperCase() === normalized);
    }
    return { items: list, total: list.length };
  }

  async acknowledgeAlert(id, userName = 'System Operator') {
    const existing = db.findById ? await db.findById('alerts', id) : null;
    if (existing && existing.status === 'RESOLVED') {
      throw new Error('Cannot acknowledge a resolved alert');
    }
    return db.update('alerts', id, {
      status: 'ACKNOWLEDGED',
      acknowledgedByUserName: userName,
      acknowledgedAt: new Date().toISOString()
    });
  }

  async resolveAlert(id, userName = 'System Operator', notes = 'Resolved through automated check') {
    const existing = db.findById ? await db.findById('alerts', id) : null;
    if (existing && existing.status === 'RESOLVED') {
      throw new Error('Alert is already resolved');
    }
    return db.update('alerts', id, {
      status: 'RESOLVED',
      resolvedByUserName: userName,
      resolvedAt: new Date().toISOString(),
      resolutionNotes: notes
    });
  }

  async createAlert(data = {}) {
    if (!data || typeof data.message !== 'string' || !data.message.trim()) {
      throw new Error('Alert message is required');
    }
    const severity = data.severity ? String(data.severity).trim().toUpperCase() : 'MEDIUM';
    if (!ALLOWED_SEVERITIES.includes(severity)) {
      throw new Error(`Invalid alert severity: ${data.severity}`);
    }
    return db.insert('alerts', {
      ruleId: data.ruleId || 'rule-auto',
      ruleName: data.ruleName,
      targetType: data.targetType || 'NODE',
      targetId: data.targetId,
      targetName: data.targetName,
      severity,
      status: 'OPEN',
      metricType: data.metricType,
      currentValue: Number.isFinite(Number(data.currentValue)) ? Number(data.currentValue) : null,
      thresholdValue: Number.isFinite(Number(data.thresholdValue)) ? Number(data.thresholdValue) : null,
      message: data.message.trim()
    });
  }
}

module.exports = new AlertsService();
