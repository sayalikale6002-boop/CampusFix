/* Page bootstrap: shared header/footer/sidebar, mobile navigation, contact form and page dispatch. */
(function () {
  'use strict';
  const CF = window.CF;
  const LOGO = '<span class="logo-mark"><i class="fa-solid fa-screwdriver-wrench"></i></span><span>Campus<b>Fix</b></span>';
  const PUBLIC_NAV = [['index.html', 'Home', 'home'], ['about.html', 'About', 'about'], ['features.html', 'Features', 'features'], ['how-it-works.html', 'How It Works', 'how-it-works'], ['contact.html', 'Contact', 'contact']];
  const MENUS = {
    student: [['student-dashboard.html', 'fa-table-columns', 'Dashboard', 'student-dashboard'], ['report-issue.html', 'fa-circle-plus', 'Report Issue', 'report-issue'], ['my-complaints.html', 'fa-list-check', 'My Complaints', 'my-complaints'], ['student-dashboard.html#profile', 'fa-user', 'Profile', 'profile']],
    admin: [['admin-dashboard.html', 'fa-table-columns', 'Dashboard', 'admin-dashboard'], ['manage-complaints.html', 'fa-list-check', 'All Complaints', 'manage-complaints'], ['admin-dashboard.html#users', 'fa-users', 'Manage Users', 'users'], ['admin-dashboard.html#staff', 'fa-user-gear', 'Staff Management', 'staff'], ['admin-dashboard.html#analytics', 'fa-chart-line', 'Analytics', 'analytics'], ['admin-dashboard.html#settings', 'fa-gear', 'Settings', 'settings']]
  };

  function buildPublic(page) {
    const header = document.getElementById('site-header');
    if (header) {
      const s = CF.auth.session();
      header.className = 'site-header';
      header.innerHTML = `<div class="container nav-wrap">
        <a class="logo" href="index.html" aria-label="CampusFix home">${LOGO}</a>
        <button type="button" class="nav-toggle" aria-label="Toggle navigation" aria-expanded="false"><i class="fa-solid fa-bars"></i></button>
        <nav class="main-nav" aria-label="Main">
          ${PUBLIC_NAV.map((n) => `<a href="${n[0]}"${n[2] === page ? ' class="active" aria-current="page"' : ''}>${n[1]}</a>`).join('')}
          <span class="nav-actions">
            <a class="nav-login${page === 'login' ? ' active' : ''}" href="${s ? CF.auth.home(s.role) : 'login.html'}">${s ? 'Dashboard' : 'Login'}</a>
            <a class="btn btn-primary btn-sm" href="register.html">Get Started</a>
          </span>
        </nav></div>`;
      const t = header.querySelector('.nav-toggle');
      t.addEventListener('click', () => { const o = header.classList.toggle('nav-open'); t.setAttribute('aria-expanded', o); });
    }
    const footer = document.getElementById('site-footer');
    if (footer) {
      footer.className = 'site-footer';
      footer.innerHTML = `<div class="container footer-grid">
        <div><a class="logo logo-light" href="index.html">${LOGO}</a><p>Smart campus issue reporting and management. A frontend demonstration project built with HTML, CSS and JavaScript.</p></div>
        <div><h4>Product</h4><a href="features.html">Features</a><a href="how-it-works.html">How It Works</a><a href="about.html">About</a></div>
        <div><h4>Get started</h4><a href="login.html">Login</a><a href="register.html">Register</a><a href="contact.html">Contact</a></div>
        <div><h4>Demo notice</h4><p>All data is stored in your browser only. Authentication is simulated and not secure.</p></div>
      </div><div class="container footer-bottom"><span>&copy; 2026 CampusFix. Demo project.</span><span class="socials"><a href="contact.html" aria-label="Twitter"><i class="fa-brands fa-x-twitter"></i></a><a href="contact.html" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a><a href="contact.html" aria-label="GitHub"><i class="fa-brands fa-github"></i></a></span></div>`;
    }
  }

  function buildApp(role, page) {
    const s = CF.auth.guard(role); if (!s) return false;
    const side = document.getElementById('app-sidebar');
    const hash = location.hash.replace('#', '');
    side.className = 'sidebar';
    side.innerHTML = `<a class="logo logo-light" href="index.html">${LOGO}</a>
      <p class="side-role">${role === 'admin' ? 'Admin console' : 'Student portal'}</p>
      <nav aria-label="Sidebar">${MENUS[role].map((m) => {
        const active = hash ? m[3] === hash : m[3] === page;
        return `<a href="${m[0]}"${active ? ' class="active" aria-current="page"' : ''}><i class="fa-solid ${m[1]}"></i>${m[2]}</a>`;
      }).join('')}</nav>
      <button type="button" class="side-logout" id="logoutBtn"><i class="fa-solid fa-right-from-bracket"></i>Logout</button>`;
    const top = document.getElementById('app-topbar');
    top.className = 'topbar';
    top.innerHTML = `<button type="button" class="icon-btn sidebar-toggle" aria-label="Open menu"><i class="fa-solid fa-bars"></i></button>
      <span class="demo-pill"><i class="fa-solid fa-flask"></i> Demo data in your browser</span>
      <div class="topbar-user"><span class="avatar">${CF.initials(s.name)}</span><span class="user-meta"><strong>${CF.esc(s.name)}</strong><small>${role === 'admin' ? 'Administrator' : 'Student'}</small></span></div>`;
    document.getElementById('logoutBtn').addEventListener('click', () => CF.auth.logout());
    CF.$('.sidebar-toggle').addEventListener('click', () => document.body.classList.toggle('sidebar-open'));
    side.addEventListener('click', (e) => { if (e.target.closest('a')) document.body.classList.remove('sidebar-open'); });
    return true;
  }

  function initContact() {
    const form = CF.$('#contactForm'); if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = CF.validateForm(form, {
        name: (v) => (v.length >= 2 ? '' : 'Enter your name.'),
        email: (v) => (CF.EMAIL_RE.test(v) ? '' : 'Enter a valid email address.'),
        subject: (v) => (v.length >= 3 ? '' : 'Enter a subject.'),
        message: (v) => (v.length >= 15 ? '' : 'Write a message of at least 15 characters.')
      });
      if (!ok) return;
      const msgs = CF.store.get('cf_messages', []);
      msgs.push({ name: form.elements.name.value.trim(), email: form.elements.email.value.trim(), subject: form.elements.subject.value.trim(), message: form.elements.message.value.trim(), date: new Date().toISOString() });
      CF.store.set('cf_messages', msgs);
      form.reset(); CF.toast('Message saved in this browser (demo). No email was sent.');
    });
  }

  /* Features page: demo of status visualisation (simulated, not live data). */
  function initStatusDemo() {
    const box = CF.$('#statusDemo'); if (!box) return;
    const steps = Array.from(box.querySelectorAll('.demo-step')); let i = 1;
    const paint = () => steps.forEach((s, n) => { s.classList.toggle('done', n < i); s.classList.toggle('current', n === i); });
    CF.$('#advanceDemo').addEventListener('click', () => { i = i >= steps.length ? 0 : i + 1; paint(); });
    paint();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page, layout = document.body.dataset.layout;
    if (layout === 'student' || layout === 'admin') { if (!buildApp(layout, page)) return; } else buildPublic(page);
    const run = { login: () => CF.auth.initLogin(), register: () => CF.auth.initRegister(), contact: initContact, features: initStatusDemo,
      'report-issue': () => CF.complaints.initReport(), 'my-complaints': () => CF.complaints.initTable('student'),
      'manage-complaints': () => CF.complaints.initTable('admin'), 'student-dashboard': () => CF.dash.student(), 'admin-dashboard': () => CF.admin.dashboard() }[page];
    if (run) run();
    window.addEventListener('hashchange', () => { if (layout === 'student' || layout === 'admin') buildApp(layout, page); });
  });
})();
