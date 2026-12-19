# CampusFix - Smart Campus Issue Reporting and Management Platform

A multi-page, frontend-only demo built with **HTML5, CSS3 and vanilla JavaScript**. No backend, no database, no build step.
It runs from any static file server and is ready to be served by NGINX in a container later.

> **Demo notice:** all data is stored in your browser's `localStorage`. Login and registration are **simulated and not secure**
> (passwords are kept in plain text in the browser). This is not a real multi-user system: data is not shared between browsers or users.

## Run locally

Opening `index.html` directly works, but a local HTTP server is recommended:

```bash
# Python 3
python -m http.server 8080
# or Node.js
npx serve .
```

Then open http://localhost:8080. In VS Code you can also use the Live Server extension.

Icons, fonts and Chart.js load from CDNs (cdnjs, Google Fonts), so an internet connection is needed for the full look and for the charts.

## Demo accounts

| Role    | Email                    | Password      | Redirects to              |
|---------|--------------------------|---------------|---------------------------|
| Student | student@campusfix.demo   | Student@123   | student-dashboard.html    |
| Admin   | admin@campusfix.demo     | Admin@123     | admin-dashboard.html      |

You can also register a student account at `register.html`. The login page has buttons that fill in the demo credentials.

## Try the workflow

1. Log in as the student, open **Report Issue**, and submit a complaint (an ID like `CF-2026-1015` is generated).
2. Open **My Complaints** to search, filter and view it.
3. Log out, log in as admin, open **All Complaints** and change its status, priority or assignee.
4. Log back in as the student to see the updated status. Refresh the page: changes persist.
5. Admin dashboard > Settings > **Reset demo data** restores the sample data.

## Structure

```
CampusFix/
├── index.html  about.html  features.html  how-it-works.html  contact.html
├── login.html  register.html
├── student-dashboard.html  report-issue.html  my-complaints.html
├── admin-dashboard.html    manage-complaints.html
├── css/   style.css (base + public site) · dashboard.css (app shell) · responsive.css
├── js/    utils.js · auth.js · complaints.js · dashboard.js · admin.js · main.js
├── assets/ images/ icons/
└── docs/project-overview.md
```

Script load order on every page: `utils → auth → complaints → dashboard → admin → main`.
`main.js` builds the shared header, footer and sidebars and starts the code for the current page (via `data-page` on `<body>`).

## localStorage keys

`cf_users` (registered demo users) · `cf_session` (current demo session) · `cf_complaints` · `cf_messages` (contact form) · `cf_remember_email`

## Known limitations

- Frontend-only: no real authentication, authorization or multi-user data. Any user of the browser can edit localStorage.
- Uploaded images are validated, but only the file name is stored (not the image itself).
- Contact form messages are saved locally and not emailed.
- Page guards redirect by role but are not a security control.
- Charts, icons and fonts need CDN access; without it, charts show a fallback message.

## Next steps (DevOps journey)

Git, GitHub, GitHub Actions (HTML/CSS/JS checks), Docker + NGINX, Docker Hub, Docker Compose, Kubernetes
(Deployment, Service, ConfigMap, Ingress), Prometheus, Grafana, logging, rollback. The site is plain static files, so an NGINX container only needs to serve this folder.
