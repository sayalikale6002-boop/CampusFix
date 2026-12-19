/* Complaint data layer (localStorage) plus the Report Issue form and complaint tables. */
(function () {
  'use strict';
  const CF = window.CF;
  const KEY = 'cf_complaints';
  const DEMO_STUDENT = 'student@campusfix.demo';
  const OTHER = ['riya.kapoor@campusfix.demo', 'karan.mehta@campusfix.demo'];
  const OTHER_NAMES = { 'riya.kapoor@campusfix.demo': 'Riya Kapoor', 'karan.mehta@campusfix.demo': 'Karan Mehta' };

  /* [title, category, location, priority, status, daysAgo, owner(0=demo student,1/2=others), staffId] */
  const SEED = [
    ['Wi-Fi keeps dropping in reading hall', 'Network/Wi-Fi', 'Central Library', 'High', 'In Progress', 3, 0, 'st2'],
    ['Projector not turning on in Room 204', 'Classroom Infrastructure', 'Main Building', 'Medium', 'Pending', 1, 0, ''],
    ['Oscilloscope probes missing in Lab 3', 'Laboratory Equipment', 'Electronics Lab', 'Medium', 'Resolved', 21, 0, 'st5'],
    ['Water leakage near hostel washroom', 'Plumbing', 'Boys Hostel Block B', 'High', 'In Progress', 6, 0, 'st3'],
    ['Corridor lights flickering on 2nd floor', 'Electrical', 'Engineering Block', 'Low', 'Resolved', 38, 0, 'st1'],
    ['No hot water in hostel mornings', 'Hostel Maintenance', 'Girls Hostel', 'High', 'Pending', 2, 1, ''],
    ['Power outage in computer lab', 'Electrical', 'CS Lab 2', 'Critical', 'In Progress', 1, 1, 'st1'],
    ['Broken benches in lecture hall', 'Classroom Infrastructure', 'Main Building', 'Low', 'Resolved', 64, 2, 'st4'],
    ['Wi-Fi unavailable in cafeteria', 'Network/Wi-Fi', 'Cafeteria', 'Medium', 'Resolved', 49, 2, 'st2'],
    ['Drinking water cooler not working', 'Plumbing', 'Admin Block', 'Medium', 'Pending', 4, 1, ''],
    ['Fire alarm test failed on 3rd floor', 'Electrical', 'Engineering Block', 'Critical', 'Pending', 0, 2, ''],
    ['Lab computers boot very slowly', 'Laboratory Equipment', 'CS Lab 1', 'Medium', 'Resolved', 96, 0, 'st5'],
    ['Whiteboard markers and duster missing', 'Other', 'Room 110', 'Low', 'Resolved', 120, 2, 'st4'],
    ['Hostel Wi-Fi router offline', 'Network/Wi-Fi', 'Boys Hostel Block A', 'High', 'Resolved', 80, 1, 'st2']
  ];

  function seed() {
    const now = Date.now();
    return SEED.map((r, i) => {
      const email = r[6] === 0 ? DEMO_STUDENT : OTHER[r[6] - 1];
      return {
        id: 'CF-2026-' + (1001 + i), title: r[0], category: r[1], location: r[2], priority: r[3], status: r[4],
        description: r[0] + '. Reported from ' + r[2] + '. Students and staff are affected during regular hours; please inspect at the earliest.',
        date: new Date(now - r[5] * 86400000).toISOString(), ownerEmail: email,
        ownerName: r[6] === 0 ? 'Aarav Sharma' : OTHER_NAMES[email], assignee: r[7], image: ''
      };
    });
  }

  const C = (CF.complaints = {
    all() {
      let list = CF.store.get(KEY, null);
      if (!Array.isArray(list)) { list = seed(); CF.store.set(KEY, list); }
      return list.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    },
    save(list) { return CF.store.set(KEY, list); },
    get(id) { return this.all().find((c) => c.id === id); },
    forUser(email) { return this.all().filter((c) => c.ownerEmail === email); },
    nextId() {
      const max = this.all().reduce((m, c) => Math.max(m, parseInt(String(c.id).split('-').pop(), 10) || 0), 1000);
      return 'CF-' + new Date().getFullYear() + '-' + (max + 1);
    },
    add(data) {
      const rec = Object.assign({ id: this.nextId(), status: 'Pending', date: new Date().toISOString(), assignee: '' }, data);
      this.save(this.all().concat(rec)); return rec;
    },
    update(id, patch) {
      const list = this.all(); const i = list.findIndex((c) => c.id === id);
      if (i < 0) return false; list[i] = Object.assign({}, list[i], patch); return this.save(list);
    },
    reset() { CF.store.remove(KEY); },
    staffName(id) { const s = CF.STAFF.find((x) => x.id === id); return s ? s.name : 'Unassigned'; },
    stats(list) {
      return {
        total: list.length,
        pending: list.filter((c) => c.status === 'Pending').length,
        progress: list.filter((c) => c.status === 'In Progress').length,
        resolved: list.filter((c) => c.status === 'Resolved').length,
        critical: list.filter((c) => c.priority === 'Critical' && c.status !== 'Resolved').length
      };
    },

    /* ---------- detail modal ---------- */
    showDetail(id) {
      const c = this.get(id); if (!c) return;
      const row = (k, v) => `<div class="detail-row"><dt>${k}</dt><dd>${v}</dd></div>`;
      CF.openModal(c.id + ' - Complaint details', `<h4 class="detail-title">${CF.esc(c.title)}</h4>
        <p class="detail-desc">${CF.esc(c.description)}</p>
        <dl class="detail-grid">
          ${row('Category', CF.esc(c.category))}${row('Location', CF.esc(c.location))}
          ${row('Priority', CF.badge(c.priority))}${row('Status', CF.badge(c.status))}
          ${row('Reported on', CF.fmtDate(c.date))}${row('Reported by', CF.esc(c.ownerName || c.ownerEmail))}
          ${row('Assigned to', CF.esc(this.staffName(c.assignee)))}${row('Attachment', c.image ? CF.esc(c.image) : 'None')}
        </dl>`);
    },

    /* ---------- table rendering ---------- */
    rowHtml(c, mode) {
      const base = `<td><span class="mono">${CF.esc(c.id)}</span></td><td class="cell-title">${CF.esc(c.title)}</td><td>${CF.esc(c.category)}</td><td>${CF.fmtDate(c.date)}</td>`;
      const view = `<button type="button" class="btn btn-ghost btn-sm" data-view="${CF.esc(c.id)}"><i class="fa-regular fa-eye"></i> View</button>`;
      if (mode === 'admin') {
        const sel = (field, list, val, label) => `<select class="select-inline" data-id="${CF.esc(c.id)}" data-field="${field}" aria-label="${label} for ${CF.esc(c.id)}">${list}</select>`;
        const staff = '<option value="">Unassigned</option>' + CF.STAFF.map((s) => `<option value="${s.id}"${s.id === c.assignee ? ' selected' : ''}>${CF.esc(s.name)}</option>`).join('');
        return `<tr>${base}<td>${sel('priority', CF.options(CF.PRIORITIES, c.priority), c.priority, 'Priority')}</td><td>${sel('status', CF.options(CF.STATUSES, c.status), c.status, 'Status')}</td><td>${sel('assignee', staff, c.assignee, 'Assignee')}</td><td>${view}</td></tr>`;
      }
      if (mode === 'recent') return `<tr>${base}<td>${CF.badge(c.priority)}</td><td>${CF.badge(c.status)}</td></tr>`;
      return `<tr>${base}<td>${CF.badge(c.priority)}</td><td>${CF.badge(c.status)}</td><td>${view}</td></tr>`;
    },
    renderRecent(list, bodyId) {
      const body = document.getElementById(bodyId); if (!body) return;
      const rows = list.slice(0, 5);
      body.innerHTML = rows.length ? rows.map((c) => this.rowHtml(c, 'recent')).join('') : '<tr><td colspan="6" class="empty-cell">No complaints yet. Report your first issue to see it here.</td></tr>';
    },

    /* mode: 'student' (own complaints, read-only) or 'admin' (all complaints, editable) */
    initTable(mode) {
      const body = CF.$('#complaintsBody'); if (!body) return;
      const session = CF.auth.session();
      const f = { q: CF.$('#search'), cat: CF.$('#fCategory'), st: CF.$('#fStatus'), pr: CF.$('#fPriority') };
      f.cat.innerHTML = '<option value="">All categories</option>' + CF.options(CF.CATEGORIES);
      f.st.innerHTML = '<option value="">All statuses</option>' + CF.options(CF.STATUSES);
      f.pr.innerHTML = '<option value="">All priorities</option>' + CF.options(CF.PRIORITIES);
      const cols = mode === 'admin' ? 9 : 7;

      const render = () => {
        const q = f.q.value.trim().toLowerCase();
        let list = mode === 'admin' ? this.all() : this.forUser(session.email);
        list = list.filter((c) =>
          (!q || (c.id + ' ' + c.title + ' ' + c.location + ' ' + c.description).toLowerCase().includes(q)) &&
          (!f.cat.value || c.category === f.cat.value) && (!f.st.value || c.status === f.st.value) && (!f.pr.value || c.priority === f.pr.value));
        body.innerHTML = list.length ? list.map((c) => this.rowHtml(c, mode)).join('')
          : `<tr><td colspan="${cols}" class="empty-cell">No complaints match your filters.</td></tr>`;
        const count = CF.$('#resultCount'); if (count) count.textContent = list.length + ' complaint' + (list.length === 1 ? '' : 's');
      };
      Object.keys(f).forEach((k) => f[k].addEventListener(k === 'q' ? 'input' : 'change', render));
      CF.$('#clearFilters').addEventListener('click', () => { Object.keys(f).forEach((k) => { f[k].value = ''; }); render(); });

      body.addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) this.showDetail(b.dataset.view); });
      body.addEventListener('change', (e) => {
        const s = e.target.closest('select[data-field]'); if (!s || mode !== 'admin') return;
        if (this.update(s.dataset.id, { [s.dataset.field]: s.value })) {
          const label = { status: 'Status', priority: 'Priority', assignee: 'Assignee' }[s.dataset.field];
          CF.toast(`${label} updated for ${s.dataset.id}.`); render();
        }
      });
      render();
    },

    /* ---------- Report Issue form ---------- */
    initReport() {
      const form = CF.$('#reportForm'); if (!form) return;
      const session = CF.auth.session();
      form.elements.category.innerHTML = '<option value="">Select category</option>' + CF.options(CF.CATEGORIES);
      form.elements.priority.innerHTML = '<option value="">Select priority</option>' + CF.options(CF.PRIORITIES, 'Medium');
      const file = form.elements.image, fileName = CF.$('#fileName');
      file.addEventListener('change', () => { fileName.textContent = file.files[0] ? file.files[0].name : 'No file selected'; });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const ok = CF.validateForm(form, {
          title: (v) => (v.length >= 5 ? '' : 'Enter a title of at least 5 characters.'),
          description: (v) => (v.length >= 20 ? '' : 'Describe the issue in at least 20 characters.'),
          category: (v) => (v ? '' : 'Select a category.'),
          location: (v) => (v.length >= 3 ? '' : 'Enter the building or location.'),
          priority: (v) => (v ? '' : 'Select a priority.'),
          image: () => {
            const f = file.files[0]; if (!f) return '';
            if (!/^image\//.test(f.type)) return 'Upload an image file (PNG, JPG, WebP).';
            return f.size > 2 * 1024 * 1024 ? 'Image must be smaller than 2 MB.' : '';
          }
        });
        if (!ok) return;
        const f = form.elements;
        const rec = this.add({
          title: f.title.value.trim(), description: f.description.value.trim(), category: f.category.value,
          location: f.location.value.trim(), priority: f.priority.value, image: file.files[0] ? file.files[0].name : '',
          ownerEmail: session.email, ownerName: session.name
        });
        if (!rec) return;
        form.reset(); fileName.textContent = 'No file selected'; CF.clearErrors(form);
        CF.$('#successId').textContent = rec.id; CF.$('#successBox').hidden = false;
        CF.toast('Complaint ' + rec.id + ' submitted successfully.');
      });
    }
  });
})();
