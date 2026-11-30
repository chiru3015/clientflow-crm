/* Dashboard rendering and analytics. */
(function (global) {
  'use strict';

  const Dashboard = {};
  const charts = {};

  function destroyChart(key) {
    if (charts[key]) {
      charts[key].destroy();
      delete charts[key];
    }
  }

  function kpiCard(label, value, icon, tone) {
    return '<div class="card kpi ' + (tone || '') + '">' +
      '<div><div class="label">' + Utils.escapeHtml(label) + '</div><div class="value">' + Utils.escapeHtml(value) + '</div></div>' +
      '<div class="icon">' + icon + '</div></div>';
  }

  Dashboard.render = function (container) {
    const data = Data.get();
    const customers = data.customers;
    const leads = data.leads;
    const interactions = data.interactions;
    const activeCustomers = customers.filter(function (c) { return c.status === 'Active'; }).length;
    const convertedLeads = leads.filter(function (l) { return l.status === 'Converted'; }).length;
    const pendingFollowUps = interactions.filter(function (i) { return i.nextFollowUp; }).length;
    const recentCustomers = customers.slice(0, 5);
    const recentActivities = interactions.slice(0, 6);

    container.innerHTML =
      '<div class="grid grid-4">' +
        kpiCard('Total Customers', customers.length, '👥', '') +
        kpiCard('Active Customers', activeCustomers, '✅', 'success') +
        kpiCard('Total Leads', leads.length, '🎯', '') +
        kpiCard('Converted Leads', convertedLeads, '🏆', 'success') +
        kpiCard('Pending Follow-ups', pendingFollowUps, '⏰', 'warning') +
        kpiCard('Total Interactions', interactions.length, '💬', '') +
      '</div>' +
      '<div class="grid grid-2" style="margin-top:18px;">' +
        '<div class="card"><div class="card-header"><div><h3 class="card-title">Customer Growth</h3><p class="card-subtitle">Customers created by month</p></div></div><div class="chart-wrap"><canvas id="customer-growth-chart"></canvas></div></div>' +
        '<div class="card"><div class="card-header"><div><h3 class="card-title">Lead Conversion</h3><p class="card-subtitle">Leads by status</p></div></div><div class="chart-wrap"><canvas id="lead-conversion-chart"></canvas></div></div>' +
      '</div>' +
      '<div class="grid grid-2" style="margin-top:18px;">' +
        '<div class="card"><div class="card-header"><div><h3 class="card-title">Customer Status Distribution</h3><p class="card-subtitle">Current customer mix</p></div></div><div class="chart-wrap"><canvas id="status-distribution-chart"></canvas></div></div>' +
        '<div class="card"><div class="card-header"><div><h3 class="card-title">Lead Pipeline Summary</h3><p class="card-subtitle">Estimated value by status</p></div></div><div id="lead-pipeline-summary"></div></div>' +
      '</div>' +
      '<div class="grid grid-2" style="margin-top:18px;">' +
        '<div class="card"><div class="card-header"><div><h3 class="card-title">Recent Customers</h3><p class="card-subtitle">Latest records</p></div><button class="btn btn-sm btn-secondary" data-route="#/customers">View all</button></div><div id="recent-customers"></div></div>' +
        '<div class="card"><div class="card-header"><div><h3 class="card-title">Recent Activity</h3><p class="card-subtitle">Latest interactions</p></div><button class="btn btn-sm btn-secondary" data-route="#/activities">View all</button></div><div id="recent-activities"></div></div>' +
      '</div>' +
      '<div class="card" style="margin-top:18px;"><div class="card-header"><div><h3 class="card-title">Upcoming Follow-ups</h3><p class="card-subtitle">Interactions with next follow-up dates</p></div></div><div id="upcoming-followups"></div></div>' +
      '<div class="card" style="margin-top:18px;"><div class="card-header"><div><h3 class="card-title">Quick Actions</h3></div></div><div class="table-actions">' +
        '<button class="btn btn-primary" data-route="#/customers" data-action="new-customer">Add Customer</button>' +
        '<button class="btn btn-secondary" data-route="#/leads" data-action="new-lead">Add Lead</button>' +
        '<button class="btn btn-secondary" data-route="#/activities" data-action="new-interaction">Log Activity</button>' +
        '<button class="btn btn-secondary" data-route="#/reports">View Reports</button>' +
      '</div></div>';

    renderRecentCustomers(recentCustomers);
    renderRecentActivities(recentActivities);
    renderUpcomingFollowups(interactions);
    renderLeadPipeline(leads);
    renderCharts(customers, leads);
  };

  function renderRecentCustomers(customers) {
    const el = document.getElementById('recent-customers');
    if (!customers.length) { el.innerHTML = '<div class="empty-state"><div class="empty-icon">👤</div><h3>No customers yet</h3></div>'; return; }
    el.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Name</th><th>Company</th><th>Status</th></tr></thead><tbody>' +
      customers.map(function (c) {
        return '<tr><td>' + Utils.escapeHtml(c.name) + '</td><td>' + Utils.escapeHtml(c.company || '-') + '</td><td><span class="badge badge-' + Utils.slugify(c.status) + '">' + Utils.escapeHtml(c.status) + '</span></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function renderRecentActivities(items) {
    const el = document.getElementById('recent-activities');
    if (!items.length) { el.innerHTML = '<div class="empty-state"><div class="empty-icon">📝</div><h3>No activity yet</h3></div>'; return; }
    el.innerHTML = '<div class="timeline">' + items.map(function (i) {
      const customer = Data.customers.byId(i.customerId);
      return '<div class="timeline-item"><div class="timeline-dot">' + Utils.escapeHtml((i.type || 'N')[0]) + '</div><div class="timeline-content"><strong>' + Utils.escapeHtml(i.subject) + '</strong><div class="timeline-meta">' + Utils.escapeHtml(i.type) + ' • ' + Utils.escapeHtml(customer ? customer.name : 'Unknown customer') + ' • ' + Utils.formatDateTime(i.date) + '</div><p style="margin:6px 0 0;">' + Utils.escapeHtml(i.description) + '</p></div></div>';
    }).join('') + '</div>';
  }

  function renderUpcomingFollowups(interactions) {
    const el = document.getElementById('upcoming-followups');
    const items = interactions.filter(function (i) { return i.nextFollowUp; }).slice(0, 8);
    if (!items.length) { el.innerHTML = '<div class="empty-state"><div class="empty-icon">📅</div><h3>No upcoming follow-ups</h3></div>'; return; }
    el.innerHTML = '<div class="table-wrap"><table><thead><tr><th>Customer</th><th>Subject</th><th>Follow-up Date</th></tr></thead><tbody>' +
      items.map(function (i) {
        const customer = Data.customers.byId(i.customerId);
        return '<tr><td>' + Utils.escapeHtml(customer ? customer.name : '-') + '</td><td>' + Utils.escapeHtml(i.subject) + '</td><td>' + Utils.escapeHtml(i.nextFollowUp) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function renderLeadPipeline(leads) {
    const el = document.getElementById('lead-pipeline-summary');
    const statuses = Data.constants.leadStatuses;
    const rows = statuses.map(function (status) {
      const group = leads.filter(function (l) { return l.status === status; });
      const value = group.reduce(function (sum, l) { return sum + (Number(l.estimatedValue) || 0); }, 0);
      return { status: status, count: group.length, value: value };
    });
    const maxValue = Math.max(1, ...rows.map(function (r) { return r.value; }));
    el.innerHTML = rows.map(function (row) {
      return '<div class="stats-row"><div><strong>' + Utils.escapeHtml(row.status) + '</strong><div style="color:var(--text-muted);font-size:0.82rem;">' + row.count + ' leads</div></div><div style="text-align:right;"><strong>$' + row.value.toLocaleString() + '</strong><div class="progress" style="width:120px;margin-top:4px;"><span style="width:' + Math.round(row.value / maxValue * 100) + '%"></span></div></div></div>';
    }).join('');
  }

  function renderCharts(customers, leads) {
    if (typeof Chart === 'undefined') {
      ['customer-growth-chart', 'lead-conversion-chart', 'status-distribution-chart'].forEach(function (id) {
        const canvas = document.getElementById(id);
        if (canvas && canvas.parentNode) canvas.parentNode.innerHTML = '<div class="empty-state"><div class="empty-icon">📊</div><h3>Charts unavailable offline</h3><p>Chart.js could not be loaded.</p></div>';
      });
      return;
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const growth = new Array(12).fill(0);
    customers.forEach(function (c) {
      const date = new Date(c.createdAt);
      if (!Number.isNaN(date.getTime())) growth[date.getMonth()]++;
    });
    destroyChart('growth');
    charts.growth = new Chart(document.getElementById('customer-growth-chart'), {
      type: 'line',
      data: { labels: months, datasets: [{ label: 'New customers', data: growth, borderColor: '#4F46E5', backgroundColor: 'rgba(79,70,229,0.12)', tension: 0.35, fill: true }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });

    const leadStatuses = Data.constants.leadStatuses;
    const leadCounts = leadStatuses.map(function (s) { return leads.filter(function (l) { return l.status === s; }).length; });
    destroyChart('leadConversion');
    charts.leadConversion = new Chart(document.getElementById('lead-conversion-chart'), {
      type: 'bar',
      data: { labels: leadStatuses, datasets: [{ label: 'Leads', data: leadCounts, backgroundColor: ['#4F46E5', '#06B6D4', '#16A34A', '#F59E0B', '#EA580C', '#16A34A', '#DC2626'] }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });

    const statusCounts = Data.constants.customerStatuses.map(function (s) { return customers.filter(function (c) { return c.status === s; }).length; });
    destroyChart('status');
    charts.status = new Chart(document.getElementById('status-distribution-chart'), {
      type: 'doughnut',
      data: { labels: Data.constants.customerStatuses, datasets: [{ data: statusCounts, backgroundColor: ['#16A34A', '#64748B', '#4F46E5', '#F59E0B'] }] },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  global.Dashboard = Dashboard;
})(window);