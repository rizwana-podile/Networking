const test = require('node:test');
const assert = require('node:assert/strict');
const notificationsService = require('../../apps/api/src/modules/notifications/notifications.service');
const db = require('../../apps/api/src/database/database-adapter');
const socketGateway = require('../../apps/api/src/websocket/socket.gateway');

test('send rejects blank userId, title, or body', async () => {
  await assert.rejects(() => notificationsService.send('', 'Title', 'Body'), /required/i);
  await assert.rejects(() => notificationsService.send('u1', '   ', 'Body'), /required/i);
  await assert.rejects(() => notificationsService.send('u1', 'Title', ''), /required/i);
});

test('send normalizes severity allowlist and broadcasts created item', async () => {
  const origInsert = db.insert;
  const origBroadcast = socketGateway.broadcast;
  let broadcasted = null;
  db.insert = async (_col, doc) => ({ id: 'n1', ...doc });
  socketGateway.broadcast = (_evt, payload) => { broadcasted = payload; };

  try {
    const res = await notificationsService.send('u1', '  Node Down  ', '  Latency > 500ms  ', 'bogus', 'alerts');
    assert.equal(res.severity, 'INFO');
    assert.equal(res.category, 'ALERTS');
    assert.equal(res.title, 'Node Down');
    assert.equal(broadcasted.id, 'n1');
  } finally {
    db.insert = origInsert;
    socketGateway.broadcast = origBroadcast;
  }
});
