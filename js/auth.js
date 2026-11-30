/* Simulated frontend authentication and role helpers. */
(function (global) {
  'use strict';

  const Auth = {};

  const ROLE_PERMISSIONS = {
    Admin: { users: true, settings: true, reports: true, customers: true, leads: true, activities: true },
    Manager: { users: false, settings: true, reports: true, customers: true, leads: true, activities: true },
    Agent: { users: false, settings: true, reports: true, customers: true, leads: true, activities: true }
  };

  Auth.getCurrentUser = function () {
    const session = Storage.getSession();
    if (!session || !session.userId) return null;
    return Data.users.byId(session.userId) || null;
  };

  Auth.isAuthenticated = function () {
    return Boolean(Auth.getCurrentUser());
  };

  Auth.login = function (email, password) {
    const user = Data.users.byEmail(email);
    if (!user || user.password !== password) return null;
    Storage.setSession({ userId: user.id, loginAt: Utils.nowISO() });
    return user;
  };

  Auth.register = function (payload) {
    if (Data.users.byEmail(payload.email)) return { error: 'An account with this email already exists.' };
    const user = Data.users.create({
      name: payload.name,
      email: payload.email,
      password: payload.password,
      role: payload.role || 'Agent',
      createdAt: Utils.nowISO()
    });
    Storage.setSession({ userId: user.id, loginAt: Utils.nowISO() });
    return { user: user };
  };

  Auth.logout = function () {
    Storage.clearSession();
  };

  Auth.hasPermission = function (permission) {
    const user = Auth.getCurrentUser();
    if (!user) return false;
    const permissions = ROLE_PERMISSIONS[user.role] || ROLE_PERMISSIONS.Agent;
    return Boolean(permissions[permission]);
  };

  Auth.canManageUsers = function () { return Auth.hasPermission('users'); };

  Auth.roleLabel = function (role) { return role || 'Agent'; };

  global.Auth = Auth;
  global.ROLE_PERMISSIONS = ROLE_PERMISSIONS;
})(window);