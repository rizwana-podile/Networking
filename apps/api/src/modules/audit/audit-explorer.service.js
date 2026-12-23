const db = require('../../database/database-adapter');

class AuditExplorerService {
  async search(filter = {}) {
    const safeFilter = filter && typeof filter === 'object' ? filter : {};
    const rawLogs = await db.query('audit_logs');
    let logs = Array.isArray(rawLogs) ? rawLogs.slice() : [];

    if (typeof safeFilter.action === 'string' && safeFilter.action.trim()) {
      const target = safeFilter.action.trim().toLowerCase();
      logs = logs.filter((l) => l && typeof l.action === 'string' && l.action.toLowerCase().includes(target));
    }
    if (typeof safeFilter.user === 'string' && safeFilter.user.trim()) {
      const target = safeFilter.user.trim().toLowerCase();
      logs = logs.filter((l) => l && typeof l.userName === 'string' && l.userName.toLowerCase().includes(target));
    }
    if (typeof safeFilter.resource === 'string' && safeFilter.resource.trim()) {
      const target = safeFilter.resource.trim();
      logs = logs.filter((l) => l && l.resource === target);
    }

    const total = logs.length;
    const rawLimit = Number.parseInt(safeFilter.limit, 10);
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 200) : 50;
    const rawOffset = Number.parseInt(safeFilter.offset, 10);
    const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? rawOffset : 0;

    const ordered = logs.reverse();
    return {
      items: ordered.slice(offset, offset + limit),
      total,
      limit,
      offset
    };
  }
}

module.exports = new AuditExplorerService();
