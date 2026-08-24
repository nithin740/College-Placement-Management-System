# NexPlacement — Complete College Placement Management System (MERN)

A production-grade, full-stack College Placement Management System built using the **MERN** stack (MongoDB, Express.js, React, Node.js + Tailwind CSS, Recharts, Lucide Icons, JWT, Multer). 

The platform digitizes the end-to-end campus recruitment lifecycle with **Automated Eligibility Checking**, **Resume Upload & Snapshot Storage**, **Multi-Stage Application Timelines**, **Live Interview Scheduling**, **In-App Realtime Notifications**, and **Executive Analytics & Reporting**.

---

## 🚀 Key Features

### 1. 🛡️ Role-Based Access Control (RBAC) & Authentication
- Three dedicated portals: **ADMIN / PLACEMENT OFFICER**, **STUDENT**, and **RECRUITER / COMPANY**.
- JSON Web Token (JWT) authorization with Bearer token header interceptors.
- Passwords hashed using **bcrypt**.
- Password reset workflow with secure crypto token generation.
- Session persistence and auto-redirection based on user role.

### 2. ⚡ Automated Eligibility Engine
- Dual-layer eligibility verification (client-side interactive breakdown + strict server-side validation before application submission).
- Checks multiple criteria simultaneously:
  - Minimum CGPA threshold
  - Minimum 10th and 12th percentage
  - Maximum backlogs allowed
  - Target graduation batch year
  - Allowed engineering departments (CSE, IT, ECE, EEE, MECH, CIVIL, AIDS, AIML)
  - PDF Resume uploaded on record
  - Application deadline validation
- If eligible: Apply button enabled with confirmation dialog.
- If ineligible: Clear itemized checklist with disqualification reasons shown to student.

### 3. 🎓 Student Module
- Complete profile editor: personal info, academic scores, skills tags, projects with GitHub links, and certifications.
- Secure **PDF Resume Upload** using Multer (max 5MB, mimetype checked, stored locally with static streaming).
- Browse active placement drives with instant filters by package (LPA), department, and eligibility.
- Visual **Application Lifecycle Timeline** stepper (`Applied` → `Shortlisted` → `Online Test` → `Interview` → `Selected / Rejected`).
- Scheduled interview viewer with live meeting links and recruiter score feedback.
- Application withdrawal feature.

### 4. 🏢 Recruiter / Company Module
- Company profile manager with logo, description, headquarters, and campus verification status.
- Post new placement drives with custom automated eligibility thresholds.
- Candidate applicants table with filters for branch, CGPA, application status, and resume PDF viewer.
- Online assessment score recorder.
- **Interview Management**: Schedule interview rounds (`Aptitude`, `Technical`, `HR`, `Final`), provide date/time, panel name, and video meeting link.
- Interview evaluation screen to log scores (0-100), write feedback, and issue final selection/rejection decisions.

### 5. 🏛️ Admin / Placement Officer Module
- Real-time Analytics Dashboard powered by **Recharts**:
  - Total Students, Total Companies, Active Drives, Total Applications, Students Placed, Placement %, Average Package, and Highest Package.
  - Department-wise placement rate bar charts.
  - Application conversion funnel distribution.
- Student Directory with profile inspection and status overrides.
- Company Manager with partner verification toggle.
- Placement Drives master controller.
- Cross-company applications auditor.
- Master interview schedule logs across all recruiters.
- **Reports & Analytics**: Comprehensive salary tier distributions (<5 LPA, 5-10 LPA, 10-20 LPA, >20 LPA), company hiring stats, placed students directory, and **One-Click CSV Export**.

### 6. 🔔 In-App Notifications
- Automated triggers on new placement drive announcements, application submissions, shortlisting, online test schedules, interview calls, and final selection results.
- Unread notification badges, mark as read, mark all as read.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, React Router DOM, Recharts, Lucide React, Axios, React Hot Toast |
| **Backend** | Node.js, Express.js, Mongoose ODM, JWT, bcryptjs, Multer, Morgan, CORS, Dotenv |
| **Database** | MongoDB / MongoDB Atlas compatible |
| **Architecture** | Routes → Controllers → Services / Eligibility Engine → Models → MongoDB |

---

## 📁 Project Structure

```
college-placement-management/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── EligibilityModal.jsx
│   │   │   ├── JobCard.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   ├── StudentCard.jsx
│   │   │   └── Timeline.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── NotificationContext.jsx
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── Applications.jsx
│   │   │   │   ├── Companies.jsx
│   │   │   │   ├── Drives.jsx
│   │   │   │   ├── Interviews.jsx
│   │   │   │   ├── Reports.jsx
│   │   │   │   └── Students.jsx
│   │   │   ├── auth/
│   │   │   │   ├── ForgotPassword.jsx
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── Register.jsx
│   │   │   │   └── ResetPassword.jsx
│   │   │   ├── recruiter/
│   │   │   │   ├── Applicants.jsx
│   │   │   │   ├── CompanyProfile.jsx
│   │   │   │   ├── CreateJob.jsx
│   │   │   │   ├── InterviewManagement.jsx
│   │   │   │   └── RecruiterDashboard.jsx
│   │   │   └── student/
│   │   │       ├── Applications.jsx
│   │   │       ├── Interviews.jsx
│   │   │       ├── JobDetails.jsx
│   │   │       ├── Jobs.jsx
│   │   │       ├── Notifications.jsx
│   │   │       ├── Profile.jsx
│   │   │       └── StudentDashboard.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── applicationService.js
│   │   │   ├── authService.js
│   │   │   ├── companyService.js
│   │   │   ├── dashboardService.js
│   │   │   ├── interviewService.js
│   │   │   ├── jobService.js
│   │   │   ├── notificationService.js
│   │   │   ├── reportService.js
│   │   │   └── studentService.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   ├── authController.js
│   │   ├── companyController.js
│   │   ├── dashboardController.js
│   │   ├── interviewController.js
│   │   ├── jobController.js
│   │   ├── notificationController.js
│   │   ├── reportController.js
│   │   └── studentController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   ├── rbac.js
│   │   └── upload.js
│   ├── models/
│   │   ├── Application.js
│   │   ├── Company.js
│   │   ├── Interview.js
│   │   ├── Job.js
│   │   ├── Notification.js
│   │   ├── Student.js
│   │   └── User.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   ├── authRoutes.js
│   │   ├── companyRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── interviewRoutes.js
│   │   ├── jobRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── reportRoutes.js
│   │   └── studentRoutes.js
│   ├── seed/
│   │   └── seedData.js
│   ├── services/
│   │   ├── eligibilityService.js
│   │   └── notificationService.js
│   ├── test/
│   │   └── api.test.js
│   ├── uploads/
│   │   └── resumes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
├── package.json
└── README.md
```

---

## ⚡ Installation & Setup

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **MongoDB** (Local instance on `mongodb://localhost:27017` or MongoDB Atlas URI)

### 2. Clone & Install Dependencies
Run from the root directory:
```bash
# Install root, backend, and frontend dependencies
npm run install:all
```

Or install individually:
```bash
# Server dependencies
cd server && npm install

# Client dependencies
cd ../client && npm install
```

### 3. Environment Variables Configuration
Configure `server/.env` (an example is provided in `server/.env.example`):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/placement_management
JWT_SECRET=placement_super_secret_jwt_key_2026_secure!
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
UPLOAD_DIR=uploads/resumes
```

---

## 🧪 Database Seeding & Demo Logins

Populate realistic demo data (companies, jobs, eligible & ineligible students, applications, interviews, notifications):
```bash
npm run seed
```
*(Or inside `server/`: `node seed/seedData.js`)*

### 🔑 Demo Login Credentials
| Role | Email | Password | Details |
|---|---|---|---|
| **Admin** | `admin@college.com` | `Admin@123` | Placement Officer with full analytics & control |
| **Student (CSE)** | `rahul.cse@college.com` | `Student@123` | CGPA 9.1, 0 Backlogs (Eligible for Google SDE, Interview scheduled) |
| **Student (ECE)** | `priya.ece@college.com` | `Student@123` | CGPA 7.2, 1 Backlog (Eligible for TCS, Ineligible for Google) |
| **Student (IT)** | `arjun.it@college.com` | `Student@123` | CGPA 8.8, 0 Backlogs (**Selected at Microsoft - 24 LPA**) |
| **Recruiter (Google)** | `recruiter.google@tech.com` | `Recruiter@123` | Google Campus Recruitment Lead |
| **Recruiter (Microsoft)**| `recruiter.msft@tech.com` | `Recruiter@123` | Microsoft University Relations |

*Note: The login page includes convenient **One-Click Demo Login** buttons for instantaneous testing without typing!*

---

## 🏃 Running the Application

To run both backend and frontend concurrently:
```bash
npm run dev
```

Or run separately:
```bash
# Terminal 1: Backend Server (Port 5000)
npm run server

# Terminal 2: Frontend Client (Port 5173)
npm run client
```

Open your browser at `http://localhost:5173`.

---

## 🧪 Automated Testing

Run the automated backend logic and eligibility engine test suite:
```bash
npm run test:api
```
*(Or inside `server/`: `npm test`)*

Verifies:
- ✅ Eligible student meeting all criteria
- ✅ Rejection on low CGPA threshold
- ✅ Rejection on backlog limit breach
- ✅ Rejection on department / branch mismatch
- ✅ Rejection on graduation batch mismatch
- ✅ Prompt on missing resume PDF
- ✅ Rejection after deadline closure

---

## 📡 REST API Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new student or recruiter
- `POST /api/auth/login` — Authenticate user and receive JWT token
- `POST /api/auth/logout` — Invalidate session
- `GET /api/auth/me` — Retrieve current user profile and role details
- `POST /api/auth/forgot-password` — Generate password reset token
- `POST /api/auth/reset-password` — Update password with security token

### Students (`/api/students`)
- `GET /api/students` — List all students with branch, CGPA, and status filters (Admin/Recruiter)
- `GET /api/students/profile/me` — Current student's profile (Student)
- `PUT /api/students/profile/me` — Update personal, academic, skills, projects (Student)
- `POST /api/students/resume` — Upload PDF resume via Multer (Student)
- `GET /api/students/:id` — Inspect student details
- `PUT /api/students/:id` — Admin update student record
- `DELETE /api/students/:id` — Admin delete student record
- `GET /api/students/:id/applications` — Student's application logs
- `GET /api/students/:id/interviews` — Student's interview schedules

### Companies (`/api/companies`)
- `GET /api/companies` — List registered companies
- `GET /api/companies/profile/me` — Current recruiter company profile
- `PUT /api/companies/profile/me` — Update company profile
- `POST /api/companies` — Create company
- `PUT /api/companies/:id/verify` — Admin toggle verification status
- `DELETE /api/companies/:id` — Delete company

### Placement Drives (`/api/jobs`)
- `GET /api/jobs` — List drives with automatic eligibility computation attached for student
- `GET /api/jobs/:id` — Single drive with full eligibility checklist breakdown
- `POST /api/jobs` — Create placement drive with eligibility rules (Recruiter/Admin)
- `PUT /api/jobs/:id` — Update placement drive
- `DELETE /api/jobs/:id` — Delete placement drive
- `GET /api/jobs/:id/eligible-students` — List matching students for a drive

### Applications (`/api/applications`)
- `POST /api/applications` — Submit application (Strict server-side eligibility check)
- `GET /api/applications` — Role-filtered applications list
- `GET /api/applications/:id` — Single application details
- `PUT /api/applications/:id/status` — Update status (`SHORTLISTED`, `TEST`, `INTERVIEW`, `SELECTED`, `REJECTED`)
- `PUT /api/applications/:id/withdraw` — Student withdraw application

### Interviews (`/api/interviews`)
- `POST /api/interviews` — Schedule interview round and notify candidate
- `GET /api/interviews` — Role-filtered interview schedule
- `GET /api/interviews/:id` — Single interview details
- `PUT /api/interviews/:id` — Update date/time, score, feedback, status
- `DELETE /api/interviews/:id` — Cancel interview

### Dashboards & Reports
- `GET /api/dashboard/admin` — Executive KPI metrics and chart datasets
- `GET /api/dashboard/student` — Student cards, upcoming interviews, and eligible drives
- `GET /api/dashboard/recruiter` — Recruiter metrics, candidate queue, and drives
- `GET /api/reports/overview` — Multi-dimensional aggregations and placed candidate roster

### Notifications (`/api/notifications`)
- `GET /api/notifications` — Current user's notification feed
- `PUT /api/notifications/:id/read` — Mark notification read
- `PUT /api/notifications/read-all` — Mark all notifications read

---

## ☁️ Cloudflare Deployment Guide

The application is pre-configured for Cloudflare Pages (Frontend React SPA) and Wrangler deployment.

### 1. Cloudflare Pages Setup (Frontend React SPA)
1. Ensure `_redirects` file is present in `client/public/_redirects` (pre-configured for SPA client-side routing).
2. Authenticate with Cloudflare Wrangler CLI:
   ```bash
   npx wrangler login
   ```
3. Deploy the compiled production bundle:
   ```bash
   npm run deploy:cf
   ```
   *(Or inside `client/`: `npx wrangler pages deploy dist --project-name=nexplacement-portal`)*

4. Your application will be live at `https://nexplacement-portal.pages.dev`!

### 2. Cloudflare / Node Backend API Setup
For the Express Node.js backend server:
- Deploy `server/` to Render, Railway, Vercel Serverless, or AWS EC2 connected to MongoDB Atlas.
- Set the `VITE_API_URL` environment variable in Cloudflare Pages to point to your live backend domain (e.g. `https://api.placement-portal.com/api`).

---

## 🚢 Production Deployment Instructions

### Frontend Build
```bash
cd client
npm run build
```
Creates an optimized static bundle in `client/dist`.

### Backend Production Start
```bash
cd server
NODE_ENV=production PORT=5000 node server.js
```
The Express server can either serve the `client/dist` static assets directly or be deployed as a decoupled REST API on platforms such as Render, Railway, Vercel, or AWS EC2, with MongoDB Atlas.

---

## 📄 License
This project is licensed under the MIT License.
