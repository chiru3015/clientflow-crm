/* Settings and preferences module. */
(function (global) {
  'use strict';

  const Settings = {};

  function applyTheme(theme) {
    document.body.classList.toggle('dark', theme === 'dark');
    Data.settings.update({ theme: theme });
    const toggle = document.getElementById('theme-toggle');
    if (toggle) toggle.checked = theme === 'dark';
  }

  Settings.render = function (container) {
    const user = Auth.getCurrentUser();
    const settings = Data.settings.get();
    container.innerHTML =
      '<div class="grid grid-2">' +
        '<div class="card"><div class="card-header"><h3 class="card-title">Profile Settings</h3></div>' +
          '<div class="form-grid">' +
            '<div class="form-group"><label for="settings-name">Display Name</label><input id="settings-name" type="text" value="' + Utils.escapeHtml(user ? user.name : '') + '"></div>' +
            '<div class="form-group"><label for="settings-email">Email</label><input id="settings-email" type="email" value="' + Utils.escapeHtml(user ? user.email : '') + '"></div>' +
            '<div class="form-group"><label for="settings-role">Role</label><input id="settings-role" type="text" value="' + Utils.escapeHtml(user ? user.role : '') + '" disabled></div>' +
          '</div><div class="modal-actions"><button class="btn btn-primary" id="save-profile-btn">Save Profile</button></div></div>' +

        '<div class="card"><div class="card-header"><h3 class="card-title">Appearance</h3></div>' +
          '<div class="setting-row"><div><strong>Dark Mode</strong><div style="color:var(--text-muted);font-size:0.85rem;">Use a darker interface.</div></div><label class="toggle"><input type="checkbox" id="theme-toggle" ' + (settings.theme === 'dark' ? 'checked' : '') + '><span></span></label></div>' +
          '<div class="setting-row"><div><strong>Compact Tables</strong><div style="color:var(--text-muted);font-size:0.85rem;">Reduce table spacing.</div></div><label class="toggle"><input type="checkbox" id="compact-toggle" ' + (settings.compactTables ? 'checked' : '') + '><span></span></label></div>' +
          '<div class="setting-row"><div><strong>Email Notifications</strong><div style="color:var(--text-muted);font-size:0.85rem;">Simulated notification preference.</div></div><label class="toggle"><input type="checkbox" id="notifications-toggle" ' + (settings.emailNotifications ? 'checked' : '') + '><span></span></label></div>' +
        '</div>' +
      '</div>' +

      '<div class="card" style="margin-top:18px;"><div class="card-header"><h3 class="card-title">Default Dashboard Preference</h3></div>' +
        '<div class="form-group"><label for="dashboard-pref">Dashboard View</label><select id="dashboard-pref">' +
          '<option value="overview">Overview</option><option value="compact">Compact</option>' +
        '</select></div><div class="modal-actions"><button class="btn btn-secondary" id="save-pref-btn">Save Preference</button></div></div>' +

      '<div class="card" style="margin-top:18px;"><div class="card-header"><h3 class="card-title">Data Management</h3></div>' +
        '<p style="color:var(--text-muted);">Reset all demo data to the original seeded records. This cannot be undone.</p>' +
        '<button class="btn btn-danger" id="reset-data-btn">Reset Demo Data</button></div>' +

      '<div class="card" style="margin-top:18px;"><div class="card-header"><h3 class="card-title">Application Information</h3></div>' +
        '<div class="detail-item"><span class="label">Product</span><span class="value">ClientFlow CRM</span></div>' +
        '<div class="detail-item"><span class="label">Task ID</span><span class="value">WD-CRM-001</span></div>' +
        '<div class="detail-item"><span class="label">Student Code</span><span class="value">DAS-CRM-001</span></div>' +
        '<div class="detail-item"><span class="label">Storage</span><span class="value">Browser LocalStorage (frontend-only simulation)</span></div>' +
      '</div>';

    document.getElementById('dashboard-pref').value = settings.dashboardPreference || 'overview';
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) themeToggle.addEventListener('change', function () { applyTheme(themeToggle.checked ? 'dark' : 'light'); });
    const compactToggle = document.getElementById('compact-toggle');
    if (compactToggle) compactToggle.addEventListener('change', function () { Data.settings.update({ compactTables: compactToggle.checked }); Utils.toast('Preference saved.', 'success'); });
    const notificationsToggle = document.getElementById('notifications-toggle');
    if (notificationsToggle) notificationsToggle.addEventListener('change', function () { Data.settings.update({ emailNotifications: notificationsToggle.checked }); Utils.toast('Preference saved.', 'success'); });
    const saveProfile = document.getElementById('save-profile-btn');
    if (saveProfile) saveProfile.addEventListener('click', function () {
      if (!user) return;
      const name = document.getElementById('settings-name').value.trim();
      const email = document.getElementById('settings-email').value.trim();
      if (!name) { Utils.toast('Name is required.', 'error'); return; }
      if (!Utils.isValidEmail(email)) { Utils.toast('Enter a valid email.', 'error'); return; }
      Data.users.update(user.id, { name: name, email: email });
      Data.settings.update({ displayName: name });
      Utils.toast('Profile updated.', 'success');
      App.renderShellUser();
    });
    const savePref = document.getElementById('save-pref-btn');
    if (savePref) savePref.addEventListener('click', function () {
      Data.settings.update({ dashboardPreference: document.getElementById('dashboard-pref').value });
      Utils.toast('Preference saved.', 'success');
    });
    const resetBtn = document.getElementById('reset-data-btn');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      Utils.confirm('Reset demo data?', 'All customers, leads, interactions, and users will be restored to seed data. Settings and session remain.', 'Reset').then(function (ok) {
        if (!ok) return;
        const currentSession = Storage.getSession();
        Data.resetDemo();
        if (currentSession) Storage.setSession(currentSession);
        Utils.toast('Demo data reset.', 'success');
        App.navigate('#/dashboard');
      });
    });
  };

  Settings.applyStoredTheme = function () {
    const settings = Data.settings.get();
    document.body.classList.toggle('dark', settings.theme === 'dark');
  };

  global.Settings = Settings;
})(window);