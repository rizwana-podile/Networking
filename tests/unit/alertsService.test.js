const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const db = require('../../apps/api/src/database/database-adapter');
const alertsService = require('../../apps/api/src/modules/alerts/alerts.service');

describe('AlertsService validation and state guards', () => {
  it('rejects invalid status filter and invalid severity on create', async () => {
    await assert.rejects(() => alertsService.listAlerts('BOGUS'), /Invalid alert status/);
    await assert.rejects(() => alertsService.createAlert({ message: 'x', severity: 'SEVERE' }), /Invalid alert severity/);
    await assert.rejects(() => alertsService.createAlert({ message: '   ' }), /message is required/);
  });

  it('prevents acknowledging or re-resolving resolved alerts', async () => {
    const orig = db.findById;
    db.findById = async () => ({ id: 'a1', status: 'RESOLVED' });
    try {
      await assert.rejects(() => alertsService.acknowledgeAlert('a1'), /resolved/);
      await assert.rejects(() => alertsService.resolveAlert('a1'), /already resolved/);
    } finally {
      db.findById = orig;
    }
  });
});
