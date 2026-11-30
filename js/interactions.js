/* Interaction and activity log module. */
(function (global) {
  'use strict';

  const Interactions = {
    state: {
      search: '',
      type: 'All',
      page: 1,
      pageSize: 10,
      customerId: '',
      dirty: false
    }
  };

  function filteredInteractions() {
    const s = Interactions.state.search.toLowerCase().trim();
    return Data.interactions.all().filter(function (i) {
      const customer = Data.customers.byId(i.customerId);
      const haystack = [i.subject, i.description, i.type, i.outcome, customer ? customer.name : ''].join(' ').toLowerCase();
      const matchesSearch = !s || haystack.includes(s);
      const matchesType = Interactions.state.type === 'All' || i.type === Interactions.state.type;
      const matchesCustomer = !Interactions.state.customerId || i.customerId === Interactions.state.customerId;
      return matchesSearch && matchesType && matchesCustomer;
    }).sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
  }

  function renderTable() {
    const tbody = document.getElementById('interaction-table-body');
    const empty = document.getElementById('interaction-empty');
    const pagination = document.getElementById('interaction-pagination');
    if (!tbody) return;
    const allFiltered = filteredInteractions();
    const totalPages = Math.max(1, Math.ceil(allFiltered.length / Interactions.state.pageSize));
    if (Interactions.state.page > totalPages) Interactions.state.page = totalPages;
    const items = allFiltered.slice((Interactions.state.page - 1) * Interactions.state.pageSize, Interactions.state.page * Interactions.state.pageSize);
    tbody.innerHTML = items.map(function (i) {
      const customer = Data.customers.byId(i.customerId);
      return '<tr>' +
        '<td>' + Utils.escapeHtml(i.id) + '</td>' +
        '<td>' + Utils.escapeHtml(customer ? customer.name : 'Unknown') + '</td>' +
        '<td><span class="badge badge-' + Utils.slugify(i.type) + '">' + Utils.escapeHtml(i.type) + '</span></td>' +
        '<td>' + Utils.escapeHtml(i.subject) + '</td>' +
        '<td>' + Utils.formatDateTime(i.date) + '</td>' +
        '<td>' + Utils.escapeHtml((Data.users.byId(i.user) || {}).name || i.user) + '</td>' +
        '<td>' + Utils.escapeHtml(i.outcome || '-') + '</td>' +
        '<td><button class="btn btn-sm btn-danger" data-delete-interaction="' + Utils.escapeHtml(i.id) + '">Delete</button></td>' +
      '</tr>';
    }).join('');
    if (empty) empty.style.display = allFiltered.length ? 'none' : 'block';
    if (pagination) pagination.innerHTML = totalPages > 1 ? Array.from({ length: totalPages }, function (_, idx) {
      return '<button class="btn btn-sm ' + (idx + 1 === Interactions.state.page ? 'btn-primary' : 'btn-secondary') + '" data-interaction-page="' + (idx + 1) + '">' + (idx + 1) + '</button>';
    }).join('') : '';
  }

  function openInteractionModal(prefillCustomerId) {
    const customerSelect = document.getElementById('interaction-customer');
    if (customerSelect) {
      const customers = Data.customers.all();
      customerSelect.innerHTML = customers.map(function (c) { return '<option value="' + Utils.escapeHtml(c.id) + '">' + Utils.escapeHtml(c.name) + ' (' + Utils.escapeHtml(c.company || '-') + ')</option>'; }).join('');
      if (prefillCustomerId) customerSelect.value = prefillCustomerId;
    }
    const userSelect = document.getElementById('interaction-user');
    if (userSelect) {
      userSelect.innerHTML = Data.users.all().map(function (u) { return '<option value="' + Utils.escapeHtml(u.id) + '">' + Utils.escapeHtml(u.name) + ' (' + Utils.escapeHtml(u.role) + ')</option>'; }).join('');
      const current = Auth.getCurrentUser();
      if (current) userSelect.value = current.id;
    }
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    document.getElementById('interaction-date').value = local;
    document.getElementById('interaction-id').value = '';
    document.getElementById('interaction-subject').value = '';
    document.getElementById('interaction-description').value = '';
    document.getElementById('interaction-outcome').value = '';
    document.getElementById('interaction-nextFollowUp').value = '';
    Utils.openModal('interaction-modal');
  }

  function saveInteraction() {
    const payload = {
      customerId: document.getElementById('interaction-customer').value,
      type: document.getElementById('interaction-type').value,
      subject: document.getElementById('interaction-subject').value.trim(),
      description: document.getElementById('interaction-description').value.trim(),
      date: new Date(document.getElementById('interaction-date').value).toISOString(),
      user: document.getElementById('interaction-user').value,
      outcome: document.getElementById('interaction-outcome').value.trim(),
      nextFollowUp: document.getElementById('interaction-nextFollowUp').value
    };
    if (!payload.subject) { Utils.toast('Subject is required.', 'error'); return; }
    if (!payload.customerId) { Utils.toast('Select a customer.', 'error'); return; }
    Data.interactions.create(payload);
    Utils.toast('Interaction logged.', 'success');
    Utils.closeModal('interaction-modal');
    renderTable();
  }

  Interactions.render = function (container) {
    const types = ['All'].concat(Data.constants.interactionTypes);
    container.innerHTML =
      '<div class="card"><div class="card-header"><div><h2 class="card-title">Activities</h2><p class="card-subtitle">Track every customer interaction and follow-up.</p></div><button class="btn btn-primary" id="add-interaction-btn">Log Activity</button></div>' +
      '<div class="filter-bar">' +
        '<div class="search-box"><span>🔎</span><input id="interaction-search" type="search" placeholder="Search activities..." aria-label="Search activities"></div>' +
        '<select id="interaction-type-filter" aria-label="Filter by type"></select>' +
        '<select id="interaction-customer-filter" aria-label="Filter by customer"></select>' +
      '</div>' +
      '<div class="table-wrap"><table><thead><tr><th>ID</th><th>Customer</th><th>Type</th><th>Subject</th><th>Date</th><th>User</th><th>Outcome</th><th>Actions</th></tr></thead><tbody id="interaction-table-body"></tbody></table></div>' +
      '<div id="interaction-empty" class="empty-state" style="display:none;"><div class="empty-icon">💬</div><h3>No activities found</h3></div>' +
      '<div id="interaction-pagination" class="table-actions" style="margin-top:14px;"></div></div>' +

      '<div class="card" style="margin-top:18px;"><div class="card-header"><h3 class="card-title">Activity Timeline</h3></div><div id="activity-timeline" class="timeline"></div></div>' +

      '<div id="interaction-modal" class="modal" role="dialog" aria-modal="true" aria-labelledby="interaction-modal-title">' +
        '<div class="modal-card"><div class="modal-header"><h3 id="interaction-modal-title">Log Activity</h3><button class="btn btn-ghost btn-sm" data-close-modal="interaction-modal">✕</button></div>' +
        '<div class="form-grid">' +
          '<div class="form-group"><label for="interaction-customer">Customer *</label><select id="interaction-customer"></select></div>' +
          '<div class="form-group"><label for="interaction-type">Type</label><select id="interaction-type">' + Data.constants.interactionTypes.map(function (t) { return '<option value="' + Utils.escapeHtml(t) + '">' + Utils.escapeHtml(t) + '</option>'; }).join('') + '</select></div>' +
          '<div class="form-group full"><label for="interaction-subject">Subject *</label><input id="interaction-subject" type="text"></div>' +
          '<div class="form-group full"><label for="interaction-description">Description</label><textarea id="interaction-description"></textarea></div>' +
          '<div class="form-group"><label for="interaction-date">Date & Time</label><input id="interaction-date" type="datetime-local"></div>' +
          '<div class="form-group"><label for="interaction-user">User / Agent</label><select id="interaction-user"></select></div>' +
          '<div class="form-group"><label for="interaction-outcome">Outcome</label><input id="interaction-outcome" type="text"></div>' +
          '<div class="form-group"><label for="interaction-nextFollowUp">Next Follow-up</label><input id="interaction-nextFollowUp" type="date"></div>' +
        '</div><div class="modal-actions"><button class="btn btn-secondary" data-close-modal="interaction-modal">Cancel</button><button class="btn btn-primary" id="save-interaction-btn">Save Activity</button></div></div></div>';

    const typeFilter = container.querySelector('#interaction-type-filter');
    if (typeFilter) {
      typeFilter.innerHTML = types.map(function (t) { return '<option value="' + Utils.escapeHtml(t) + '">' + Utils.escapeHtml(t) + '</option>'; }).join('');
      typeFilter.value = Interactions.state.type;
      typeFilter.addEventListener('change', function () { Interactions.state.type = typeFilter.value; Interactions.state.page = 1; renderTable(); renderTimeline(); });
    }
    const customerFilter = container.querySelector('#interaction-customer-filter');
    if (customerFilter) {
      customerFilter.innerHTML = '<option value="">All customers</option>' + Data.customers.all().map(function (c) { return '<option value="' + Utils.escapeHtml(c.id) + '">' + Utils.escapeHtml(c.name) + '</option>'; }).join('');
      customerFilter.value = Interactions.state.customerId;
      customerFilter.addEventListener('change', function () { Interactions.state.customerId = customerFilter.value; Interactions.state.page = 1; renderTable(); renderTimeline(); });
    }
    const search = container.querySelector('#interaction-search');
    if (search) {
      search.addEventListener('input', Utils.debounce(function () { Interactions.state.search = search.value; Interactions.state.page = 1; renderTable(); renderTimeline(); }, 200));
      search.value = Interactions.state.search;
    }
    const addBtn = container.querySelector('#add-interaction-btn');
    if (addBtn) addBtn.addEventListener('click', function () { openInteractionModal(Interactions.state.customerId || ''); });
    const saveBtn = container.querySelector('#save-interaction-btn');
    if (saveBtn) saveBtn.addEventListener('click', saveInteraction);

    container.addEventListener('click', function (event) {
      const target = event.target.closest('[data-delete-interaction], [data-interaction-page], [data-close-modal]');
      if (!target) return;
      if (target.dataset.deleteInteraction) {
        const id = target.dataset.deleteInteraction;
        Utils.confirm('Delete interaction?', 'This activity will be removed.', 'Delete').then(function (ok) {
          if (!ok) return;
          Data.interactions.remove(id);
          Utils.toast('Interaction deleted.', 'success');
          renderTable();
          renderTimeline();
        });
      }
      if (target.dataset.interactionPage) {
        Interactions.state.page = Number(target.dataset.interactionPage);
        renderTable();
      }
      if (target.dataset.closeModal) Utils.closeModal(target.dataset.closeModal);
    });

    renderTable();
    renderTimeline();
  };

  function renderTimeline() {
    const el = document.getElementById('activity-timeline');
    if (!el) return;
    const items = filteredInteractions().slice(0, 12);
    if (!items.length) { el.innerHTML = '<div class="empty-state"><div class="empty-icon">📝</div><h3>No activity yet</h3></div>'; return; }
    el.innerHTML = items.map(function (i) {
      const customer = Data.customers.byId(i.customerId);
      return '<div class="timeline-item"><div class="timeline-dot">' + Utils.escapeHtml((i.type || 'N')[0]) + '</div><div class="timeline-content"><strong>' + Utils.escapeHtml(i.subject) + '</strong><div class="timeline-meta">' + Utils.escapeHtml(i.type) + ' • ' + Utils.escapeHtml(customer ? customer.name : 'Unknown') + ' • ' + Utils.formatDateTime(i.date) + '</div><p style="margin:6px 0 0;">' + Utils.escapeHtml(i.description) + '</p>' + (i.nextFollowUp ? '<div class="timeline-meta">Next follow-up: ' + Utils.escapeHtml(i.nextFollowUp) + '</div>' : '') + '</div></div>';
    }).join('');
  }

  Interactions.openInteractionModal = openInteractionModal;
  global.Interactions = Interactions;
})(window);