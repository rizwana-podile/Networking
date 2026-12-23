class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  join(roomName, socketId) {
    if (typeof roomName !== 'string' || !roomName.trim() || typeof socketId !== 'string' || !socketId.trim()) {
      return false;
    }
    const room = roomName.trim();
    const id = socketId.trim();
    if (!this.rooms.has(room)) this.rooms.set(room, new Set());
    this.rooms.get(room).add(id);
    return true;
  }

  leave(roomName, socketId) {
    if (typeof roomName !== 'string' || typeof socketId !== 'string') return false;
    const room = roomName.trim();
    const members = this.rooms.get(room);
    if (!members) return false;
    const removed = members.delete(socketId.trim());
    if (members.size === 0) {
      this.rooms.delete(room);
    }
    return removed;
  }

  leaveAll(socketId) {
    if (typeof socketId !== 'string' || !socketId.trim()) return 0;
    const id = socketId.trim();
    let count = 0;
    for (const [room, members] of this.rooms.entries()) {
      if (members.delete(id)) {
        count += 1;
        if (members.size === 0) {
          this.rooms.delete(room);
        }
      }
    }
    return count;
  }

  getMembers(roomName) {
    if (typeof roomName !== 'string') return [];
    return Array.from(this.rooms.get(roomName.trim()) || []);
  }

  getRoomCount() {
    return this.rooms.size;
  }
}

module.exports = new RoomManager();
