# CampusFix project overview

**Purpose:** demo of a campus issue reporting platform with separate student and admin interfaces, built as static files for a DevOps learning project.

## Pages (12)
Public: index, about, features, how-it-works, contact. Auth: login, register.
Student: student-dashboard, report-issue, my-complaints. Admin: admin-dashboard, manage-complaints.
Admin "Manage Users", "Staff Management", "Analytics" and "Settings" are sections of admin-dashboard.html (`#users`, `#staff`, `#analytics`, `#settings`); the student "Profile" is a section of student-dashboard.html (`#profile`).

## Data model (localStorage `cf_complaints`)
`{ id, title, description, category, location, priority, status, date, ownerEmail, ownerName, assignee, image }`
Statuses: Pending, In Progress, Resolved. Priorities: Low, Medium, High, Critical.

## Modules
- `utils.js`: storage wrapper, toasts, modal, validation, chart helper, shared constants
- `auth.js`: simulated login, registration, session and role guard
- `complaints.js`: complaint CRUD, ID generation, report form, filterable tables
- `dashboard.js`: student dashboard and chart builders
- `admin.js`: admin dashboard, users, staff, analytics, export/reset
- `main.js`: header/footer/sidebar injection, mobile navigation, contact form, page dispatch

## Deployment notes
Plain static files with relative paths: serve the folder root with any web server (NGINX `root` pointing at the project directory, `index index.html`).
