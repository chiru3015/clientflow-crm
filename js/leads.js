/* Lead management module. */
(function (global) {
  'use strict';

  const Leads = {
    state: {
      search: '',
      status: 'All',
      priority: 'All',
      source: 'All',
      sortKey: 'createdAt',
      sortDir: 'desc',
      page: 1,
      pageSize: 8,
      editingId: null,
      dirty: false
    }
  };

  function filteredLeads() {
    const s = Leads.state.search.toLowerCase().trim();
    return Data.leads.all().filter(function (l) {
      const matchesSearch = !s || [l.name, l.company, l.email, l.phone, l.assignedAgent].join(' ').toLowerCase().includes(s);
      const matchesStatus = Leads.state.status === 'All' || l.status === Leads.state.status;
      const matchesPriority = Leads.state.priority === 'All' || l.priority === Leads.state.priority;
      const matchesSource = Leads.state.source === 'All' || l.source === Leads.state.source;
      return matchesSearch && matchesStatus && matchesPriority && matchesSource;
    });
  }

  function renderTable() {
    const tbody = document.getElementById('lead-table-body');
    const empty = document.getElementById('lead-empty');
    const pagination = document.getElementById('lead-pagination');
    if (!tbody) return;
    const allFiltered = Utils.sortBy(filteredLeads(), Leads.state.sortKey, Leads.state.sortDir);
    const totalPages = Math.max(1, Math.ceil(allFiltered.length / Leads.state.pageSize));
    if (Leads.state.page > totalPages) Leads.state.page = totalPages;
    const items = allFiltered.slice((Leads.state.page - 1) * Leads.state.pageSize, Leads.state.page * Leads.state.pageSize);
    tbody.innerHTML = items.map(function (l) {
      const agent = Data.users.byId(l.assignedAgent);
      return '<tr>' +
        '<td>' + Utils.escapeHtml(l.id) + '</td>' +
        '<td>' + Utils.escapeHtml(l.name) + '</td>' +
        '<td>' + Utils.escapeHtml(l.company || '-') + '</td>' +
        '<td>' + Utils.escapeHtml(l.email) + '</td>' +
        '<td>$' + Number(l.estimatedValue || 0).toLocaleString() + '</td>' +
        '<td>' + Utils.escapeHtml(agent ? agent.name : '-') + '</td>' +
        '<td><select class="lead-status-select" data-lead-status="' + Utils.escapeHtml(l.id) + '">' + Data.constants.leadStatuses.map(function (s) { return '<option value="' + Utils.escapeHtml(s) + '" ' + (s === l.status ? 'selected' : '') + '>' + Utils.escapeHtml(s) + '</option>'; }).join('') + '</select></td>' +
        '<td><span class="badge badge-' + Utils.slugify(l.priority.toLowerCase()) + '">' + Utils.escapeHtml(l.priority) + '</span></td>' +
        '<td>' + Utils.formatDate(l.expectedClosingDate) + '</td>' +
        '<td><div class="actions">' +
          '<button class="btn btn-sm btn-secondary" data-edit-lead="' + Utils.escapeHtml(l.id) + '">Edit</button>' +
          '<button class="btn btn-sm btn-success" data-convert-lead="' + Utils.escapeHtml(l.id) + '">Convert</button>' +
          '<button class="btn btn-sm btn-danger" data-delete-lead="' + Utils.escapeHtml(l.id) + '">Delete</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');
    if (empty) empty.style.display = allFiltered.length ? 'none' : 'block';
    if (pagination) pagination.innerHTML = totalPages > 1 ? Array.from({ length: totalPages }, function (_, idx) {
      return '<button class="btn btn-sm ' + (idx + 1 === Leads.state.page ? 'btn-primary' : 'btn-secondary') + '" data-lead-page="' + (idx + 1) + '">' + (idx + 1) + '</button>';
    }).join('') : '';
  }

  function formValues() {
    return {
      name: document.getElementById('lead-name').value.trim(),
      company: document.getElementById('lead-company').value.trim(),
      email: document.getElementById('lead-email').value.trim(),
      phone: document.getElementById('lead-phone').value.trim(),
      source: document.getElementById('lead-source').value,
      estimatedValue: Number(document.getElementById('lead-value').value || 0),
      assignedAgent: document.getElementById('lead-agent').value,
      status: document.getElementById('lead-status').value,
      priority: document.getElementById('lead-priority').value,
      expectedClosingDate: document.getElementById('lead-closing').value,
      notes: document.getElementById('lead-notes').value.trim()
    };
  }

  function validateForm(values, editingId) {
    const errors = {};
    if (!values.name) errors.name = 'Name is required.';
    if (!values.email) errors.email = 'Email is required.';
    else if (!Utils.isValidEmail(values.email)) errors.email = 'Enter a valid email.';
    if (values.phone && !Utils.isValidPhone(values.phone)) errors.phone = 'Enter a valid phone.';
    if (values.estimatedValue < 0) errors.value = 'Value cannot be negative.';
    return errors;
  }

  function showErrors(errors) {
    ['name', 'company', 'email', 'phone', 'source', 'value', 'agent', 'status', 'priority', 'closing', 'notes'].forEach(function (field) {
      const el = document.getElementById('error-lead-' + field);
      if (el) el.textContent = errors[field === 'value' ? 'estimatedValue' : field] || '';
    });
  }

  function openLeadModal(lead) {
    Leads.state.editingId = lead ? lead.id : null;
    Leads.state.dirty = false;
    document.getElementById('lead-modal-title').textContent = lead ? 'Edit Lead' : 'Add Lead';
    const fields = {
      name: 'lead-name', company: 'lead-company', email: 'lead-email', phone: 'lead-phone',
      source: 'lead-source', value: 'lead-value', agent: 'lead-agent', status: 'lead-status',
      priority: 'lead-priority', closing: 'lead-closing', notes: 'lead-notes'
    };
    const valueMap = lead || { status: 'New', priority: 'Medium', source: 'Website' };
    document.getElementById('lead-name').value = valueMap.name || '';
    document.getElementById('lead-company').value = valueMap.company || '';
    document.getElementById('lead-email').value = valueMap.email || '';
    document.getElementById('lead-phone').value = valueMap.phone || '';
    document.getElementById('lead-source').value = valueMap.source || 'Website';
    document.getElementById('lead-value').value = valueMap.estimatedValue != null ? valueMap.estimatedValue : '';
    document.getElementById('lead-agent').value = valueMap.assignedAgent || (Auth.getCurrentUser() ? Auth.getCurrentUser().id : '');
    document.getElementById('lead-status').value = valueMap.status || 'New';
    document.getElementById('lead-priority').value = valueMap.priority || 'Medium';
    document.getElementById('lead-closing').value = valueMap.expectedClosingDate || '';
    document.getElementById('lead-notes').value = valueMap.notes || '';
    showErrors({});
    Utils.openModal('lead-modal');
  }

  function closeLeadModal() {
    if (Leads.state.dirty) {
      Utils.confirm('Discard changes?', 'You have unsaved changes. Close this form?', 'Discard').then(function (ok) {
        if (ok) { Leads.state.dirty = false; Utils.closeModal('lead-modal'); }
      });
      return;
    }
    Utils.closeModal('lead-modal');
  }

  function saveLead() {
    const values = formValues();
    const errors = validateForm(values, Leads.state.editingId);
    showErrors(errors);
    if (Object.keys(errors).length) { Utils.toast('Please fix the highlighted fields.', 'error'); return; }
    if (Leads.state.editingId) {
      Data.leads.update(Leads.state.editingId, values);
      Utils.toast('Lead updated.', 'success');
    } else {
      Data.leads.create(values);
      Utils.toast('Lead created.', 'success');
    }
    Leads.state.dirty = false;
    Utils.closeModal('lead-modal');
    renderTable();
  }

  function convertLead(id) {
    const lead = Data.leads.byId(id);
    if (!lead) return;
    Utils.confirm('Convert lead?', 'This will create or associate a customer and mark the lead as Converted.', 'Convert').then(function (ok) {
      if (!ok) return;
      const customer = Data.leads.convertToCustomer(id);
      Utils.toast('Lead converted to customer: ' + customer.name, 'success');
      renderTable();
    });
  }

  Leads.render = function (container) {
    const sources = Data.constants.sources;
    const priorities = Data.constants.priorities;
    container.innerHTML =
      '<div class="card"><div class="card-header"><div><h2 class="card-title">Leads</h2><p class="card-subtitle">Manage sales opportunities and conversion pipeline.</p></div><button class="btn btn-primary" id="add-lead-btn">Add Lead</button></div>' +
      '<div class="filter-bar">' +
        '<div class="search-box"><span>🔎</span><input id="lead-search" type="search" placeholder="Search leads..." aria-label="Search leads"></div>' +
        '<select id="lead-status-filter" aria-label="Filter by status"></select>' +
        '<select id="lead-priority-filter" aria-label="Filter by priority"></select>' +
        '<select id="lead-source-filter" aria-label="Filter by source"></select>' +
      '</div>' +
      '<div class="table-wrap"><table><thead><tr>' +
        '<th>ID</th><th>Name</th><th>Company</th><th>Email</th><th>Value</th><th>Agent</th><th>Status</th><th>Priority</th><th>Closing</th><th>Actions</th>' +
      '</tr></thead><tbody id="lead-table-body"></tbody></table></div>' +
      '<div id="lead-empty" class="empty-state" style="display:none;"><div class="empty-icon">🎯</div><h3>No leads found</h3></div>' +
      '<div id="lead-pagination" class="table-actions" style="margin-top:14px;"></div></div>' +

      '<div class="card" style="margin-top:18px;"><div class="card-header"><h3 class="card-title">Lead Pipeline Board</h3></div><div class="kanban" id="lead-kanban"></div></div>' +

      '<div id="lead-modal" class="modal" role="dialog" aria-modal="true" aria-labelledby="lead-modal-title">' +
        '<div class="modal-card"><div class="modal-header"><h3 id="lead-modal-title">Add Lead</h3><button class="btn btn-ghost btn-sm" id="close-lead-modal-btn">✕</button></div>' +
        '<div class="form-grid">' +
          '<div class="form-group"><label for="lead-name">Lead Name *</label><input id="lead-name" type="text"><div class="field-error" id="error-lead-name"></div></div>' +
          '<div class="form-group"><label for="lead-company">Company</label><input id="lead-company" type="text"><div class="field-error" id="error-lead-company"></div></div>' +
          '<div class="form-group"><label for="lead-email">Email *</label><input id="lead-email" type="email"><div class="field-error" id="error-lead-email"></div></div>' +
          '<div class="form-group"><label for="lead-phone">Phone</label><input id="lead-phone" type="tel"><div class="field-error" id="error-lead-phone"></div></div>' +
          '<div class="form-group"><label for="lead-source">Source</label><select id="lead-source">' + sources.map(function (s) { return '<option value="' + Utils.escapeHtml(s) + '">' + Utils.escapeHtml(s) + '</option>'; }).join('') + '</select></div>' +
          '<div class="form-group"><label for="lead-value">Estimated Value</label><input id="lead-value" type="number" min="0"><div class="field-error" id="error-lead-value"></div></div>' +
          '<div class="form-group"><label for="lead-agent">Assigned Agent</label><select id="lead-agent">' + Data.users.all().map(function (u) { return '<option value="' + Utils.escapeHtml(u.id) + '">' + Utils.escapeHtml(u.name) + '</option>'; }).join('') + '</select></div>' +
          '<div class="form-group"><label for="lead-status">Status</label><select id="lead-status">' + Data.constants.leadStatuses.map(function (s) { return '<option value="' + Utils.escapeHtml(s) + '">' + Utils.escapeHtml(s) + '</option>'; }).join('') + '</select></div>' +
          '<div class="form-group"><label for="lead-priority">Priority</label><select id="lead-priority">' + priorities.map(function (p) { return '<option value="' + Utils.escapeHtml(p) + '">' + Utils.escapeHtml(p) + '</option>'; }).join('') + '</select></div>' +
          '<div class="form-group"><label for="lead-closing">Expected Closing Date</label><input id="lead-closing" type="date"></div>' +
          '<div class="form-group full"><label for="lead-notes">Notes</label><textarea id="lead-notes"></textarea></div>' +
        '</div><div class="modal-actions"><button class="btn btn-secondary" data-close-modal="lead-modal">Cancel</button><button class="btn btn-primary" id="save-lead-btn">Save Lead</button></div></div></div>';

    const statusFilter = container.querySelector('#lead-status-filter');
    if (statusFilter) {
      statusFilter.innerHTML = ['All'].concat(Data.constants.leadStatuses).map(function (s) { return '<option value="' + Utils.escapeHtml(s) + '">' + Utils.escapeHtml(s) + '</option>'; }).join('');
      statusFilter.value = Leads.state.status;
      statusFilter.addEventListener('change', function () { Leads.state.status = statusFilter.value; Leads.state.page = 1; renderTable(); renderKanban(); });
    }
    const priorityFilter = container.querySelector('#lead-priority-filter');
    if (priorityFilter) {
      priorityFilter.innerHTML = ['All'].concat(priorities).map(function (p) { return '<option value="' + Utils.escapeHtml(p) + '">' + Utils.escapeHtml(p) + '</option>'; }).join('');
      priorityFilter.value = Leads.state.priority;
      priorityFilter.addEventListener('change', function () { Leads.state.priority = priorityFilter.value; Leads.state.page = 1; renderTable(); renderKanban(); });
    }
    const sourceFilter = container.querySelector('#lead-source-filter');
    if (sourceFilter) {
      sourceFilter.innerHTML = ['All'].concat(sources).map(function (s) { return '<option value="' + Utils.escapeHtml(s) + '">' + Utils.escapeHtml(s) + '</option>'; }).join('');
      sourceFilter.value = Leads.state.source;
      sourceFilter.addEventListener('change', function () { Leads.state.source = sourceFilter.value; Leads.state.page = 1; renderTable(); renderKanban(); });
    }
    const search = container.querySelector('#lead-search');
    if (search) {
      search.addEventListener('input', Utils.debounce(function () { Leads.state.search = search.value; Leads.state.page = 1; renderTable(); renderKanban(); }, 200));
      search.value = Leads.state.search;
    }
    const addBtn = container.querySelector('#add-lead-btn');
    if (addBtn) addBtn.addEventListener('click', function () { openLeadModal(null); });
    const saveBtn = container.querySelector('#save-lead-btn');
    if (saveBtn) saveBtn.addEventListener('click', saveLead);
    const closeBtn = container.querySelector('#close-lead-modal-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeLeadModal);

    container.addEventListener('change', function (event) {
      if (event.target.matches('.lead-status-select')) {
        const id = event.target.dataset.leadStatus;
        Data.leads.update(id, { status: event.target.value });
        Utils.toast('Lead status updated.', 'success');
        renderKanban();
      }
    });

    container.addEventListener('click', function (event) {
      const target = event.target.closest('[data-edit-lead], [data-delete-lead], [data-convert-lead], [data-lead-page], [data-close-modal]');
      if (!target) return;
      if (target.dataset.editLead) openLeadModal(Data.leads.byId(target.dataset.editLead));
      if (target.dataset.deleteLead) {
        const id = target.dataset.deleteLead;
        Utils.confirm('Delete lead?', 'This lead will be removed.', 'Delete').then(function (ok) {
          if (!ok) return;
          Data.leads.remove(id);
          Utils.toast('Lead deleted.', 'success');
          renderTable();
          renderKanban();
        });
      }
      if (target.dataset.convertLead) convertLead(target.dataset.convertLead);
      if (target.dataset.leadPage) {
        Leads.state.page = Number(target.dataset.leadPage);
        renderTable();
      }
      if (target.dataset.closeModal) Utils.closeModal(target.dataset.closeModal);
    });

    const modal = container.querySelector('#lead-modal');
    if (modal) {
      modal.querySelectorAll('input, select, textarea').forEach(function (input) {
        input.addEventListener('input', function () { Leads.state.dirty = true; });
      });
    }

    renderTable();
    renderKanban();
  };

  function renderKanban() {
    const el = document.getElementById('lead-kanban');
    if (!el) return;
    el.innerHTML = Data.constants.leadStatuses.map(function (status) {
      const leads = filteredLeads().filter(function (l) { return l.status === status; });
      return '<div class="kanban-column"><h4>' + Utils.escapeHtml(status) + ' (' + leads.length + ')</h4>' +
        leads.map(function (l) {
          return '<div class="kanban-card"><strong>' + Utils.escapeHtml(l.name) + '</strong><small>' + Utils.escapeHtml(l.company || '') + '</small><div style="margin-top:6px;font-weight:600;">$' + Number(l.estimatedValue || 0).toLocaleString() + '</div></div>';
        }).join('') + '</div>';
    }).join('');
  }

  Leads.openLeadModal = openLeadModal;
  Leads.convertLead = convertLead;
  global.Leads = Leads;
})(window);