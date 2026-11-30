/* Customer management module. */
(function (global) {
  'use strict';

  const Customers = {
    state: {
      search: '',
      status: 'All',
      company: 'All',
      sortKey: 'createdAt',
      sortDir: 'desc',
      page: 1,
      pageSize: 8,
      editingId: null,
      dirty: false
    }
  };

  function filteredCustomers() {
    const data = Data.get().customers;
    const s = Customers.state.search.toLowerCase().trim();
    return data.filter(function (c) {
      const matchesSearch = !s || [c.name, c.email, c.phone, c.company, c.city].join(' ').toLowerCase().includes(s);
      const matchesStatus = Customers.state.status === 'All' || c.status === Customers.state.status;
      const matchesCompany = Customers.state.company === 'All' || c.company === Customers.state.company;
      return matchesSearch && matchesStatus && matchesCompany;
    });
  }

  function sortedCustomers(items) {
    return Utils.sortBy(items, Customers.state.sortKey, Customers.state.sortDir);
  }

  function pagedCustomers(items) {
    const start = (Customers.state.page - 1) * Customers.state.pageSize;
    return items.slice(start, start + Customers.state.pageSize);
  }

  function statusBadge(status) {
    return '<span class="badge badge-' + Utils.slugify(status) + '">' + Utils.escapeHtml(status) + '</span>';
  }

  function renderTable() {
    const tbody = document.getElementById('customer-table-body');
    const pagination = document.getElementById('customer-pagination');
    const empty = document.getElementById('customer-empty');
    if (!tbody) return;
    const allFiltered = sortedCustomers(filteredCustomers());
    const totalPages = Math.max(1, Math.ceil(allFiltered.length / Customers.state.pageSize));
    if (Customers.state.page > totalPages) Customers.state.page = totalPages;
    const pageItems = pagedCustomers(allFiltered);
    tbody.innerHTML = pageItems.map(function (c) {
      return '<tr>' +
        '<td>' + Utils.escapeHtml(c.id) + '</td>' +
        '<td><button class="btn btn-ghost btn-sm" data-view-customer="' + Utils.escapeHtml(c.id) + '">' + Utils.escapeHtml(c.name) + '</button></td>' +
        '<td>' + Utils.escapeHtml(c.email) + '</td>' +
        '<td>' + Utils.escapeHtml(c.phone) + '</td>' +
        '<td>' + Utils.escapeHtml(c.company || '-') + '</td>' +
        '<td>' + statusBadge(c.status) + '</td>' +
        '<td>' + Utils.formatDate(c.createdAt) + '</td>' +
        '<td><div class="actions">' +
          '<button class="btn btn-sm btn-secondary" data-edit-customer="' + Utils.escapeHtml(c.id) + '">Edit</button>' +
          '<button class="btn btn-sm btn-danger" data-delete-customer="' + Utils.escapeHtml(c.id) + '">Delete</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');
    empty.style.display = allFiltered.length ? 'none' : 'block';
    pagination.innerHTML = totalPages > 1 ? Array.from({ length: totalPages }, function (_, i) {
      return '<button class="btn btn-sm ' + (i + 1 === Customers.state.page ? 'btn-primary' : 'btn-secondary') + '" data-customer-page="' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('') : '';
  }

  function renderFilters(container) {
    const companies = ['All'].concat(Array.from(new Set(Data.get().customers.map(function (c) { return c.company; }).filter(Boolean))).sort());
    const statusSelect = container.querySelector('#customer-status-filter');
    const companySelect = container.querySelector('#customer-company-filter');
    if (statusSelect) {
      statusSelect.innerHTML = ['All'].concat(Data.constants.customerStatuses).map(function (s) { return '<option value="' + Utils.escapeHtml(s) + '">' + Utils.escapeHtml(s) + '</option>'; }).join('');
      statusSelect.value = Customers.state.status;
    }
    if (companySelect) {
      companySelect.innerHTML = companies.map(function (c) { return '<option value="' + Utils.escapeHtml(c) + '">' + Utils.escapeHtml(c) + '</option>'; }).join('');
      companySelect.value = Customers.state.company;
    }
  }

  function formValues() {
    return {
      name: document.getElementById('customer-name').value.trim(),
      email: document.getElementById('customer-email').value.trim(),
      phone: document.getElementById('customer-phone').value.trim(),
      company: document.getElementById('customer-company').value.trim(),
      jobTitle: document.getElementById('customer-jobTitle').value.trim(),
      status: document.getElementById('customer-status').value,
      address: document.getElementById('customer-address').value.trim(),
      city: document.getElementById('customer-city').value.trim(),
      state: document.getElementById('customer-state').value.trim(),
      country: document.getElementById('customer-country').value.trim(),
      source: document.getElementById('customer-source').value,
      notes: document.getElementById('customer-notes').value.trim()
    };
  }

  function validateForm(values, editingId) {
    const errors = {};
    if (!values.name) errors.name = 'Name is required.';
    if (!values.email) errors.email = 'Email is required.';
    else if (!Utils.isValidEmail(values.email)) errors.email = 'Enter a valid email address.';
    else if (Data.customers.emailExists(values.email, editingId)) errors.email = 'This email is already used by another customer.';
    if (values.phone && !Utils.isValidPhone(values.phone)) errors.phone = 'Enter a valid phone number.';
    return errors;
  }

  function showErrors(errors) {
    ['name', 'email', 'phone', 'company', 'jobTitle', 'status', 'address', 'city', 'state', 'country', 'source', 'notes'].forEach(function (field) {
      const el = document.getElementById('error-' + field);
      if (el) el.textContent = errors[field] || '';
    });
  }

  function openCustomerModal(customer) {
    Customers.state.editingId = customer ? customer.id : null;
    Customers.state.dirty = false;
    const title = document.getElementById('customer-modal-title');
    if (title) title.textContent = customer ? 'Edit Customer' : 'Add Customer';
    const fields = ['name', 'email', 'phone', 'company', 'jobTitle', 'status', 'address', 'city', 'state', 'country', 'source', 'notes'];
    const values = customer || { status: 'Active', source: 'Website', country: 'United States' };
    fields.forEach(function (field) {
      const input = document.getElementById('customer-' + field);
      if (input) input.value = values[field] != null ? values[field] : '';
    });
    showErrors({});
    Utils.openModal('customer-modal');
    const first = document.getElementById('customer-name');
    if (first) first.focus();
  }

  function closeCustomerModal() {
    if (Customers.state.dirty) {
      Utils.confirm('Discard changes?', 'You have unsaved changes. Close this form?', 'Discard').then(function (ok) {
        if (ok) { Customers.state.dirty = false; Utils.closeModal('customer-modal'); }
      });
      return;
    }
    Utils.closeModal('customer-modal');
  }

  function saveCustomer() {
    const values = formValues();
    const errors = validateForm(values, Customers.state.editingId);
    showErrors(errors);
    if (Object.keys(errors).length) {
      Utils.toast('Please fix the highlighted fields.', 'error');
      return;
    }
    if (Customers.state.editingId) {
      Data.customers.update(Customers.state.editingId, values);
      Utils.toast('Customer updated successfully.', 'success');
    } else {
      Data.customers.create(values);
      Utils.toast('Customer added successfully.', 'success');
    }
    Customers.state.dirty = false;
    Utils.closeModal('customer-modal');
    renderTable();
    if (typeof Dashboard !== 'undefined' && document.querySelector('.page.active') && document.querySelector('.page.active').id === 'dashboard-page') Dashboard.render(document.getElementById('dashboard-page'));
  }

  Customers.render = function (container) {
    const statuses = Data.constants.customerStatuses;
    const sources = Data.constants.sources;
    container.innerHTML =
      '<div class="card"><div class="card-header"><div><h2 class="card-title">Customers</h2><p class="card-subtitle">Manage customer records, contacts, and account details.</p></div><button class="btn btn-primary" id="add-customer-btn">Add Customer</button></div>' +
      '<div class="filter-bar">' +
        '<div class="search-box"><span>🔎</span><input id="customer-search" type="search" placeholder="Search customers..." aria-label="Search customers"></div>' +
        '<select id="customer-status-filter" aria-label="Filter by status"></select>' +
        '<select id="customer-company-filter" aria-label="Filter by company"></select>' +
        '<button class="btn btn-secondary btn-sm" id="reset-customer-filters">Reset</button>' +
      '</div>' +
      '<div class="table-wrap"><table><thead><tr>' +
        '<th data-sort="id">ID</th><th data-sort="name">Name</th><th data-sort="email">Email</th><th>Phone</th><th data-sort="company">Company</th><th data-sort="status">Status</th><th data-sort="createdAt">Created</th><th>Actions</th>' +
      '</tr></thead><tbody id="customer-table-body"></tbody></table></div>' +
      '<div id="customer-empty" class="empty-state" style="display:none;"><div class="empty-icon">👥</div><h3>No customers found</h3><p>Try adjusting your search or filters.</p></div>' +
      '<div id="customer-pagination" class="table-actions" style="margin-top:14px;"></div></div>' +

      '<div id="customer-modal" class="modal" role="dialog" aria-modal="true" aria-labelledby="customer-modal-title">' +
        '<div class="modal-card"><div class="modal-header"><h3 id="customer-modal-title">Add Customer</h3><button class="btn btn-ghost btn-sm" id="close-customer-modal-btn" aria-label="Close">✕</button></div>' +
        '<div class="form-grid">' +
          formField('name', 'Full Name', 'text', true) +
          formField('email', 'Email Address', 'email', true) +
          formField('phone', 'Phone Number', 'tel', false) +
          formField('company', 'Company', 'text', false) +
          formField('jobTitle', 'Job Title', 'text', false) +
          selectField('status', 'Customer Status', statuses) +
          formField('address', 'Address', 'text', false, true) +
          formField('city', 'City', 'text', false) +
          formField('state', 'State', 'text', false) +
          formField('country', 'Country', 'text', false) +
          selectField('source', 'Source', sources) +
          textareaField('notes', 'Notes') +
        '</div><div class="modal-actions"><button class="btn btn-secondary" data-close-modal="customer-modal">Cancel</button><button class="btn btn-primary" id="save-customer-btn">Save Customer</button></div></div></div>';

    renderFilters(container);
    renderTable();
    bindEvents(container);
  };

  function formField(name, label, type, required, full) {
    return '<div class="form-group ' + (full ? 'full' : '') + '"><label for="customer-' + name + '">' + Utils.escapeHtml(label) + (required ? ' *' : '') + '</label><input id="customer-' + name + '" type="' + type + '" ' + (required ? 'required' : '') + '><div class="field-error" id="error-' + name + '"></div></div>';
  }
  function selectField(name, label, options) {
    return '<div class="form-group"><label for="customer-' + name + '">' + Utils.escapeHtml(label) + '</label><select id="customer-' + name + '">' + options.map(function (o) { return '<option value="' + Utils.escapeHtml(o) + '">' + Utils.escapeHtml(o) + '</option>'; }).join('') + '</select><div class="field-error" id="error-' + name + '"></div></div>';
  }
  function textareaField(name, label) {
    return '<div class="form-group full"><label for="customer-' + name + '">' + Utils.escapeHtml(label) + '</label><textarea id="customer-' + name + '"></textarea><div class="field-error" id="error-' + name + '"></div></div>';
  }

  function bindEvents(container) {
    const search = container.querySelector('#customer-search');
    if (search) {
      search.addEventListener('input', Utils.debounce(function () {
        Customers.state.search = search.value;
        Customers.state.page = 1;
        renderTable();
      }, 200));
      search.value = Customers.state.search;
    }
    const statusFilter = container.querySelector('#customer-status-filter');
    if (statusFilter) statusFilter.addEventListener('change', function () {
      Customers.state.status = statusFilter.value;
      Customers.state.page = 1;
      renderTable();
    });
    const companyFilter = container.querySelector('#customer-company-filter');
    if (companyFilter) companyFilter.addEventListener('change', function () {
      Customers.state.company = companyFilter.value;
      Customers.state.page = 1;
      renderTable();
    });
    const reset = container.querySelector('#reset-customer-filters');
    if (reset) reset.addEventListener('click', function () {
      Customers.state.search = '';
      Customers.state.status = 'All';
      Customers.state.company = 'All';
      Customers.state.page = 1;
      if (search) search.value = '';
      renderFilters(container);
      renderTable();
    });
    const addBtn = container.querySelector('#add-customer-btn');
    if (addBtn) addBtn.addEventListener('click', function () { openCustomerModal(null); });
    const saveBtn = container.querySelector('#save-customer-btn');
    if (saveBtn) saveBtn.addEventListener('click', saveCustomer);
    const closeBtn = container.querySelector('#close-customer-modal-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeCustomerModal);

    container.addEventListener('click', function (event) {
      const target = event.target.closest('[data-view-customer], [data-edit-customer], [data-delete-customer], [data-customer-page], [data-close-modal], [data-sort]');
      if (!target) return;
      if (target.dataset.viewCustomer) App.navigate('#/customers/' + target.dataset.viewCustomer);
      if (target.dataset.editCustomer) openCustomerModal(Data.customers.byId(target.dataset.editCustomer));
      if (target.dataset.deleteCustomer) {
        const id = target.dataset.deleteCustomer;
        Utils.confirm('Delete customer?', 'This will remove the customer and related interactions. This action cannot be undone.', 'Delete').then(function (ok) {
          if (!ok) return;
          Data.customers.remove(id);
          Utils.toast('Customer deleted.', 'success');
          renderTable();
        });
      }
      if (target.dataset.customerPage) {
        Customers.state.page = Number(target.dataset.customerPage);
        renderTable();
      }
      if (target.dataset.closeModal) Utils.closeModal(target.dataset.closeModal);
      if (target.dataset.sort) {
        const key = target.dataset.sort;
        if (Customers.state.sortKey === key) Customers.state.sortDir = Customers.state.sortDir === 'asc' ? 'desc' : 'asc';
        else { Customers.state.sortKey = key; Customers.state.sortDir = 'asc'; }
        renderTable();
      }
    });

    const modal = container.querySelector('#customer-modal');
    if (modal) {
      modal.querySelectorAll('input, select, textarea').forEach(function (input) {
        input.addEventListener('input', function () { Customers.state.dirty = true; });
      });
    }
  }

  Customers.renderDetail = function (container, customerId) {
    const customer = Data.customers.byId(customerId);
    if (!customer) {
      container.innerHTML = '<div class="empty-state"><div class="empty-icon">❌</div><h3>Customer not found</h3><button class="btn btn-primary" data-route="#/customers">Back to customers</button></div>';
      return;
    }
    const interactions = Data.interactions.forCustomer(customerId);
    const leads = Data.leads.all().filter(function (l) { return l.convertedCustomerId === customerId; });
    const lastInteraction = interactions.length ? interactions[0] : null;
    container.innerHTML =
      '<div class="card"><div class="card-header"><div><button class="btn btn-ghost btn-sm" data-route="#/customers">← Back to customers</button><h2 class="card-title" style="margin-top:8px;">' + Utils.escapeHtml(customer.name) + '</h2><p class="card-subtitle">' + Utils.escapeHtml(customer.jobTitle || '') + (customer.company ? ' at ' + Utils.escapeHtml(customer.company) : '') + '</p></div><div class="table-actions"><button class="btn btn-secondary btn-sm" data-edit-customer="' + Utils.escapeHtml(customer.id) + '">Edit</button><button class="btn btn-danger btn-sm" data-delete-customer="' + Utils.escapeHtml(customer.id) + '">Delete</button><button class="btn btn-primary btn-sm" data-route="#/activities" data-new-interaction-customer="' + Utils.escapeHtml(customer.id) + '">Add Interaction</button><button class="btn btn-secondary btn-sm" data-route="#/leads" data-new-lead-customer="' + Utils.escapeHtml(customer.id) + '">Create Lead</button></div></div>' +
      '<div class="detail-grid">' +
        '<div class="card">' +
          '<div class="detail-item"><span class="label">Customer ID</span><span class="value">' + Utils.escapeHtml(customer.id) + '</span></div>' +
          '<div class="detail-item"><span class="label">Email</span><span class="value">' + Utils.escapeHtml(customer.email) + '</span></div>' +
          '<div class="detail-item"><span class="label">Phone</span><span class="value">' + Utils.escapeHtml(customer.phone || '-') + '</span></div>' +
          '<div class="detail-item"><span class="label">Company</span><span class="value">' + Utils.escapeHtml(customer.company || '-') + '</span></div>' +
          '<div class="detail-item"><span class="label">Status</span><span class="value">' + statusBadge(customer.status) + '</span></div>' +
          '<div class="detail-item"><span class="label">Address</span><span class="value">' + Utils.escapeHtml([customer.address, customer.city, customer.state, customer.country].filter(Boolean).join(', ') || '-') + '</span></div>' +
          '<div class="detail-item"><span class="label">Source</span><span class="value">' + Utils.escapeHtml(customer.source || '-') + '</span></div>' +
          '<div class="detail-item"><span class="label">Created</span><span class="value">' + Utils.formatDateTime(customer.createdAt) + '</span></div>' +
          '<div class="detail-item"><span class="label">Last Interaction</span><span class="value">' + (lastInteraction ? Utils.formatDateTime(lastInteraction.date) : 'None') + '</span></div>' +
          '<div class="detail-item"><span class="label">Notes</span><span class="value">' + Utils.escapeHtml(customer.notes || '-') + '</span></div>' +
        '</div>' +
        '<div>' +
          '<div class="card"><div class="card-header"><h3 class="card-title">Interaction History</h3></div>' + (interactions.length ? '<div class="timeline">' + interactions.map(function (i) {
            return '<div class="timeline-item"><div class="timeline-dot">' + Utils.escapeHtml((i.type || 'N')[0]) + '</div><div class="timeline-content"><strong>' + Utils.escapeHtml(i.subject) + '</strong><div class="timeline-meta">' + Utils.escapeHtml(i.type) + ' • ' + Utils.escapeHtml((Data.users.byId(i.user) || {}).name || i.user) + ' • ' + Utils.formatDateTime(i.date) + '</div><p style="margin:6px 0 0;">' + Utils.escapeHtml(i.description) + '</p>' + (i.outcome ? '<div class="timeline-meta">Outcome: ' + Utils.escapeHtml(i.outcome) + '</div>' : '') + '</div></div>';
          }).join('') + '</div>' : '<div class="empty-state"><div class="empty-icon">💬</div><h3>No interactions yet</h3></div>') + '</div>' +
          (leads.length ? '<div class="card" style="margin-top:18px;"><div class="card-header"><h3 class="card-title">Associated Leads</h3></div><div class="table-wrap"><table><thead><tr><th>Name</th><th>Status</th><th>Value</th></tr></thead><tbody>' + leads.map(function (l) {
            return '<tr><td>' + Utils.escapeHtml(l.name) + '</td><td><span class="badge badge-' + Utils.slugify(l.status) + '">' + Utils.escapeHtml(l.status) + '</span></td><td>$' + Number(l.estimatedValue || 0).toLocaleString() + '</td></tr>';
          }).join('') + '</tbody></table></div></div>' : '') +
        '</div>' +
      '</div>';

    container.addEventListener('click', function (event) {
      const target = event.target.closest('[data-edit-customer], [data-delete-customer]');
      if (target && target.dataset.editCustomer) openCustomerModal(Data.customers.byId(target.dataset.editCustomer));
      if (target && target.dataset.deleteCustomer) {
        const id = target.dataset.deleteCustomer;
        Utils.confirm('Delete customer?', 'This will remove the customer and related interactions.', 'Delete').then(function (ok) {
          if (!ok) return;
          Data.customers.remove(id);
          Utils.toast('Customer deleted.', 'success');
          App.navigate('#/customers');
        });
      }
    });
  };

  Customers.renderTable = renderTable;
  Customers.openCustomerModal = openCustomerModal;
  global.Customers = Customers;
})(window);