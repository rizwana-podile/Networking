const crypto = require('crypto');

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;

class SessionService {
  constructor() {
    this.sessions = new Map();
  }

  createSession(userId, ip = '127.0.0.1', userAgent = 'unknown', ttlMs = DEFAULT_TTL_MS) {
    if (typeof userId !== 'string' || !userId.trim()) {
      throw new Error('userId must be a non-empty string');
    }
    const safeTtl = Number.isFinite(ttlMs) && ttlMs > 0 ? Math.min(ttlMs, 30 * 24 * 60 * 60 * 1000) : DEFAULT_TTL_MS;
    const now = Date.now();
    const id = crypto.randomUUID();
    const session = {
      id,
      userId: userId.trim(),
      ip: typeof ip === 'string' ? ip.slice(0, 64) : '127.0.0.1',
      userAgent: typeof userAgent === 'string' ? userAgent.slice(0, 256) : 'unknown',
      createdAt: new Date(now).toISOString(),
      lastActiveAt: new Date(now).toISOString(),
      expiresAt: new Date(now + safeTtl).toISOString()
    };
    this.sessions.set(id, session);
    return { ...session };
  }

  _isExpired(session, now = Date.now()) {
    return !session || new Date(session.expiresAt).getTime() <= now;
  }

  pruneExpired(now = Date.now()) {
    let removed = 0;
    for (const [id, session] of this.sessions.entries()) {
      if (this._isExpired(session, now)) {
        this.sessions.delete(id);
        removed += 1;
      }
    }
    return removed;
  }

  getUserSessions(userId) {
    this.pruneExpired();
    return Array.from(this.sessions.values())
      .filter((s) => s.userId === userId)
      .map((s) => ({ ...s }));
  }

  revokeSession(sessionId, userId = undefined) {
    const existing = this.sessions.get(sessionId);
    if (!existing) return false;
    if (userId !== undefined && existing.userId !== userId) return false;
    return this.sessions.delete(sessionId);
  }

  revokeAllUserSessions(userId) {
    let revoked = 0;
    for (const [id, session] of this.sessions.entries()) {
      if (session.userId === userId) {
        this.sessions.delete(id);
        revoked += 1;
      }
    }
    return revoked;
  }
}

module.exports = new SessionService();
