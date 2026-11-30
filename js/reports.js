/* Reports and export module. */
(function (global) {
  'use strict';

  const Reports = {
    current: null,
    state: {
      type: 'customer-summary',
      startDate: '',
      endDate: '',
      customerStatus: 'All',
      leadStatus: 'All'
    }
  };

  function inDateRange(value, start, end) {
    if (!value) return true;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return true;
    if (start && date < new Date(start)) return false;
    if (end) {
      const endDate = new Date(end);
      endDate.setHours(23, 59, 59, 999);
      if (date > endDate) return false;
    }
    return true;
  }

  function buildReport() {
    const state = Reports.state;
    let report = null;
    if (state.type === 'customer-summary') {
      const rows = Data.customers.all().filter(function (c) {
        return state.customerStatus === 'All' || c.status === state.customerStatus;
      }).map(function (c) {
        return {
          'Customer ID': c.id,
          'Name': c.name,
          'Email': c.email,
          'Company': c.company || '-',
          'Status': c.status,
          'Source': c.source || '-',
          'Created': Utils.formatDate(c.createdAt)
        };
      });
      report = { title: 'Customer Summary', columns: ['Customer ID', 'Name', 'Email', 'Company', 'Status', 'Source', 'Created'], rows: rows, summary: 'Total customers: ' + rows.length };
    } else if (state.type === 'customer-status') {
      const counts = Utils.groupCount(Data.customers.all().filter(function (c) { return state.customerStatus === 'All' || c.status === state.customerStatus; }), 'status');
      const rows = Object.keys(counts).map(function (status) {
        return { 'Status': status, 'Customers': counts[status], 'Share': Math.round(counts[status] / Math.max(1, Data.customers.all().length) * 100) + '%' };
      });
      report = { title: 'Customer Status Report', columns: ['Status', 'Customers', 'Share'], rows: rows, summary: 'Status groups: ' + rows.length };
    } else if (state.type === 'new-customers') {
      const rows = Data.customers.all().filter(function (c) {
        return inDateRange(c.createdAt, state.startDate, state.endDate);
      }).map(function (c) {
        return { 'Customer ID': c.id, 'Name': c.name, 'Email': c.email, 'Company': c.company || '-', 'Created': Utils.formatDate(c.createdAt) };
      });
      report = { title: 'New Customer Report', columns: ['Customer ID', 'Name', 'Email', 'Company', 'Created'], rows: rows, summary: 'New customers in range: ' + rows.length };
    } else if (state.type === 'lead-performance') {
      const rows = Data.leads.all().filter(function (l) {
        return (state.leadStatus === 'All' || l.status === state.leadStatus) && inDateRange(l.createdAt, state.startDate, state.endDate);
      }).map(function (l) {
        const agent = Data.users.byId(l.assignedAgent);
        return {
          'Lead ID': l.id,
          'Name': l.name,
          'Company': l.company || '-',
          'Status': l.status,
          'Priority': l.priority,
          'Value': l.estimatedValue || 0,
          'Agent': agent ? agent.name : '-',
          'Expected Closing': Utils.formatDate(l.expectedClosingDate)
        };
      });
      report = { title: 'Lead Performance Report', columns: ['Lead ID', 'Name', 'Company', 'Status', 'Priority', 'Value', 'Agent', 'Expected Closing'], rows: rows, summary: 'Leads in report: ' + rows.length };
    } else if (state.type === 'lead-conversion') {
      const total = Data.leads.all().length;
      const converted = Data.leads.all().filter(function (l) { return l.status === 'Converted'; }).length;
      const rows = Data.constants.leadStatuses.map(function (status) {
        const count = Data.leads.all().filter(function (l) { return l.status === status; }).length;
        return { 'Lead Status': status, 'Count': count, 'Percentage': (total ? Math.round(count / total * 100) : 0) + '%' };
      });
      rows.push({ 'Lead Status': 'Conversion Rate', 'Count': converted, 'Percentage': (total ? Math.round(converted / total * 100) : 0) + '%' });
      report = { title: 'Lead Conversion Report', columns: ['Lead Status', 'Count', 'Percentage'], rows: rows, summary: 'Converted leads: ' + converted + ' of ' + total };
    } else if (state.type === 'activity-report') {
      const rows = Data.interactions.all().filter(function (i) {
        return inDateRange(i.date, state.startDate, state.endDate);
      }).map(function (i) {
        const customer = Data.customers.byId(i.customerId);
        return {
          'Interaction ID': i.id,
          'Customer': customer ? customer.name : '-',
          'Type': i.type,
          'Subject': i.subject,
          'Date': Utils.formatDateTime(i.date),
          'User': (Data.users.byId(i.user) || {}).name || i.user,
          'Outcome': i.outcome || '-'
        };
      });
      report = { title: 'Activity Report', columns: ['Interaction ID', 'Customer', 'Type', 'Subject', 'Date', 'User', 'Outcome'], rows: rows, summary: 'Interactions in range: ' + rows.length };
    } else if (state.type === 'interaction-breakdown') {
      const counts = Utils.groupCount(Data.interactions.all(), 'type');
      const rows = Object.keys(counts).map(function (type) {
        return { 'Interaction Type': type, 'Count': counts[type], 'Share': Math.round(counts[type] / Math.max(1, Data.interactions.all().length) * 100) + '%' };
      });
      report = { title: 'Interaction Type Breakdown', columns: ['Interaction Type', 'Count', 'Share'], rows: rows, summary: 'Total interactions: ' + Data.interactions.all().length };
    }
    Reports.current = report;
    return report;
  }

  function renderReport() {
    const container = document.getElementById('report-results');
    if (!container) return;
    const report = buildReport();
    if (!report) return;
    container.innerHTML =
      '<div class="card"><div class="card-header"><div><h3 class="card-title">' + Utils.escapeHtml(report.title) + '</h3><p class="card-subtitle">' + Utils.escapeHtml(report.summary) + '</p></div><div class="table-actions no-print">' +
        '<button class="btn btn-secondary btn-sm" id="export-csv-btn">Export CSV</button>' +
        '<button class="btn btn-secondary btn-sm" id="export-excel-btn">Export Excel</button>' +
        '<button class="btn btn-secondary btn-sm" id="export-pdf-btn">Export PDF</button>' +
        '<button class="btn btn-secondary btn-sm" id="print-report-btn">Print</button>' +
      '</div></div>' +
      '<div class="table-wrap"><table><thead><tr>' + report.columns.map(function (c) { return '<th>' + Utils.escapeHtml(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        report.rows.map(function (row) {
          return '<tr>' + report.columns.map(function (c) { return '<td>' + Utils.escapeHtml(row[c]) + '</td>'; }).join('') + '</tr>';
        }).join('') +
      '</tbody></table></div>' +
      (report.rows.length ? '' : '<div class="empty-state"><div class="empty-icon">📊</div><h3>No data for this report</h3></div>') +
      '</div>';
    bindExportButtons();
  }

  function bindExportButtons() {
    const csv = document.getElementById('export-csv-btn');
    if (csv) csv.addEventListener('click', exportCSV);
    const excel = document.getElementById('export-excel-btn');
    if (excel) excel.addEventListener('click', exportExcel);
    const pdf = document.getElementById('export-pdf-btn');
    if (pdf) pdf.addEventListener('click', exportPDF);
    const print = document.getElementById('print-report-btn');
    if (print) print.addEventListener('click', function () { window.print(); });
  }

  function exportCSV() {
    const report = Reports.current;
    if (!report) return;
    const columns = report.columns.map(function (c) { return { key: c, label: c, value: function (row) { return row[c]; } }; });
    const csv = Utils.toCSV(report.rows, columns);
    Utils.downloadText(csv, Utils.safeFilename(report.title, 'csv'), 'text/csv;charset=utf-8');
    Utils.toast('CSV exported.', 'success');
  }

  function exportExcel() {
    const report = Reports.current;
    if (!report) return;
    if (typeof XLSX === 'undefined') {
      Utils.toast('Excel library unavailable. Exporting CSV instead.', 'warning');
      exportCSV();
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(report.rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, report.title.slice(0, 31));
    XLSX.writeFile(workbook, Utils.safeFilename(report.title, 'xlsx'));
    Utils.toast('Excel exported.', 'success');
  }

  function exportPDF() {
    const report = Reports.current;
    if (!report) return;
    if (typeof window.jspdf === 'undefined' || !window.jspdf.jsPDF) {
      Utils.toast('PDF library unavailable. Opening print dialog instead.', 'warning');
      window.print();
      return;
    }
    const doc = new window.jspdf.jsPDF({ orientation: 'landscape' });
    doc.setFontSize(16);
    doc.text(report.title, 14, 16);
    doc.setFontSize(10);
    doc.text(report.summary, 14, 24);
    let y = 32;
    doc.setFont(undefined, 'bold');
    report.columns.forEach(function (col, index) { doc.text(String(col), 14 + index * 42, y); });
    doc.setFont(undefined, 'normal');
    y += 8;
    report.rows.slice(0, 40).forEach(function (row) {
      report.columns.forEach(function (col, index) {
        doc.text(String(row[col] == null ? '' : row[col]).slice(0, 24), 14 + index * 42, y);
      });
      y += 7;
      if (y > 190) { doc.addPage(); y = 16; }
    });
    doc.save(Utils.safeFilename(report.title, 'pdf'));
    Utils.toast('PDF exported.', 'success');
  }

  Reports.render = function (container) {
    container.innerHTML =
      '<div class="card"><div class="card-header"><div><h2 class="card-title">Reports</h2><p class="card-subtitle">Generate and export business reports from live CRM data.</p></div></div>' +
      '<div class="form-grid">' +
        '<div class="form-group"><label for="report-type">Report Type</label><select id="report-type">' +
          '<option value="customer-summary">Customer Summary</option>' +
          '<option value="customer-status">Customer Status Report</option>' +
          '<option value="new-customers">New Customer Report</option>' +
          '<option value="lead-performance">Lead Performance Report</option>' +
          '<option value="lead-conversion">Lead Conversion Report</option>' +
          '<option value="activity-report">Activity Report</option>' +
          '<option value="interaction-breakdown">Interaction Type Breakdown</option>' +
        '</select></div>' +
        '<div class="form-group"><label for="report-customer-status">Customer Status</label><select id="report-customer-status"><option value="All">All</option>' + Data.constants.customerStatuses.map(function (s) { return '<option value="' + Utils.escapeHtml(s) + '">' + Utils.escapeHtml(s) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label for="report-lead-status">Lead Status</label><select id="report-lead-status"><option value="All">All</option>' + Data.constants.leadStatuses.map(function (s) { return '<option value="' + Utils.escapeHtml(s) + '">' + Utils.escapeHtml(s) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label for="report-start">Start Date</label><input id="report-start" type="date"></div>' +
        '<div class="form-group"><label for="report-end">End Date</label><input id="report-end" type="date"></div>' +
      '</div><div class="modal-actions"><button class="btn btn-primary" id="generate-report-btn">Generate Report</button></div></div>' +
      '<div id="report-results" style="margin-top:18px;"></div>';

    const type = container.querySelector('#report-type');
    const customerStatus = container.querySelector('#report-customer-status');
    const leadStatus = container.querySelector('#report-lead-status');
    const start = container.querySelector('#report-start');
    const end = container.querySelector('#report-end');
    type.value = Reports.state.type;
    customerStatus.value = Reports.state.customerStatus;
    leadStatus.value = Reports.state.leadStatus;
    start.value = Reports.state.startDate;
    end.value = Reports.state.endDate;

    type.addEventListener('change', function () { Reports.state.type = type.value; });
    customerStatus.addEventListener('change', function () { Reports.state.customerStatus = customerStatus.value; });
    leadStatus.addEventListener('change', function () { Reports.state.leadStatus = leadStatus.value; });
    start.addEventListener('change', function () { Reports.state.startDate = start.value; });
    end.addEventListener('change', function () { Reports.state.endDate = end.value; });
    container.querySelector('#generate-report-btn').addEventListener('click', function () {
      Reports.state.type = type.value;
      Reports.state.customerStatus = customerStatus.value;
      Reports.state.leadStatus = leadStatus.value;
      Reports.state.startDate = start.value;
      Reports.state.endDate = end.value;
      renderReport();
    });
    renderReport();
  };

  global.Reports = Reports;
})(window);