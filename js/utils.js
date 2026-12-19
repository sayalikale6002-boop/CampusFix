/* CampusFix shared utilities. All data is demonstration data kept in browser localStorage. */
(function () {
  'use strict';
  const CF = (window.CF = window.CF || {});

  CF.CATEGORIES = ['Network/Wi-Fi', 'Electrical', 'Laboratory Equipment', 'Classroom Infrastructure', 'Plumbing', 'Hostel Maintenance', 'Other'];
  CF.PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
  CF.STATUSES = ['Pending', 'In Progress', 'Resolved'];
  CF.DEPARTMENTS = ['Computer Engineering', 'Information Technology', 'Mechanical Engineering', 'Electronics & Telecommunication', 'Civil Engineering', 'Electrical Engineering', 'Other'];
  CF.STAFF = [
    { id: 'st1', name: 'Rahul Patil', team: 'Electrical' },
    { id: 'st2', name: 'Neha Kulkarni', team: 'IT & Network' },
    { id: 'st3', name: 'Suresh Jadhav', team: 'Plumbing & Water' },
    { id: 'st4', name: 'Anita Deshmukh', team: 'Hostel Maintenance' },
    { id: 'st5', name: 'Imran Shaikh', team: 'Labs & Equipment' }
  ];

  CF.$ = (sel, root) => (root || document).querySelector(sel);
  CF.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* ---------- localStorage wrapper with error handling ---------- */
  CF.store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (e) { CF.toast('Browser storage is unavailable, so changes cannot be saved.', 'error'); return false; }
    },
    remove(key) { try { localStorage.removeItem(key); } catch (e) { /* ignore */ } }
  };

  /* ---------- formatting helpers ---------- */
  CF.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  CF.fmtDate = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  CF.slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  CF.badge = (val) => `<span class="badge badge-${CF.slug(val)}">${CF.esc(val)}</span>`;
  CF.initials = (name) => String(name || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  CF.options = (list, selected) => list.map((o) => `<option value="${CF.esc(o)}"${o === selected ? ' selected' : ''}>${CF.esc(o)}</option>`).join('');

  /* ---------- toasts ---------- */
  CF.toast = (message, type) => {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'toast toast-' + (type || 'success');
    const icon = { success: 'fa-circle-check', error: 'fa-circle-exclamation', info: 'fa-circle-info' }[type || 'success'];
    t.innerHTML = `<i class="fa-solid ${icon}"></i><span>${CF.esc(message)}</span>`;
    box.appendChild(t);
    setTimeout(() => { t.classList.add('hide'); setTimeout(() => t.remove(), 300); }, 3600);
  };

  /* ---------- modal dialog ---------- */
  CF.closeModal = () => { const o = document.querySelector('.modal-overlay'); if (o) o.remove(); };
  CF.openModal = (title, html) => {
    CF.closeModal();
    const o = document.createElement('div');
    o.className = 'modal-overlay';
    o.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${CF.esc(title)}">
      <div class="modal-head"><h3>${CF.esc(title)}</h3><button type="button" class="icon-btn" data-close aria-label="Close dialog"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="modal-body">${html}</div></div>`;
    o.addEventListener('click', (e) => { if (e.target === o || e.target.closest('[data-close]')) CF.closeModal(); });
    document.body.appendChild(o);
    const btn = o.querySelector('[data-close]'); if (btn) btn.focus();
  };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') CF.closeModal(); });

  /* ---------- form validation ---------- */
  CF.EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  CF.setError = (input, msg) => {
    const f = input.closest('.field'); if (!f) return;
    f.classList.toggle('has-error', !!msg);
    let e = f.querySelector('.field-error');
    if (!e) { e = document.createElement('p'); e.className = 'field-error'; e.setAttribute('role', 'alert'); f.appendChild(e); }
    e.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  };
  /* rules: { fieldName: (value, form) => 'error message' | '' } */
  CF.validateForm = (form, rules) => {
    let ok = true, first = null;
    Object.keys(rules).forEach((name) => {
      const input = form.elements[name]; if (!input) return;
      const msg = rules[name](String(input.value).trim(), form);
      CF.setError(input, msg || '');
      if (msg) { ok = false; first = first || input; }
    });
    if (first) first.focus();
    return ok;
  };
  CF.clearErrors = (form) => CF.$$('.field', form).forEach((f) => { f.classList.remove('has-error'); const e = f.querySelector('.field-error'); if (e) e.textContent = ''; });

  /* ---------- charts (Chart.js via CDN, degrades gracefully) ---------- */
  CF._charts = {};
  CF.chart = (id, config) => {
    const el = document.getElementById(id); if (!el) return;
    if (typeof Chart === 'undefined') {
      const p = document.createElement('p'); p.className = 'muted chart-fallback';
      p.textContent = 'Chart unavailable: the Chart.js CDN script could not be loaded (internet access is required).';
      el.replaceWith(p); return;
    }
    if (CF._charts[id]) CF._charts[id].destroy();
    CF._charts[id] = new Chart(el, config);
  };
})();
