/* Application shell, routing, and integration. */
(function (global) {
  'use strict';

  const App = {
    root: null,
    content: null
  };

  const ROUTE_TITLES = {
    '#/dashboard': ['Dashboard', 'Overview of customers, leads, and activity'],
    '#/customers': ['Customers', 'Manage customer records'],
    '#/leads': ['Leads', 'Sales pipeline and conversions'],
    '#/activities': ['Activities', 'Interaction and follow-up log'],
    '#/reports': ['Reports', 'Generate and export reports'],
    '#/users': ['User Management', 'Simulated users and roles'],
    '#/settings': ['Settings', 'Preferences and data management']
  };

  function initials(name) {
    return String(name || 'U').split(' ').map(function (part) { return part[0]; }).join('').slice(0, 2).toUpperCase();
  }

  function icon(name) {
    const icons = {
      dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect></svg>',
      customers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
      leads: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>',
      activities: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
      reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 20V10"></path><path d="M12 20V4"></path><path d="M6 20v-6"></path></svg>',
      users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"></path><path d="M3 22a9 9 0 0 1 18 0"></path></svg>',
      settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>'
    };
    return icons[name] || '';
  }

  function renderLogin() {
    const mode = App.authMode || 'login';
    const isLogin = mode === 'login';
    App.root.innerHTML =
      '<div class="login-shell"><div class="card auth-card">' +
        '<div class="auth-brand"><div class="brand-mark">CF</div><h2>ClientFlow CRM</h2><p style="color:var(--text-muted);margin:0;">Customer Management System</p></div>' +
        (isLogin ? loginForm() : registerForm()) +
        '<div class="auth-switch">' + (isLogin ? 'Need an account? <button class="btn btn-ghost btn-sm" data-auth-mode="register">Register</button>' : 'Already have an account? <button class="btn btn-ghost btn-sm" data-auth-mode="login">Login</button>') + '</div>' +
        '<div style="margin-top:18px;padding:12px;border:1px solid var(--border);border-radius:12px;background:var(--surface-alt);font-size:0.85rem;">' +
          '<strong>Demo credentials</strong><br>Admin: admin@clientflow.com / Admin@123<br>Manager: manager@clientflow.com / Manager@123<br>Agent: agent@clientflow.com / Agent@123' +
        '</div>' +
      '</div></div>';
    bindAuthEvents();
  }

  function loginForm() {
    return '<form id="login-form"><div class="form-group"><label for="login-email">Email</label><input id="login-email" type="email" required value="admin@clientflow.com"></div><div class="form-group"><label for="login-password">Password</label><input id="login-password" type="password" required value="Admin@123"></div><button class="btn btn-primary" style="width:100%;margin-top:10px;" type="submit">Sign In</button></form>';
  }

  function registerForm() {
    return '<form id="register-form"><div class="form-group"><label for="register-name">Full Name</label><input id="register-name" type="text" required></div><div class="form-group"><label for="register-email">Email</label><input id="register-email" type="email" required></div><div class="form-group"><label for="register-password">Password</label><input id="register-password" type="password" required minlength="6"></div><div class="form-group"><label for="register-role">Role</label><select id="register-role"><option value="Agent">Agent</option><option value="Manager">Manager</option><option value="Admin">Admin</option></select></div><button class="btn btn-primary" style="width:100%;margin-top:10px;" type="submit">Create Account</button></form>';
  }

  function bindAuthEvents() {
    const loginFormEl = document.getElementById('login-form');
    if (loginFormEl) {
      loginFormEl.addEventListener('submit', function (e) {
        e.preventDefault();
        const user = Auth.login(document.getElementById('login-email').value.trim(), document.getElementById('login-password').value);
        if (!user) { Utils.toast('Invalid email or password.', 'error'); return; }
        Utils.toast('Welcome, ' + user.name + '.', 'success');
        App.navigate('#/dashboard');
      });
    }
    const registerFormEl = document.getElementById('register-form');
    if (registerFormEl) {
      registerFormEl.addEventListener('submit', function (e) {
        e.preventDefault();
        const result = Auth.register({
          name: document.getElementById('register-name').value.trim(),
          email: document.getElementById('register-email').value.trim(),
          password: document.getElementById('register-password').value,
          role: document.getElementById('register-role').value
        });
        if (result.error) { Utils.toast(result.error, 'error'); return; }
        Utils.toast('Account created.', 'success');
        App.navigate('#/dashboard');
      });
    }
    App.root.querySelectorAll('[data-auth-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () { App.authMode = btn.dataset.authMode; renderLogin(); });
    });
  }

  function renderShell() {
    const user = Auth.getCurrentUser();
    App.root.innerHTML =
      '<div class="app-shell">' +
        '<aside class="sidebar" id="sidebar">' +
          '<div class="brand"><div class="brand-mark">CF</div><div><h1>ClientFlow CRM</h1><p>Customer Management</p></div></div>' +
          '<div class="nav-section">Main</div>' +
          '<ul class="nav-list">' +
            navItem('dashboard', 'Dashboard', '#/dashboard') +
            navItem('customers', 'Customers', '#/customers') +
            navItem('leads', 'Leads', '#/leads') +
            navItem('activities', 'Activities', '#/activities') +
            navItem('reports', 'Reports', '#/reports') +
          '</ul>' +
          '<div class="nav-section">Administration</div>' +
          '<ul class="nav-list">' +
            (Auth.canManageUsers() ? navItem('users', 'User Management', '#/users') : '') +
            navItem('settings', 'Settings', '#/settings') +
          '</ul>' +
          '<div class="user-card">' +
            '<div class="avatar">' + initials(user.name) + '</div>' +
            '<div class="name">' + Utils.escapeHtml(user.name) + '</div>' +
            '<div class="role">' + Utils.escapeHtml(user.role) + ' • ' + Utils.escapeHtml(user.email) + '</div>' +
            '<button class="btn btn-secondary btn-sm" id="logout-btn">Logout</button>' +
          '</div>' +
        '</aside>' +
        '<div class="main-area">' +
          '<header class="topbar">' +
            '<div class="topbar-left">' +
              '<button class="icon-btn menu-btn" id="menu-btn" aria-label="Toggle navigation">☰</button>' +
              '<div><h2 class="page-title" id="page-title">Dashboard</h2><p class="page-subtitle" id="page-subtitle"></p></div>' +
            '</div>' +
            '<div class="topbar-right">' +
              '<div class="search-box"><span>🔎</span><input id="global-search" type="search" placeholder="Search customers..." aria-label="Global search"></div>' +
              '<button class="icon-btn" id="notifications-btn" aria-label="Notifications">🔔</button>' +
              '<label class="toggle" title="Dark mode"><input type="checkbox" id="theme-toggle-top"><span></span></label>' +
              '<button class="icon-btn" id="profile-btn" aria-label="Profile">👤</button>' +
            '</div>' +
          '</header>' +
          '<main class="content" id="content"></main>' +
        '</div>' +
      '</div>';
    App.content = document.getElementById('content');
    bindShellEvents();
    handleRoute();
  }

  function navItem(key, label, route) {
    return '<li><a class="nav-link" data-route="' + route + '" href="' + route + '"><span>' + icon(key) + '</span><span>' + Utils.escapeHtml(label) + '</span></a></li>';
  }

  function bindShellEvents() {
    const menuBtn = document.getElementById('menu-btn');
    if (menuBtn) menuBtn.addEventListener('click', function () {
      document.getElementById('sidebar').classList.toggle('open');
    });
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', function () {
      Auth.logout();
      Utils.toast('Logged out.', 'info');
      App.navigate('#/login');
    });
    const notificationsBtn = document.getElementById('notifications-btn');
    if (notificationsBtn) notificationsBtn.addEventListener('click', function () {
      Utils.toast('No new notifications. Activity feed is up to date.', 'info');
    });
    const themeToggle = document.getElementById('theme-toggle-top');
    if (themeToggle) {
      themeToggle.checked = Data.settings.get().theme === 'dark';
      themeToggle.addEventListener('change', function () {
        const theme = themeToggle.checked ? 'dark' : 'light';
        document.body.classList.toggle('dark', theme === 'dark');
        Data.settings.update({ theme: theme });
      });
    }
    const profileBtn = document.getElementById('profile-btn');
    if (profileBtn) profileBtn.addEventListener('click', function () { App.navigate('#/settings'); });

    const globalSearch = document.getElementById('global-search');
    if (globalSearch) {
      globalSearch.addEventListener('input', Utils.debounce(function () {
        if (location.hash !== '#/customers') App.navigate('#/customers');
        Customers.state.search = globalSearch.value;
        Customers.state.page = 1;
        const searchInput = document.getElementById('customer-search');
        if (searchInput) {
          searchInput.value = globalSearch.value;
          searchInput.focus();
        }
        if (document.getElementById('customer-table-body')) Customers.renderTable ? Customers.renderTable() : null;
      }, 250));
    }

    document.addEventListener('click', function (event) {
      const link = event.target.closest('[data-route]');
      if (link) {
        event.preventDefault();
        const route = link.dataset.route;
        const action = link.dataset.action;
        if (route) App.navigate(route);
        if (action === 'new-customer') setTimeout(function () { Customers.openCustomerModal(null); }, 80);
        if (action === 'new-lead') setTimeout(function () { Leads.openLeadModal(null); }, 80);
        if (action === 'new-interaction') setTimeout(function () { Interactions.openInteractionModal(''); }, 80);
        if (link.dataset.newInteractionCustomer) { const cid = link.dataset.newInteractionCustomer; setTimeout(function () { Interactions.openInteractionModal(cid); }, 80); }
        if (link.dataset.newLeadCustomer) { const cid = link.dataset.newLeadCustomer; setTimeout(function () { Leads.openLeadModal(null); }, 80); }
        const sidebar = document.getElementById('sidebar');
        if (sidebar) sidebar.classList.remove('open');
      }
      const close = event.target.closest('[data-close-modal]');
      if (close) Utils.closeModal(close.dataset.closeModal);
    }, true);
  }

  function updateNavActive() {
    const hash = location.hash || '#/dashboard';
    document.querySelectorAll('.nav-link').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === hash || link.dataset.route === hash);
    });
  }

  function handleRoute() {
    const hash = location.hash || '#/dashboard';
    if (!Auth.isAuthenticated()) {
      if (hash !== '#/login' && hash !== '#/register') {
        location.hash = '#/login';
        return;
      }
      App.authMode = hash === '#/register' ? 'register' : 'login';
      renderLogin();
      return;
    }
    if (hash === '#/login' || hash === '#/register') {
      location.hash = '#/dashboard';
      return;
    }
    if (!document.querySelector('.app-shell')) renderShell();
    const base = hash.split('/')[1] ? '#/' + hash.split('/')[1] : '#/dashboard';
    const normalized = hash.startsWith('#/customers/') ? '#/customers' : base;
    const titleInfo = ROUTE_TITLES[normalized] || ROUTE_TITLES['#/dashboard'];
    const titleEl = document.getElementById('page-title');
    const subtitleEl = document.getElementById('page-subtitle');
    if (titleEl) titleEl.textContent = titleInfo[0];
    if (subtitleEl) subtitleEl.textContent = titleInfo[1];
    updateNavActive();
    renderPage(hash);
  }

  function renderPage(hash) {
    const content = App.content;
    if (!content) return;
    if (hash === '#/dashboard') Dashboard.render(content);
    else if (hash === '#/customers') Customers.render(content);
    else if (hash.startsWith('#/customers/')) Customers.renderDetail(content, hash.split('/')[2]);
    else if (hash === '#/leads') Leads.render(content);
    else if (hash === '#/activities') Interactions.render(content);
    else if (hash === '#/reports') Reports.render(content);
    else if (hash === '#/users') renderUsers(content);
    else if (hash === '#/settings') Settings.render(content);
    else Dashboard.render(content);
  }

  function renderUsers(container) {
    if (!Auth.canManageUsers()) {
      container.innerHTML = '<div class="empty-state"><div class="empty-icon">🔒</div><h3>Access restricted</h3><p>User management is available to administrators.</p></div>';
      return;
    }
    container.innerHTML =
      '<div class="card"><div class="card-header"><div><h2 class="card-title">Users</h2><p class="card-subtitle">Simulated role-based accounts.</p></div><button class="btn btn-primary" id="add-user-btn">Add User</button></div>' +
      '<div id="user-list"></div></div>' +
      '<div id="user-modal" class="modal" role="dialog" aria-modal="true"><div class="modal-card"><div class="modal-header"><h3>Add User</h3><button class="btn btn-ghost btn-sm" data-close-modal="user-modal">✕</button></div>' +
        '<div class="form-grid">' +
          '<div class="form-group"><label for="user-name">Name</label><input id="user-name" type="text"></div>' +
          '<div class="form-group"><label for="user-email">Email</label><input id="user-email" type="email"></div>' +
          '<div class="form-group"><label for="user-password">Password</label><input id="user-password" type="password"></div>' +
          '<div class="form-group"><label for="user-role">Role</label><select id="user-role"><option>Admin</option><option>Manager</option><option selected>Agent</option></select></div>' +
        '</div><div class="modal-actions"><button class="btn btn-secondary" data-close-modal="user-modal">Cancel</button><button class="btn btn-primary" id="save-user-btn">Save User</button></div></div></div>';

    renderUserList();
    document.getElementById('add-user-btn').addEventListener('click', function () { Utils.openModal('user-modal'); });
    document.getElementById('save-user-btn').addEventListener('click', function () {
      const name = document.getElementById('user-name').value.trim();
      const email = document.getElementById('user-email').value.trim();
      const password = document.getElementById('user-password').value;
      const role = document.getElementById('user-role').value;
      if (!name || !Utils.isValidEmail(email) || password.length < 4) { Utils.toast('Please enter valid user details.', 'error'); return; }
      if (Data.users.byEmail(email)) { Utils.toast('Email already exists.', 'error'); return; }
      Data.users.create({ name: name, email: email, password: password, role: role });
      Utils.toast('User created.', 'success');
      Utils.closeModal('user-modal');
      renderUserList();
    });
  }

  function renderUserList() {
    const el = document.getElementById('user-list');
    if (!el) return;
    const current = Auth.getCurrentUser();
    el.innerHTML = Data.users.all().map(function (u) {
      return '<div class="user-row"><div style="display:flex;align-items:center;gap:12px;"><div class="avatar">' + initials(u.name) + '</div><div><strong>' + Utils.escapeHtml(u.name) + '</strong><div style="color:var(--text-muted);font-size:0.85rem;">' + Utils.escapeHtml(u.email) + ' • ' + Utils.escapeHtml(u.role) + '</div></div></div>' +
        (u.id !== current.id ? '<button class="btn btn-sm btn-danger" data-delete-user="' + Utils.escapeHtml(u.id) + '">Delete</button>' : '<span class="badge badge-lead">Current</span>') + '</div>';
    }).join('');
    el.querySelectorAll('[data-delete-user]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Utils.confirm('Delete user?', 'This simulated account will be removed.', 'Delete').then(function (ok) {
          if (!ok) return;
          Data.users.remove(btn.dataset.deleteUser);
          Utils.toast('User deleted.', 'success');
          renderUserList();
        });
      });
    });
  }

  App.navigate = function (route) {
    if (location.hash !== route) location.hash = route;
    else handleRoute();
  };

  App.renderShellUser = function () {
    const user = Auth.getCurrentUser();
    const card = document.querySelector('.user-card');
    if (card && user) {
      card.querySelector('.avatar').textContent = initials(user.name);
      card.querySelector('.name').textContent = user.name;
      card.querySelector('.role').textContent = user.role + ' • ' + user.email;
    }
  };

  App.init = function () {
    Data.init();
    Settings.applyStoredTheme();
    App.root = document.getElementById('app');
    window.addEventListener('hashchange', handleRoute);
    if (!location.hash) location.hash = '#/dashboard';
    handleRoute();
  };

  global.App = App;
  document.addEventListener('DOMContentLoaded', function () { App.init(); });
})(window);