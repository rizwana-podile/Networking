const crypto = require('crypto');
const db = require('../../database/database-adapter');
const passwordService = require('./password.service');

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

class PasswordResetService {
  constructor() {
    this.resetTokens = new Map();
  }

  _pruneExpired(now = Date.now()) {
    for (const [key, item] of this.resetTokens.entries()) {
      if (!item || now > item.expiresAt) {
        this.resetTokens.delete(key);
      }
    }
  }

  async requestReset(email) {
    this._pruneExpired();
    if (typeof email !== 'string' || !email.trim()) {
      return { message: 'If the email exists, a reset link was generated.' };
    }
    const normalized = email.trim().toLowerCase();
    const users = await db.query('users');
    const user = (Array.isArray(users) ? users : []).find(
      (u) => u && typeof u.email === 'string' && u.email.trim().toLowerCase() === normalized
    );
    if (!user) return { message: 'If the email exists, a reset link was generated.' };

    const token = crypto.randomBytes(32).toString('hex');
    const digest = hashToken(token);
    this.resetTokens.set(digest, { userId: user.id, expiresAt: Date.now() + 3600000 });
    return { message: 'Reset token generated successfully', resetToken: token };
  }

  async confirmReset(token, newPassword) {
    this._pruneExpired();
    if (typeof token !== 'string' || !token.trim()) {
      throw new Error('Invalid or expired reset token');
    }
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      throw new Error('Password must be at least 8 characters long');
    }
    const digest = hashToken(token.trim());
    const item = this.resetTokens.get(digest);
    if (!item || Date.now() > item.expiresAt) {
      this.resetTokens.delete(digest);
      throw new Error('Invalid or expired reset token');
    }
    const hash = passwordService.hash(newPassword);
    await db.update('users', item.userId, {
      password_hash: hash,
      failedLoginAttempts: 0,
      lockoutUntil: null
    });
    this.resetTokens.delete(digest);
    return { message: 'Password reset successful. You may now log in.' };
  }
}

module.exports = new PasswordResetService();
