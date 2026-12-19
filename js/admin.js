/* Admin dashboard: statistics, charts, users, staff, analytics and settings (all demo data). */
(function () {
  'use strict';
  const CF = window.CF;

  CF.admin = {
    dashboard() {
      const list = CF.complaints.all();
      const s = CF.dash.fillStats(list);
      CF.dash.trendChart('trendChart', list); CF.dash.categoryChart('categoryChart', list, 'doughnut');
      CF.dash.priorityChart('priorityChart', list);
      CF.complaints.renderRecent(list, 'recentBody');

      const users = CF.$('#usersBody');
      if (users) users.innerHTML = CF.auth.allUsers().map((u) => `<tr><td>${CF.esc(u.name)}</td><td>${CF.esc(u.email)}</td><td>${CF.esc(u.role === 'admin' ? 'Administrator' : 'Student')}</td><td>${CF.esc(u.department || '-')}</td><td>${CF.complaints.forUser(u.email).length}</td></tr>`).join('');

      const staff = CF.$('#staffGrid');
      if (staff) staff.innerHTML = CF.STAFF.map((m) => {
        const mine = list.filter((c) => c.assignee === m.id);
        const open = mine.filter((c) => c.status !== 'Resolved').length;
        return `<div class="staff-card"><span class="avatar">${CF.initials(m.name)}</span><div><strong>${CF.esc(m.name)}</strong><p class="muted">${CF.esc(m.team)}</p></div><div class="staff-count"><strong>${open}</strong><span class="muted">open</span></div></div>`;
      }).join('');

      const kp = CF.$('#kpis');
      if (kp) {
        const rate = s.total ? Math.round((s.resolved / s.total) * 100) : 0;
        const top = CF.CATEGORIES.map((c) => [c, list.filter((x) => x.category === c).length]).sort((a, b) => b[1] - a[1])[0];
        const unassigned = list.filter((c) => !c.assignee && c.status !== 'Resolved').length;
        kp.innerHTML = [['Resolution rate', rate + '%'], ['Most reported category', top && top[1] ? top[0] : '-'], ['Open and unassigned', unassigned], ['Open critical issues', s.critical]]
          .map((k) => `<div class="kpi"><span class="muted">${k[0]}</span><strong>${CF.esc(k[1])}</strong></div>`).join('');
      }

      const reset = CF.$('#resetData');
      if (reset) reset.addEventListener('click', () => {
        if (!confirm('Reset all demo complaints to the original sample data?')) return;
        CF.complaints.reset(); location.reload();
      });
      const exp = CF.$('#exportData');
      if (exp) exp.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(CF.complaints.all(), null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'campusfix-complaints.json'; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000); CF.toast('Complaints exported as JSON.');
      });
    }
  };
})();
