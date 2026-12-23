const db = require('../../database/database-adapter');
const passwordService = require('./password.service');
const jwtService = require('./jwt.service');

class LoginService {
  async login(email, password, ip = '127.0.0.1') {
    if (typeof email !== 'string' || typeof password !== 'string') {
      throw new Error('Invalid credentials');
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      throw new Error('Invalid credentials');
    }

    const users = await db.query('users');
    const user = (Array.isArray(users) ? users : []).find(
      (u) => u && typeof u.email === 'string' && u.email.trim().toLowerCase() === normalizedEmail
    );
    if (!user) throw new Error('Invalid credentials');

    if (user.isActive === false) {
      throw new Error('Account is disabled. Contact your administrator.');
    }

    if (user.lockoutUntil && new Date(user.lockoutUntil).getTime() > Date.now()) {
      throw new Error('Account locked due to consecutive failed attempts. Try again later.');
    }

    const valid = passwordService.compare(password, user.password_hash);
    if (!valid) {
      const attempts = (user.failedLoginAttempts || 0) + 1;
      const updates = { failedLoginAttempts: attempts };
      if (attempts >= 5) {
        updates.lockoutUntil = new Date(Date.now() + 15 * 60000).toISOString();
      }
      await db.update('users', user.id, updates);
      throw new Error('Invalid credentials');
    }

    await db.update('users', user.id, {
      failedLoginAttempts: 0,
      lockoutUntil: null,
      lastLoginAt: new Date().toISOString(),
      lastLoginIp: typeof ip === 'string' ? ip.slice(0, 64) : '127.0.0.1'
    });
    const accessToken = jwtService.sign({ sub: user.id, email: user.email, role: user.role });
    const refreshToken = jwtService.sign({ sub: user.id }, true);
    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      tokens: { accessToken, refreshToken, expiresIn: 3600 }
    };
  }
}

module.exports = new LoginService();
