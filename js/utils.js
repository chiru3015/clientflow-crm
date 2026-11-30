/* Utility helpers for ClientFlow CRM. */
(function (global) {
  'use strict';

  const Utils = {};

  Utils.uid = function (prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
  };

  Utils.nowISO = function () {
    return new Date().toISOString();
  };

  Utils.formatDate = function (value, options) {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString(undefined, options || { year: 'numeric', month: 'short', day: 'numeric' });
  };

  Utils.formatDateTime = function (value) {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  Utils.escapeHtml = function (value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  Utils.debounce = function (fn, wait) {
    let timer = null;
    return function () {
      const context = this;
      const args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(context, args);
      }, wait || 250);
    };
  };

  Utils.isValidEmail = function (email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
  };

  Utils.isValidPhone = function (phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  };

  Utils.slugify = function (value) {
    return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };

  Utils.safeFilename = function (name, extension) {
    const base = Utils.slugify(name || 'export') || 'export';
    const ext = extension ? '.' + extension.replace(/^\./, '') : '';
    return base + '-' + new Date().toISOString().slice(0, 10) + ext;
  };

  Utils.downloadText = function (content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  };

  Utils.downloadBlob = function (blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  };

  Utils.toCSV = function (rows, columns) {
    const escapeCell = function (value) {
      const text = value == null ? '' : String(value);
      if (/[",\n\r]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
      return text;
    };
    const header = columns.map(function (column) { return escapeCell(column.label); }).join(',');
    const body = rows.map(function (row) {
      return columns.map(function (column) {
        return escapeCell(typeof column.value === 'function' ? column.value(row) : row[column.key]);
      }).join(',');
    }).join('\n');
    return header + '\n' + body;
  };

  Utils.parseCSV = function (text) {
    const rows = [];
    let current = '';
    let row = [];
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (char === '"' && next === '"') {
          current += '"';
          i++;
        } else if (char === '"') {
          inQuotes = false;
        } else {
          current += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ',') {
          row.push(current);
          current = '';
        } else if (char === '\n') {
          row.push(current);
          rows.push(row);
          row = [];
          current = '';
        } else if (char === '\r') {
          // ignore carriage returns
        } else {
          current += char;
        }
      }
    }
    if (current !== '' || row.length) {
      row.push(current);
      rows.push(row);
    }
    return rows.filter(function (r) { return r.some(function (cell) { return String(cell).trim() !== ''; }); });
  };

  Utils.sortBy = function (items, key, direction) {
    const factor = direction === 'desc' ? -1 : 1;
    return items.slice().sort(function (a, b) {
      const av = a == null ? '' : a[key];
      const bv = b == null ? '' : b[key];
      if (av == null && bv == null) return 0;
      if (av == null) return -1 * factor;
      if (bv == null) return 1 * factor;
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * factor;
      return String(av).localeCompare(String(bv), undefined, { numeric: true, sensitivity: 'base' }) * factor;
    });
  };

  Utils.groupCount = function (items, key) {
    return items.reduce(function (acc, item) {
      const value = item && item[key] != null ? item[key] : 'Unknown';
      acc[value] = (acc[value] || 0) + 1;
      return acc;
    }, {});
  };

  Utils.toast = function (message, type) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + (type || 'info');
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(function () { toast.classList.add('show'); });
    setTimeout(function () {
      toast.classList.remove('show');
      setTimeout(function () { toast.remove(); }, 250);
    }, 3200);
  };

  Utils.confirm = function (title, message, confirmLabel) {
    return new Promise(function (resolve) {
      const modal = document.getElementById('confirm-modal');
      if (!modal) {
        resolve(window.confirm(message));
        return;
      }
      modal.querySelector('.confirm-title').textContent = title || 'Confirm';
      modal.querySelector('.confirm-message').textContent = message || '';
      const ok = modal.querySelector('.confirm-ok');
      const cancel = modal.querySelector('.confirm-cancel');
      ok.textContent = confirmLabel || 'Confirm';
      modal.classList.add('open');
      const cleanup = function (result) {
        modal.classList.remove('open');
        ok.removeEventListener('click', onOk);
        cancel.removeEventListener('click', onCancel);
        resolve(result);
      };
      const onOk = function () { cleanup(true); };
      const onCancel = function () { cleanup(false); };
      ok.addEventListener('click', onOk);
      cancel.addEventListener('click', onCancel);
    });
  };

  Utils.openModal = function (id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('open');
  };

  Utils.closeModal = function (id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('open');
  };

  Utils.setLoading = function (button, isLoading, loadingText) {
    if (!button) return;
    if (isLoading) {
      button.dataset.originalText = button.textContent;
      button.disabled = true;
      button.textContent = loadingText || 'Loading...';
    } else {
      button.disabled = false;
      button.textContent = button.dataset.originalText || button.textContent;
      delete button.dataset.originalText;
    }
  };

  global.Utils = Utils;
})(window);