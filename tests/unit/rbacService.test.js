const test = require('node:test');
const assert = require('node:assert/strict');
const rbacService = require('../../apps/api/src/modules/rbac/rbac.service');

test('isValidRole and getRolePermissions safely guard prototype properties and non-strings', () => {
  assert.equal(rbacService.isValidRole('constructor'), false);
  assert.equal(rbacService.isValidRole('__proto__'), false);
  assert.equal(rbacService.isValidRole('toString'), false);
  assert.equal(rbacService.isValidRole(null), false);
  assert.equal(rbacService.isValidRole(123), false);

  assert.deepEqual(rbacService.getRolePermissions('toString'), []);
  assert.equal(rbacService.hasPermission('toString', 'devices.view'), false);
  assert.equal(rbacService.hasPermission('constructor', 'devices.view'), false);
});

test('getRolePermissions normalizes case/whitespace and returns defensive copy', () => {
  assert.equal(rbacService.isValidRole('  admin '), true);
  const perms = rbacService.getRolePermissions(' viewer ');
  assert.deepEqual(perms, ['devices.view', 'network.view', 'alerts.view']);
  perms.push('devices.delete');
  assert.deepEqual(rbacService.getRolePermissions('VIEWER'), ['devices.view', 'network.view', 'alerts.view']);
});

test('hasPermission enforces valid permission strings and supports wildcard roles', () => {
  assert.equal(rbacService.hasPermission('SUPER_ADMIN', 'anything.write'), true);
  assert.equal(rbacService.hasPermission('SUPER_ADMIN', ''), false);
  assert.equal(rbacService.hasPermission('SUPER_ADMIN', null), false);
  assert.equal(rbacService.hasPermission('NETWORK_OPERATOR', 'network.probe'), true);
  assert.equal(rbacService.hasPermission('NETWORK_OPERATOR', 'devices.delete'), false);
});
