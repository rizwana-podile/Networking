const crypto = require('crypto');

const MAX_COMMENT_LENGTH = 2000;

class IncidentsService {
  constructor() {
    this.comments = new Map();
  }

  async addComment(incidentId, userName, comment) {
    if (!incidentId || typeof incidentId !== 'string' || !incidentId.trim()) {
      throw new Error('incidentId is required');
    }
    if (typeof comment !== 'string' || !comment.trim()) {
      throw new Error('Comment text is required');
    }
    const cleanId = incidentId.trim();
    const cleanComment = comment.trim().slice(0, MAX_COMMENT_LENGTH);
    const cleanUser = typeof userName === 'string' && userName.trim() ? userName.trim() : 'System Operator';

    if (!this.comments.has(cleanId)) this.comments.set(cleanId, []);
    const entry = {
      id: crypto.randomUUID(),
      incidentId: cleanId,
      userName: cleanUser,
      comment: cleanComment,
      createdAt: new Date().toISOString()
    };
    this.comments.get(cleanId).push(entry);
    return { ...entry };
  }

  getComments(incidentId) {
    const list = this.comments.get(typeof incidentId === 'string' ? incidentId.trim() : '') || [];
    return list.map(entry => ({ ...entry }));
  }
}

module.exports = new IncidentsService();
