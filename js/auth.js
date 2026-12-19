/* Simulated authentication. NOT secure: accounts and passwords live in plain text in localStorage. */
(function () {
  'use strict';
  const CF = window.CF;

  CF.auth = {
    DEMO: [
      { email: 'student@campusfix.demo', password: 'Student@123', name: 'Aarav Sharma', role: 'student', studentId: 'CS2024001', department: 'Computer Engineering', year: 'Third Year' },
      { email: 'admin@campusfix.demo', password: 'Admin@123', name: 'Meera Joshi', role: 'admin', studentId: '', department: 'Facilities Office', year: '' }
    ],
    registered() { return CF.store.get('cf_users', []); },
    allUsers() { return this.DEMO.concat(this.registered().map((u) => Object.assign({}, u, { role: 'student' }))); },
    find(email, role) {
      email = String(email).toLowerCase();
      return this.allUsers().find((u) => u.email.toLowerCase() === email && u.role === role);
    },
    session() { return CF.store.get('cf_session', null); },
    login(email, password, role) {
      const u = this.find(email, role);
      if (!u || u.password !== password) return { ok: false, error: 'Invalid email, password or role. Use a demo account or one you registered.' };
      const s = Object.assign({}, u); delete s.password;
      CF.store.set('cf_session', s);
      return { ok: true, user: s };
    },
    register(data) {
      if (this.allUsers().some((u) => u.email.toLowerCase() === data.email.toLowerCase())) return { ok: false, error: 'An account with this email already exists in this browser.' };
      const users = this.registered(); users.push(data); CF.store.set('cf_users', users);
      return { ok: true };
    },
    logout() { CF.store.remove('cf_session'); location.href = 'login.html'; },
    home(role) { return role === 'admin' ? 'admin-dashboard.html' : 'student-dashboard.html'; },
    /* Redirects away from a protected page when the demo session does not match the required role. */
    guard(role) {
      const s = this.session();
      if (!s) { location.replace('login.html'); return null; }
      if (s.role !== role) { location.replace(this.home(s.role)); return null; }
      return s;
    },

    initLogin() {
      const form = CF.$('#loginForm'); if (!form) return;
      const remembered = CF.store.get('cf_remember_email', '');
      if (remembered) { form.elements.email.value = remembered; form.elements.remember.checked = true; }
      CF.$$('[data-fill]').forEach((b) => b.addEventListener('click', () => {
        const d = this.DEMO.find((u) => u.role === b.dataset.fill);
        form.elements.email.value = d.email; form.elements.password.value = d.password;
        form.elements.role.value = d.role; CF.clearErrors(form);
      }));
      const forgot = CF.$('#forgotLink');
      if (forgot) forgot.addEventListener('click', (e) => { e.preventDefault(); CF.toast('Demo only: password reset is not available in this static site.', 'info'); });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const ok = CF.validateForm(form, {
          email: (v) => (CF.EMAIL_RE.test(v) ? '' : 'Enter a valid email address.'),
          password: (v) => (v ? '' : 'Enter your password.')
        });
        if (!ok) return;
        const res = this.login(form.elements.email.value.trim(), form.elements.password.value, form.elements.role.value);
        if (!res.ok) { CF.toast(res.error, 'error'); return; }
        if (form.elements.remember.checked) CF.store.set('cf_remember_email', form.elements.email.value.trim()); else CF.store.remove('cf_remember_email');
        CF.toast('Signed in (simulated). Redirecting...');
        setTimeout(() => { location.href = this.home(res.user.role); }, 600);
      });
    },

    initRegister() {
      const form = CF.$('#registerForm'); if (!form) return;
      form.elements.department.innerHTML = '<option value="">Select department</option>' + CF.options(CF.DEPARTMENTS);
      form.elements.year.innerHTML = '<option value="">Select year</option>' + CF.options(['First Year', 'Second Year', 'Third Year', 'Final Year']);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const ok = CF.validateForm(form, {
          name: (v) => (v.length >= 3 ? '' : 'Enter your full name (at least 3 characters).'),
          email: (v) => (CF.EMAIL_RE.test(v) ? '' : 'Enter a valid email address.'),
          studentId: (v) => (/^[A-Za-z0-9]{5,15}$/.test(v) ? '' : 'Student ID must be 5-15 letters or digits.'),
          department: (v) => (v ? '' : 'Select your department.'),
          year: (v) => (v ? '' : 'Select your year of study.'),
          password: (v) => (v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v) ? '' : 'Use at least 8 characters with a letter and a number.'),
          confirm: (v, f) => (v && v === f.elements.password.value ? '' : 'Passwords do not match.')
        });
        if (!ok) return;
        const f = form.elements;
        const res = this.register({ name: f.name.value.trim(), email: f.email.value.trim(), studentId: f.studentId.value.trim().toUpperCase(), department: f.department.value, year: f.year.value, password: f.password.value });
        if (!res.ok) { CF.setError(f.email, res.error); CF.toast(res.error, 'error'); return; }
        CF.toast('Demo account created. Redirecting to login...');
        setTimeout(() => { location.href = 'login.html'; }, 900);
      });
    }
  };
})();
