/* Student dashboard + chart helpers shared with the admin dashboard. */
(function () {
  'use strict';
  const CF = window.CF;
  const COLORS = { Pending: '#f59e0b', 'In Progress': '#2563eb', Resolved: '#16a34a' };
  const PALETTE = ['#2563eb', '#0ea5e9', '#6366f1', '#14b8a6', '#f59e0b', '#ec4899', '#94a3b8'];
  const PRIO = { Low: '#94a3b8', Medium: '#2563eb', High: '#f59e0b', Critical: '#dc2626' };

  const countBy = (list, key, values) => values.map((v) => list.filter((c) => c[key] === v).length);
  const opts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, usePointStyle: true } } } };

  CF.dash = {
    fillStats(list) {
      const s = CF.complaints.stats(list);
      CF.$$('[data-stat]').forEach((el) => { el.textContent = s[el.dataset.stat]; });
      return s;
    },
    statusChart(id, list) {
      CF.chart(id, { type: 'doughnut', data: { labels: CF.STATUSES, datasets: [{ data: countBy(list, 'status', CF.STATUSES), backgroundColor: CF.STATUSES.map((s) => COLORS[s]), borderWidth: 0 }] }, options: Object.assign({ cutout: '68%' }, opts) });
    },
    categoryChart(id, list, type) {
      CF.chart(id, { type: type || 'bar', data: { labels: CF.CATEGORIES, datasets: [{ label: 'Complaints', data: countBy(list, 'category', CF.CATEGORIES), backgroundColor: PALETTE, borderRadius: 6, borderWidth: 0 }] },
        options: Object.assign({}, opts, { plugins: { legend: { display: type === 'doughnut', position: 'bottom' } }, scales: type === 'doughnut' ? {} : { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { ticks: { maxRotation: 40, autoSkip: false, font: { size: 10 } } } } }) });
    },
    priorityChart(id, list) {
      CF.chart(id, { type: 'bar', data: { labels: CF.PRIORITIES, datasets: [{ label: 'Complaints', data: countBy(list, 'priority', CF.PRIORITIES), backgroundColor: CF.PRIORITIES.map((p) => PRIO[p]), borderRadius: 6, borderWidth: 0 }] },
        options: Object.assign({}, opts, { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }) });
    },
    trendChart(id, list) {
      const labels = [], counts = [], now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        labels.push(d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }));
        counts.push(list.filter((c) => { const x = new Date(c.date); return x.getMonth() === d.getMonth() && x.getFullYear() === d.getFullYear(); }).length);
      }
      CF.chart(id, { type: 'line', data: { labels, datasets: [{ label: 'New complaints', data: counts, borderColor: '#2563eb', backgroundColor: 'rgba(37,99,235,.12)', fill: true, tension: 0.35, pointRadius: 4 }] },
        options: Object.assign({}, opts, { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }) });
    },

    student() {
      const s = CF.auth.session(); if (!s) return;
      const list = CF.complaints.forUser(s.email);
      this.fillStats(list);
      this.statusChart('statusChart', list); this.categoryChart('categoryChart', list);
      CF.complaints.renderRecent(list, 'recentBody');
      const p = CF.$('#profileCard');
      if (p) {
        const r = (k, v) => `<div class="detail-row"><dt>${k}</dt><dd>${CF.esc(v || '-')}</dd></div>`;
        p.innerHTML = `<div class="profile-head"><span class="avatar avatar-lg">${CF.initials(s.name)}</span><div><h3>${CF.esc(s.name)}</h3><p class="muted">${CF.esc(s.email)}</p></div></div>
          <dl class="detail-grid">${r('Student ID', s.studentId)}${r('Department', s.department)}${r('Year of study', s.year)}${r('Role', 'Student (demo)')}</dl>`;
      }
    }
  };
})();
