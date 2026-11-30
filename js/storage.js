/* LocalStorage persistence layer for ClientFlow CRM. */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'clientflow_crm_v1';
  const SESSION_KEY = 'clientflow_session_v1';

  const Storage = {};

  function safeParse(value) {
    try {
      return JSON.parse(value);
    } catch (error) {
      console.error('Storage parse error:', error);
      return null;
    }
  }

  Storage.getDefaultData = function () {
    return {
      version: 1,
      users: [],
      customers: [],
      leads: [],
      interactions: [],
      settings: {
        theme: 'light',
        displayName: '',
        emailNotifications: true,
        dashboardPreference: 'overview',
        compactTables: false
      }
    };
  };

  Storage.read = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = safeParse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      const defaults = Storage.getDefaultData();
      return Object.assign({}, defaults, parsed, {
        settings: Object.assign({}, defaults.settings, parsed.settings || {})
      });
    } catch (error) {
      console.error('Storage read error:', error);
      return null;
    }
  };

  Storage.write = function (data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Storage write error:', error);
      Utils.toast('Unable to save data. Storage may be full or unavailable.', 'error');
      return false;
    }
  };

  Storage.update = function (updater) {
    const current = Storage.read() || Storage.getDefaultData();
    const next = typeof updater === 'function' ? updater(current) : Object.assign({}, current, updater);
    Storage.write(next);
    return next;
  };

  Storage.reset = function () {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SESSION_KEY);
    return Storage.getDefaultData();
  };

  Storage.getSession = function () {
    return safeParse(localStorage.getItem(SESSION_KEY));
  };

  Storage.setSession = function (session) {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  };

  Storage.clearSession = function () {
    localStorage.removeItem(SESSION_KEY);
  };

  Storage.hasData = function () {
    return Boolean(Storage.read());
  };

  global.Storage = Storage;
  global.STORAGE_KEY = STORAGE_KEY;
  global.SESSION_KEY = SESSION_KEY;
})(window);