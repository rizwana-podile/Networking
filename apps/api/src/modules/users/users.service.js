const db = require('../../database/database-adapter');

class UsersService {
  async listUsers(query = {}) {
    const safeQuery = query && typeof query === 'object' ? query : {};
    const raw = await db.query('users');
    let users = Array.isArray(raw) ? raw : [];
    if (typeof safeQuery.role === 'string' && safeQuery.role.trim()) {
      const role = safeQuery.role.trim();
      users = users.filter((u) => u && u.role === role);
    }
    if (typeof safeQuery.search === 'string' && safeQuery.search.trim()) {
      const s = safeQuery.search.trim().toLowerCase();
      users = users.filter(
        (u) => u && (
          (typeof u.name === 'string' && u.name.toLowerCase().includes(s)) ||
          (typeof u.email === 'string' && u.email.toLowerCase().includes(s))
        )
      );
    }
    return {
      items: users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, isActive: u.isActive })),
      total: users.length
    };
  }

  async getUserById(id) {
    if (typeof id !== 'string' || !id.trim()) throw new Error('User not found');
    const user = await db.findById('users', id.trim());
    if (!user) throw new Error('User not found');
    const { password_hash, ...safe } = user;
    return safe;
  }

  async updateUser(id, data) {
    if (typeof id !== 'string' || !id.trim()) throw new Error('User id is required');
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('Update payload must be an object');
    }
    const allowed = {};
    if (data.name !== undefined) {
      if (typeof data.name !== 'string' || data.name.trim().length < 2) {
        throw new Error('name must be at least 2 characters long');
      }
      allowed.name = data.name.trim().slice(0, 120);
    }
    if (data.isActive !== undefined) {
      if (typeof data.isActive !== 'boolean') {
        throw new Error('isActive must be a boolean');
      }
      allowed.isActive = data.isActive;
    }
    if (Object.keys(allowed).length === 0) {
      throw new Error('No valid updatable fields provided');
    }
    const updated = await db.update('users', id.trim(), allowed);
    if (!updated) throw new Error('User not found');
    const { password_hash, ...safe } = updated;
    return safe;
  }

  async deleteUser(id) {
    if (typeof id !== 'string' || !id.trim()) throw new Error('User id is required');
    return db.delete('users', id.trim());
  }
}

module.exports = new UsersService();
