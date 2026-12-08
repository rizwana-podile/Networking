const ROLE_PERMISSIONS_MAP = Object.freeze({
  SUPER_ADMIN: Object.freeze(['*']),
  ADMIN: Object.freeze(['users.view', 'devices.view', 'devices.create', 'devices.update', 'devices.delete', 'network.view', 'network.manage', 'alerts.view', 'alerts.manage']),
  NETWORK_ADMIN: Object.freeze(['network.view', 'network.manage', 'network.probe', 'topology.view', 'alerts.view', 'alerts.manage']),
  NETWORK_OPERATOR: Object.freeze(['network.view', 'network.probe', 'alerts.view', 'alerts.acknowledge']),
  SECURITY_ANALYST: Object.freeze(['audit.view', 'security.inspect', 'reports.view', 'alerts.view']),
  MANAGER: Object.freeze(['analytics.view', 'reports.view', 'reports.generate']),
  MONITORING_OPERATOR: Object.freeze(['devices.view', 'locations.view', 'network.view', 'alerts.view']),
  DEVICE_OWNER: Object.freeze(['devices.own.view', 'locations.own.view']),
  STANDARD_USER: Object.freeze(['devices.view', 'network.view', 'alerts.view']),
  VIEWER: Object.freeze(['devices.view', 'network.view', 'alerts.view'])
});

function normalizeRole(role) {
  return typeof role === 'string' ? role.trim().toUpperCase() : '';
}

class RbacService {
  isValidRole(role) {
    const normalized = normalizeRole(role);
    return normalized.length > 0 && Object.prototype.hasOwnProperty.call(ROLE_PERMISSIONS_MAP, normalized);
  }

  getRolePermissions(role) {
    const normalized = normalizeRole(role);
    if (!this.isValidRole(normalized)) {
      return [];
    }
    return [...ROLE_PERMISSIONS_MAP[normalized]];
  }

  hasPermission(role, permission) {
    const normalized = normalizeRole(role);
    if (!this.isValidRole(normalized)) return false;
    if (typeof permission !== 'string' || !permission.trim()) return false;

    const cleanPermission = permission.trim();
    if (normalized === 'SUPER_ADMIN') return true;

    const permissions = ROLE_PERMISSIONS_MAP[normalized];
    if (permissions.includes('*') || permissions.includes(cleanPermission)) {
      return true;
    }

    const dotIdx = cleanPermission.indexOf('.');
    if (dotIdx > 0) {
      const namespaceWildcard = `${cleanPermission.slice(0, dotIdx)}.*`;
      if (permissions.includes(namespaceWildcard)) {
        return true;
      }
    }
    return false;
  }

  getAllRoles() {
    return Object.keys(ROLE_PERMISSIONS_MAP);
  }
}

module.exports = new RbacService();
module.exports.RbacService = RbacService;
module.exports.ROLE_PERMISSIONS_MAP = ROLE_PERMISSIONS_MAP;
