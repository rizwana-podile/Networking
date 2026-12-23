const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const roomManager = require('../../apps/api/src/websocket/room.manager');

describe('RoomManager cleanup and guards', () => {
  it('deletes empty room Sets on leave and cleans up disconnected sockets via leaveAll', () => {
    const startCount = roomManager.getRoomCount();
    assert.equal(roomManager.join('', 's1'), false);
    assert.equal(roomManager.join('alerts-test', 'sock-1'), true);
    assert.equal(roomManager.join('fleet-test', 'sock-1'), true);
    assert.equal(roomManager.join('fleet-test', 'sock-2'), true);
    assert.equal(roomManager.getRoomCount(), startCount + 2);

    assert.equal(roomManager.leaveAll('sock-1'), 2);
    assert.deepEqual(roomManager.getMembers('alerts-test'), []);
    assert.deepEqual(roomManager.getMembers('fleet-test'), ['sock-2']);
    assert.equal(roomManager.getRoomCount(), startCount + 1);

    assert.equal(roomManager.leave('fleet-test', 'sock-2'), true);
    assert.equal(roomManager.getRoomCount(), startCount);
  });
});
