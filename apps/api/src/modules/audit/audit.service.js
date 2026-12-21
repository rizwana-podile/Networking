const db = require('../../database/database-adapter');

class AuditService {
  async log(action, resource, details = {}, req = null) {
    const user = req ? req.user : null;
    const entry = {
      action,
      resource,
      userId: user ? user.id : 'SYSTEM',
      userName: user ? user.name : 'System Automator',
      userRole: user ? user.role : 'SYSTEM',
      ipAddress: req ? req.ip || '127.0.0.1' : '127.0.0.1',
      details,
      status: 'SUCCESS',
      timestamp: new Date().toISOString()
    };
    return db.insert('audit_logs', entry);
  }

  async getLogs(limit = 50) {
    const logs = await db.query('audit_logs');
    if (!Array.isArray(logs) || logs.length === 0) return [];
    const parsed = Number(limit);
    const safeLimit = Number.isInteger(parsed) && parsed >= 1 ? Math.min(parsed, 500) : 50;
    return logs.slice(-safeLimit).reverse();
  }
}

module.exports = new AuditService();
