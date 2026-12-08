const db = require('../../database/database-adapter');
const socketGateway = require('../../websocket/socket.gateway');

const VALID_SEVERITIES = new Set(['INFO', 'WARNING', 'CRITICAL', 'ERROR']);

class NotificationsService {
  async send(userId, title, body, severity = 'INFO', category = 'SYSTEM') {
    if (!userId || typeof title !== 'string' || !title.trim() || typeof body !== 'string' || !body.trim()) {
      throw new Error('userId, title, and body are required for notifications');
    }
    const normSeverity = typeof severity === 'string' && VALID_SEVERITIES.has(severity.trim().toUpperCase())
      ? severity.trim().toUpperCase()
      : 'INFO';
    const normCategory = typeof category === 'string' && category.trim()
      ? category.trim().toUpperCase().slice(0, 40)
      : 'SYSTEM';

    const item = {
      userId: String(userId).trim(),
      title: title.trim().slice(0, 140),
      body: body.trim().slice(0, 1000),
      severity: normSeverity,
      category: normCategory,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    const created = await db.insert('notifications', item);
    socketGateway.broadcast('notification.created', created);
    return created;
  }

  async listUserNotifications(userId) {
    const list = await db.query('notifications');
    return list.filter(n => !userId || n.userId === userId);
  }

  async markAsRead(id) {
    if (!id) throw new Error('Notification id is required');
    return db.update('notifications', id, { isRead: true, readAt: new Date().toISOString() });
  }
}

module.exports = new NotificationsService();
module.exports.VALID_SEVERITIES = VALID_SEVERITIES;
