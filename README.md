# 🎓 SkillSwap – Student Skill Exchange Platform

[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![Bootstrap 5.3](https://img.shields.io/badge/Bootstrap_5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![Status](https://img.shields.io/badge/Status-Full--Stack%20Ready-success?style=for-the-badge)]()
[![Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/ahmadali-63/SkillSwap-Student-Skill-Exchange-Platform)

---

## 📌 Project Overview

**SkillSwap** is a full-stack peer-to-peer student skill exchange web application built with **Node.js**, **Express.js**, **HTML5**, **CSS3**, **Bootstrap 5.3**, and **Vanilla JavaScript**. The platform enables college and university students to exchange academic tutoring, programming help, creative design, and language practice without monetary transactions.

Developed for **5th Semester Web Engineering / Academic Coursework**, the backend provides modular Express REST APIs with JSON file persistence (`data/db.json`) while serving a responsive, mobile-first frontend from `/public`.

---

## 🚀 Key Features

- **Express.js Backend & REST API**: Modular route handlers for authentication, student directory, swap proposals, scheduled sessions, skill catalogs, and peer reviews.
- **Persistent JSON Data Store (`data/db.json`)**: Automatically initialized via `utils/db.js`; all logins, registrations, new skills, swap requests, accept/decline actions, and reviews persist across refreshes and server restarts.
- **Interactive Landing Page (`/`)**: Hero quick search passing query parameters directly to the skill directory, category cards, and featured mentors.
- **Real-Time Skill Directory (`/explore`)**: Live keyword search, category filtering, dynamic student cards (including newly registered accounts), and a Quick Swap modal connected to `POST /api/swaps`.
- **Dynamic Student Profiles (`/profile`)**: Fetches individual student records from `/api/students/:name` and saves peer ratings via `POST /api/students/:name/reviews`.
- **Student Dashboard (`/dashboard`)**: Accept or decline incoming swap requests, withdraw outgoing proposals, view confirmed sessions, and add/remove skills via `/api/skills`.
- **Proposal Creation Wizard (`/swap-request`)**: Dynamically loads peers from `/api/students`, pre-fills query parameters, and dispatches swap proposals to the server.
- **Student Portal Auth (`/login` & `/register`)**: Demo evaluator **Auto Fill** buttons alongside real backend registration and authentication via `/api/auth/*`.

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Runtime** | **Node.js** | Server-side JavaScript runtime environment. |
| **Backend Framework** | **Express.js (`^4.21.2`)** | Routing, middleware, static asset serving, and REST API endpoints. |
| **Database** | **JSON File Store (`data/db.json`)** | Lightweight zero-config persistence managed by `utils/db.js`. |
| **Frontend Markup & UI** | **HTML5, CSS3, Bootstrap 5.3** | Semantic markup, custom CSS variables, responsive grids, modals, and icons. |
| **Client Interactivity** | **Vanilla JS (`fetch` API)** | Communicates asynchronously with Express REST endpoints and updates DOM + Toasts. |

---

## 📁 Project Directory Structure

```text
SkillSwap – Student Skill Exchange Platform/
│
├── server.js                   # Express app entry point, middleware, page & API routing
├── package.json                # Node.js dependencies & npm scripts
├── .gitignore                  # Ignores node_modules/, .env, and logs
│
├── data/
│   └── db.json                 # Persistent JSON store (auto-seeded on startup)
│
├── utils/
│   └── db.js                   # Database read/write helpers & initial seed generator
│
├── routes/
│   ├── authRoutes.js           # /api/auth (me, login, register, logout)
│   ├── studentRoutes.js        # /api/students (list/filter, profile, add review)
│   ├── swapRoutes.js           # /api/swaps (list, create, accept, decline, withdraw)
│   └── skillRoutes.js          # /api/skills (list, add, delete)
│
├── public/                     # Static frontend served by Express
│   ├── index.html              # Landing / Home page
│   ├── explore.html            # Browse & search skills directory
│   ├── profile.html            # Dynamic student profile & reviews
│   ├── dashboard.html          # Student dashboard (requests, sessions, skills)
│   ├── swap-request.html       # Dedicated swap proposal form
│   ├── login.html              # Student login page
│   ├── register.html           # Student registration page
│   ├── css/
│   │   ├── style.css           # Custom theme, CSS variables, animations
│   │   └── responsive.css      # Responsive media queries
│   ├── js/
│   │   └── main.js             # Frontend REST API client & UI interactions
│   └── assets/                 # Images and icons
│
└── README.md                   # Project documentation
```

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server health status check |
| `GET` | `/api/auth/me` | Fetch currently signed-in student |
| `POST` | `/api/auth/login` | Authenticate student by university email & password |
| `POST` | `/api/auth/register` | Register a new student and add to directory |
| `POST` | `/api/auth/logout` | Clear current user session |
| `GET` | `/api/students` | List students (supports `?category=` & `?search=`) |
| `GET` | `/api/students/:name` | Fetch a student's full profile and reviews |
| `POST` | `/api/students/:name/reviews` | Submit a new peer rating & review |
| `GET` | `/api/swaps` | Fetch incoming requests, outgoing proposals, and sessions |
| `POST` | `/api/swaps` | Create a new outgoing swap proposal |
| `PATCH` | `/api/swaps/incoming/:id/accept` | Accept an incoming request and schedule a session |
| `DELETE` | `/api/swaps/incoming/:id` | Decline/remove an incoming swap request |
| `DELETE` | `/api/swaps/outgoing/:id` | Withdraw an outgoing proposal |
| `GET` | `/api/skills` | List current user's active skills |
| `POST` | `/api/skills` | Add a new teaching or seeking skill |
| `DELETE` | `/api/skills/:id` | Remove a skill from the catalog |

---

## 💻 Getting Started (Running with Node.js)

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended) and `npm`.

### Installation & Setup
1. Navigate to the project folder:
   ```bash
   cd "SkillSwap – Student Skill Exchange Platform"
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Express server:
   ```bash
   npm start
   ```
   *(Or for auto-reload during development: `npm run dev`)*
4. Open your browser and visit:
   - **Home**: `http://localhost:3000/`
   - **Explore**: `http://localhost:3000/explore`
   - **Dashboard**: `http://localhost:3000/dashboard`
   - **Login**: `http://localhost:3000/login`

---

## 🧪 Quick Evaluation Walkthrough

1. Open `http://localhost:3000/login`, click **"Auto Fill"**, and submit to sign in via `/api/auth/login`.
2. On the **Dashboard**, accept an incoming request (`PATCH /api/swaps/incoming/:id/accept`) and watch it appear under **Scheduled Sessions** — refresh the page to see changes persist in `data/db.json`.
3. Click **"List New Skill"** to add a skill (`POST /api/skills`).
4. Visit **Explore** (`http://localhost:3000/explore`), search or filter by category, and send a **Quick Swap** proposal (`POST /api/swaps`).
5. Open any student's **Profile** and submit a review (`POST /api/students/:name/reviews`) to verify live rating updates and persistence.

---

## 📄 Academic Attribution & Repository

- **Repository**: [ahmadali-63/SkillSwap-Student-Skill-Exchange-Platform](https://github.com/ahmadali-63/SkillSwap-Student-Skill-Exchange-Platform)
- **Course**: 5th Semester Web Engineering / Web Development Project
- Built for educational and academic evaluation purposes.
