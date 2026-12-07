# ClientFlow CRM

**Customer Management System (CRM)**  
Product Name: ClientFlow CRM  
Company: Data Alcott Systems  
Internship Domain: Web Development / CRM Management System  
Official Task ID: WD-CRM-001  
Student Code: DAS-CRM-001

---

## 1. Project Overview

ClientFlow CRM is a frontend-only Customer Management System built with HTML5, CSS3, and Vanilla JavaScript. It helps small and medium-sized businesses manage customers, leads, interactions, reports, users, and application settings without requiring a backend server or database.

All application data is stored in the browser using LocalStorage. The application includes realistic seeded demo data so it can be used immediately after opening.

This project was created for the Data Alcott Systems Web Development Internship task WD-CRM-001.

---

## 2. Objectives

- Build a professional CRM dashboard from scratch.
- Implement complete customer, lead, and interaction management.
- Provide analytics, reporting, and export features.
- Simulate frontend authentication and role-based access.
- Persist data across refreshes using LocalStorage.
- Deliver responsive, accessible, and professional UI.
- Prepare documentation, testing evidence, screenshots, deployment, and submission content.

---

## 3. Features

### Dashboard
- Total customers, active customers, total leads, converted leads, pending follow-ups, and total interactions.
- Customer growth chart.
- Lead conversion chart.
- Customer status distribution.
- Recent customers and recent activities.
- Lead pipeline summary.
- Upcoming follow-ups.
- Quick action buttons.

### Customer Management
- Add, edit, delete, and view customers.
- Search, filter, sort, and paginate customer records.
- Prevent duplicate email addresses.
- Dedicated customer detail view.
- Interaction history and associated leads.

### Interaction / Activity Log
- Email, phone call, meeting, follow-up, and note records.
- Chronological activity timeline.
- Filter by interaction type and customer.
- Dashboard activity feed integration.

### Lead Management
- Create, edit, delete, search, filter, and sort leads.
- Lead status pipeline.
- Priority and source filters.
- Lead-to-customer conversion.
- Conversion statistics.

### Reports
- Customer summary.
- Customer status report.
- New customer report.
- Lead performance report.
- Lead conversion report.
- Activity report.
- Interaction type breakdown.
- Date range and status filters.
- CSV, Excel, PDF, and print export support.

### Authentication and Roles
- Login and registration simulation.
- Logout and profile management.
- Admin, Manager, and Agent roles.
- Role-based navigation and page access.

### Settings
- Profile settings.
- Dark mode and display preferences.
- Notification preferences.
- Dashboard preferences.
- Reset demo data with confirmation.
- Application information.

### Bonus Features
- Dark mode.
- Chart.js data visualization.
- CSV export.
- CSV import-ready architecture (can be extended).
- Activity timeline.
- PDF report generation.
- Excel export.
- Simulated email/activity records.
- User roles.
- Dashboard quick actions.

---

## 4. Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Chart.js
- SheetJS (XLSX)
- jsPDF
- Browser LocalStorage

No backend, database, API key, or paid service is required.

---

## 5. Project Folder Structure

```text
clientflow-crm/
│
├── index.html
├── README.md
├── LICENSE
├── .gitignore
│
├── assets/
│   ├── images/
│   └── icons/
│
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── components.css
│
├── js/
│   ├── app.js
│   ├── data.js
│   ├── storage.js
│   ├── customers.js
│   ├── leads.js
│   ├── interactions.js
│   ├── dashboard.js
│   ├── reports.js
│   ├── auth.js
│   ├── settings.js
│   └── utils.js
│
├── docs/
│   ├── PROJECT_REPORT.md
│   ├── TESTING_REPORT.md
│   └── USER_GUIDE.md
│
└── screenshots/
    ├── dashboard/
    ├── customers/
    ├── details/
    └── mobile/
```

---

## 6. Setup Instructions

1. Download or clone the project.
2. Open the `clientflow-crm` folder.
3. No installation or build step is required.
4. Start a simple local server:

```bash
python -m http.server 8080
```

5. Open:

```text
http://localhost:8080
```

You may also use VS Code Live Server or any static file server.

---

## 7. Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@clientflow.com | Admin@123 |
| Manager | manager@clientflow.com | Manager@123 |
| Agent | agent@clientflow.com | Agent@123 |

New registrations are created as Agent by default, but the registration form allows role selection for demo purposes.

---

## 8. Data Storage Explanation

ClientFlow CRM uses browser LocalStorage under the key `clientflow_crm_v1`.

Stored data includes:
- Users
- Customers
- Leads
- Interactions
- Settings

The app seeds realistic fictional demo data on first launch. Data persists across page refreshes and navigation. Resetting demo data restores the original seeded records.

No real passwords or production authentication are used. This is an educational frontend simulation.

---

## 9. Screenshots

Screenshots are available in the `screenshots/` folder:

- `screenshots/dashboard/dashboard-desktop.png`
- `screenshots/customers/customer-list.png`
- `screenshots/customers/add-customer-form.png`
- `screenshots/details/customer-detail.png`
- `screenshots/customers/lead-management.png`
- `screenshots/dashboard/reports-dashboard.png`
- `screenshots/mobile/mobile-dashboard.png`
- `screenshots/mobile/mobile-customer-list.png`
- `screenshots/login.png`

---

## 10. Live Deployment Link

Live website: https://clientflow-crm-navy.vercel.app

---

## 11. GitHub Repository

Repository: https://github.com/chiru3015/clientflow-crm

---

## 12. YouTube Demo

YouTube upload is pending a manual upload by the project owner.

The final rendered demonstration video is available locally at:

- `video-demo/output/ClientFlow_CRM_Demo_Final.mp4`
- `video-demo/output/ClientFlow_CRM_Demo_Silent.mp4`
- `video-demo/output/ClientFlow_CRM_Narration.mp3`
- `video-demo/output/ClientFlow_CRM_Background_Music.mp3`
- `video-demo/output/ClientFlow_CRM_Thumbnail.jpg`

Upload title, description, tags, and thumbnail guidance are documented in `video-demo/YOUTUBE_METADATA.md`. The repository owner must upload the video manually and then replace this notice with the public YouTube URL.

---

## 13. Known Limitations

- Authentication is a frontend simulation only.
- Role checks are not production security.
- Email sending is simulated; no real email is sent.
- Data is stored per browser and is not shared between devices.
- LocalStorage has size limits.
- External chart/export libraries require internet access; fallback behavior is provided where practical.

---

## 14. Official Task Submission Link

https://www.freeinternships.in/blog/

---

## 15. Blog Submission

Blog post title: `Customer Management System - DAS-CRM-001`

Register or log in at https://www.freeinternships.in/register.php, then submit the project under the Task Submit category. Include the GitHub repository link, live website link, YouTube demo link, screenshots, project overview, technologies, and features. Do not submit on behalf of the user without permission.