<div align="center">

# 🚀 PathPilotAI

### **Empowering Students to Navigate Their Career Journey.**

An AI-powered Computer Science education, career intelligence, and interview preparation platform built for CS & Computer Engineering undergraduate students, paired with a centralized Admin Content Management System (CMS).

[![React](https://img.shields.io/badge/React-18.3-2555E8?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-172554?style=for-the-badge&logo=vite&logoColor=FFD84D)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-2555E8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express_MVC-172554?style=for-the-badge&logo=node.js&logoColor=FFD84D)](https://nodejs.org/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas_Mongoose-2555E8?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Groq AI](https://img.shields.io/badge/Groq-LLM_STT_TTS-172554?style=for-the-badge)](https://console.groq.com/)

[About](#-about-the-project) • [Key Features](#-key-features) • [AI Functionalities](#-ai-functionalities) • [Tech Stack](#-technology-stack) • [Architecture](#-system-architecture) • [Setup](#-installation-and-local-setup)

</div>

---

## 📖 About the Project

Computer Science and Computer Engineering students often juggle fragmented tutorials, unclear job requirements, and unstructured interview preparation. **PathPilotAI** unifies curriculum learning, transparent career matching, skill-gap diagnostics, adaptive roadmaps, and realistic mock interviews in a single full-stack platform.

- **Target Users:** CS & CE undergraduate students preparing for internships and entry-level engineering roles, and platform administrators managing curriculum, industry intelligence, and content quality.
- **Core Philosophy:** Combine **deterministic, explainable rule-based scoring** (for career matching, skill gaps, roadmaps, and MCQ grading) with **Groq-powered generative & voice AI** (for mentoring, adaptive mock interviews, and metadata evaluation), backed by live MongoDB persistence.

---

## ✨ Key Features

### 🎓 Student Features
- **Authentication & Profile Onboarding:** Secure HTTP-only JWT cookie authentication and multi-step student profile (college, branch, semester, skills, languages, projects, internships, study pace, target career).
- **Personalized Student Dashboard:** Overview of profile completion, skill baseline, active roadmap milestones, recent MCQ & mock interview charts, and next-step recommendations.
- **Computer Science Learning Hub:** Hierarchical curriculum (**8 Domains → 66 Subjects → 1,084 Chapters → 1,087 Topics**) with diagrams, code examples, topic bookmarking, completion tracking, and separated **Official Documentation** and **Approved YouTube Tutorials**.
- **Career Explorer:** 12 CS career profiles with domain/search filters, side-by-side comparison, cached India job market snapshots, and skill-linked Learning Hub resources.
- **Rule-Based Career Recommendations:** Transparent weighted matching across interests, demonstrated skills, education fit, work preferences, and projects (clearly presented as guidance, not an employment guarantee).
- **Skill Gap Analysis:** 0–5 scale comparison between student profile/assessment data and target career requirements, categorized into Missing, High-Priority, and Medium-Priority gaps.
- **Personalized Learning Roadmaps:** Adaptive step-by-step roadmaps linked directly to CS Learning Hub chapters/topics, curated docs & YouTube videos, and project submission URLs.
- **Interview Preparation & Practice:** Chapter-wise question bank, timed/untimed MCQs with backend auto-grading, DSA coding prompts, and Aptitude & Reasoning practice.
- **AI Voice Mock Interviewer:** Full-screen interview room with mandatory camera check, custom/preset timer, microphone recording, Groq STT/TTS voice interaction, adaptive follow-up questions, and 5-point rubric reports.
- **Progress Tracking:** Verified metrics derived strictly from completed tasks, topics, submitted projects, MCQs, and mock interviews.
- **Floating AI Mentor:** Persistent bottom-right chat assistant aware of the student's profile, skill gaps, active roadmap, and currently viewed Learning Hub topic.

### 🛡️ Admin & CMS Features
- **Admin Authentication & RBAC:** Separate `/admin/sign-in` portal enforced by backend role-based middleware (`role === 'admin'`).
- **Platform Overview & Analytics:** Live MongoDB aggregations for registrations, engagement, learning activity, interview participation, and top student skill gaps.
- **Student Management:** Search, filter, inspect authorized learning/interview summaries, and suspend/reactivate accounts with audit logging.
- **CS Knowledge Base Management:** CRUD & archival workflows for Domains, Subjects, Chapters, and Topics synchronized directly with the Student Learning Hub.
- **Career & Industry Intelligence:** Manage career skill requirements and trigger on-demand **SerpApi Google Jobs** refreshes with Groq skill extraction.
- **Unified Content Management System (`/admin/cms`):** Central overview with global search, distribution charts, smart content suggestions, pending approval queue, and `ContentAuditLog`.
- **Question Bank & AI Drafts:** Question CRUD, duplication, bulk publish/archive/delete, assessment builder, and Groq-generated draft questions for admin review.
- **AI-Powered YouTube Discovery & Curation:** Discover chapter-specific YouTube videos via SerpApi / YouTube Data API v3, evaluate metadata relevance with AI, verify links, and manage `under_review → approved / rejected / archived` workflows.
- **Roadmap & Interview Management:** Build reusable career roadmap templates, preview student roadmaps, and configure interview templates & evaluation rubrics.
- **Feedback Management:** Review and resolve student platform feedback.

---

## 🤖 AI Functionalities

PathPilotAI uses the **Groq Cloud API** exclusively on the backend (it does **not** train its own models) and separates AI tasks from deterministic scoring:

| Model ID (Groq Cloud) | Role in PathPilotAI |
|---|---|
| `openai/gpt-oss-120b` (`GROQ_CHAT_MODEL`) | Context-aware **AI Mentor**, **AI Mock Interviewer** (question generation & 5-point rubric evaluation), **Job Skill Extraction** from SerpApi listings, and **Admin AI Question Drafts**. |
| `openai/gpt-oss-20b` (`GROQ_FAST_MODEL`) | **YouTube Resource Metadata Evaluation** (scores chapter relevance 0–100 strictly from title, description, channel, duration, and chapter metadata). |
| `whisper-large-v3-turbo` (`GROQ_STT_MODEL`) | **Speech-to-Text** transcription of candidate audio recordings during AI Voice Mock Interviews. |
| `canopylabs/orpheus-v1-english` (`GROQ_TTS_MODEL`) | **Text-to-Speech** interviewer voice synthesis (voice: `troy`) for spoken mock interview questions. |

### AI-Powered vs. Rule-Based Processing
- **AI-Powered (Groq):** Conversational mentoring, voice interview dialogue & rubric feedback, metadata-based video relevance scoring, job description skill extraction, and draft question generation.
- **Deterministic / Rule-Based:** Career compatibility percentages, skill-gap calculations, roadmap task sequencing, MCQ assessment scoring, and progress analytics.

---

## 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React `18.3`, Vite `6.0`, JavaScript, Tailwind CSS `v4`, React Router DOM `v7`, Framer Motion, React Bits (`BlurText`), Lenis, Lucide React, Recharts, Native `Fetch` API |
| **Backend** | Node.js (ESM), Express.js `4.21` (MVC Architecture: Routes → Controllers → Services → Models) |
| **Database** | MongoDB Atlas, Mongoose `8.9` |
| **AI & Voice Services** | Groq Cloud API (`openai/gpt-oss-120b`, `openai/gpt-oss-20b`, `whisper-large-v3-turbo`, `canopylabs/orpheus-v1-english`) |
| **External APIs** | SerpApi (`google_jobs`, `youtube`, `youtube_video`), YouTube Data API v3 *(via provider-independent adapter)* |
| **Auth & Security** | JWT (`jsonwebtoken`) in HTTP-only cookies, `bcryptjs`, `cookie-parser`, `helmet`, `cors`, `express-rate-limit`, `zod`, `multer` |
| **Dev & Deployment** | `node --watch`, `node --test`, Vercel (Frontend target), Render (`render.yaml`, Backend target) |

---

## 🏗️ System Architecture

PathPilotAI follows a decoupled client-server architecture:
- The **React + Vite** SPA communicates over HTTPS JSON REST APIs (`/api/v1/*`) using HTTP-only JWT cookies.
- The **Express.js MVC backend** enforces authentication, RBAC, validation, and rate limiting before dispatching to deterministic core services or server-side AI/discovery services.
- **MongoDB Atlas** stores all user, curriculum, roadmap, interview, and audit data alongside TTL caches (`JobMarketSnapshot`, `ResourceSearchCache`) to minimize external API calls.

```mermaid
flowchart TD
    subgraph Client["Frontend (React + Vite + Tailwind CSS v4)"]
        StudentUI["Student Dashboard (/app/*)"]
        AdminUI["Admin Console & CMS (/admin/*)"]
    end

    subgraph API["Backend API Gateway (Node.js + Express.js MVC)"]
        Gateway["REST API (/api/v1/*) • JWT Cookies • RBAC • Zod • Rate Limit"]
    end

    subgraph Services["Backend Services"]
        Core["Core Services: Learning Hub, Rule-Based Career/Skill Gap, Roadmaps, MCQs, CMS"]
        AI["AI Services: AI Mentor, Voice Interviewer, Metadata Evaluator, Skill Extractor"]
        Discovery["Discovery Services: YouTube & Google Jobs Adapters, Verification, Caching"]
    end

    subgraph Data["Persistence & External Cloud APIs"]
        Mongo["MongoDB Atlas (Mongoose: 27 Models & Caches)"]
        Groq["Groq Cloud API (LLM, Whisper STT, Orpheus TTS)"]
        Search["SerpApi & YouTube Data API v3"]
    end

    StudentUI -->|"HTTPS REST + Cookies"| Gateway
    AdminUI -->|"HTTPS REST + Cookies"| Gateway
    Gateway --> Core
    Gateway --> AI
    Gateway --> Discovery
    Core --> Mongo
    AI --> Mongo
    Discovery --> Mongo
    AI -->|"Server-Side Key"| Groq
    Discovery -->|"Server-Side Keys"| Search
```

---

## 🔄 Application Workflows

### 🎓 Student Workflow
`Landing & Auth` → `Profile Onboarding` → `CS Learning Hub` → `Career Explorer & Skill Gap Analysis` → `Personalized Roadmap` → `Interview Preparation` → `Progress Tracking & AI Mentor`

1. **Landing & Auth:** Sign up or sign in (`/sign-up`, `/sign-in`) to receive a secure HTTP-only session cookie.
2. **Profile Onboarding:** Fill academic details, programming languages, skills, projects, and desired career (`/app/profile`).
3. **CS Learning Hub:** Browse 8 CS domains, read lessons/diagrams, bookmark or complete topics, and open verified docs & YouTube tutorials (`/app/learning`).
4. **Career Explorer & Skill Gap:** Compare careers, inspect cached job market insights, click required skills for Learning Hub resources, and run deterministic skill-gap analysis (`/app/careers`, `/app/skills`).
5. **Personalized Roadmap:** Generate an adaptive roadmap mapped to real CS Learning Hub topics, update task statuses, and submit project URLs (`/app/roadmap`).
6. **Interview Prep:** Practice MCQs, DSA, Aptitude, and run live **AI Voice Mock Interviews** (`/app/interview-prep`).
7. **Progress & AI Mentor:** Monitor verified progress charts (`/app/progress`) and consult the floating **AI Mentor** anywhere in the workspace.

### 🛡️ Admin Workflow
`Admin Auth` → `Platform Overview` → `Student Management` → `CS Knowledge Base` → `Career & Industry Intelligence` → `Content Management System` → `Analytics & Feedback`

1. **Admin Auth:** Sign in at `/admin/sign-in` (no public admin registration).
2. **Platform Overview:** View live database totals, top careers, and common student skill gaps (`/admin/overview`).
3. **Student Management:** Search students, view learning/interview summaries, and suspend/reactivate accounts (`/admin/students`).
4. **CS Knowledge Base:** Manage Domains, Subjects, Chapters, and Topics (`/admin/knowledge-base`).
5. **Career & Industry Intelligence:** Edit career skill targets and refresh cached SerpApi job snapshots (`/admin/careers`, `/admin/industry`).
6. **Content Management (CMS):** Manage Questions, Assessments, YouTube Resource discovery & approval workflows, Roadmap Templates, and Interview Templates (`/admin/cms`).
7. **Analytics & Feedback:** Filter engagement metrics by date range and resolve student feedback (`/admin/analytics`).

---

## 🔌 External API Integrations

All external API calls are executed **exclusively on the backend**; keys are stored in `backend/.env` and never sent to the browser:

- **Groq Cloud API:** Powers AI Mentor chat (`mentorService.js`), AI Voice Mock Interviewer (`interviewService.js`, `voiceService.js`), YouTube metadata scoring (`aiResourceEvaluationService.js`), job skill extraction (`industryIntelligenceService.js`), and admin question drafts (`adminQuestionService.js`).
- **SerpApi:** Powers India Google Jobs intelligence (`engine=google_jobs`) cached in `JobMarketSnapshot`, and YouTube tutorial discovery/details (`engine=youtube`, `engine=youtube_video`) cached in `ResourceSearchCache`.
- **YouTube Data API v3:** Supported alongside SerpApi via a provider-independent adapter ([youtubeProviderAdapter.js](file:///e:/WebDevelopMent%20Project/PathPilotAI/backend/services/youtube/youtubeProviderAdapter.js)) controlled by `YOUTUBE_PROVIDER` and `YOUTUBE_DATA_API_KEY`.

---

## 🗄️ Database

- **Engine & ODM:** MongoDB Atlas with Mongoose (`PathPilotAI` database, 27 models).
- **Core Entity Domains:**
  - **Users & Profiles:** `users` (1:1) → `studentprofiles` (references target careers, skills, bookmarked/completed topics & questions).
  - **Shared Learning Taxonomy:** `domains` → `subjects` → `chapters` → `topics` (M:N with `skills`), linked to `learningresources`, `resourcesearchcaches`, and `apiusagelogs`.
  - **Career & Roadmaps:** `careers`, `careerrequirements`, `jobmarketsnapshots`, `skillgapreports`, `roadmaps`, and `roadmaptemplates`.
  - **Assessments & Interviews:** `questions`, `assessments`, `assessmentattempts`, `interviewsessions`, `interviewresponses`, `interviewtemplates`, and `mentorconversations`.
  - **Tracking & Auditing:** `progressevents`, `feedbacks`, `adminauditlogs`, and `contentauditlogs`.

---

## 💻 Installation and Local Setup

### Prerequisites
- **Node.js** v18+ (tested with v22) and **npm**
- **MongoDB Atlas** cluster URI
- **Groq API Key** and **SerpApi Key** (or **YouTube Data API v3 Key**)

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd PathPilotAI
```

### 2. Backend Setup (Terminal 1)
```bash
cd backend
npm install
```
Create `backend/.env` using the [Environment Variables](#-environment-variables) template below, then optionally seed initial data:
```bash
npm run seed:admin
npm run seed:learning
npm run seed:careers
npm run seed:questions
```
Start the backend server:
```bash
npm run dev
```
*(Runs on `http://localhost:5000` by default.)*

### 3. Frontend Setup (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
*(Runs on `http://localhost:5173` by default. For production build: `npm run build`.)*

---

## 🔐 Environment Variables

> **Security Note:** Never commit real `.env` files, API keys, passwords, or database URIs to GitHub. Add actual values only in your local `backend/.env` (and `frontend/.env` if deploying with a custom API URL).

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/PathPilotAI
JWT_SECRET=your_strong_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Groq Cloud API
GROQ_API_KEY=your_groq_api_key
GROQ_CHAT_MODEL=openai/gpt-oss-120b
GROQ_FAST_MODEL=openai/gpt-oss-20b
GROQ_STT_MODEL=whisper-large-v3-turbo
GROQ_TTS_MODEL=canopylabs/orpheus-v1-english

# External Discovery APIs
SERPAPI_KEY=your_serpapi_key
YOUTUBE_PROVIDER=serpapi
YOUTUBE_DATA_API_KEY=your_optional_youtube_data_v3_key

# Initial Admin Seed Credentials
ADMIN_NAME=PathPilot Admin
ADMIN_EMAIL=admin@pathpilot.ai
ADMIN_PASSWORD=your_secure_admin_password
```

### Frontend (`frontend/.env` — optional for local dev)
```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 📁 Project Structure

```text
PathPilotAI/
├── backend/
│   ├── config/          # Environment and MongoDB connection setup
│   ├── controllers/     # Express request/response handlers
│   ├── data/            # Seed curriculum and career datasets
│   ├── middleware/      # JWT auth, RBAC, error handling, upload & rate limiters
│   ├── models/          # 27 Mongoose schemas (User, LearningResource, Roadmap, etc.)
│   ├── routes/          # REST API route definitions (/api/v1/*)
│   ├── services/        # Business logic, Groq AI, SerpApi & YouTube discovery pipeline
│   ├── tests/           # Backend unit/integration tests
│   ├── utils/           # Seed scripts (seedAdmin, seedLearningHub, seedCareers, etc.)
│   ├── validators/      # Zod validation schemas
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI (StatCard, Modal), layouts, Mentor widget, interview hubs
│   │   ├── context/     # AuthContext and ToastContext
│   │   ├── data/        # Curated interview/practice resource links
│   │   ├── pages/       # Public, Student (/app/*), and Admin (/admin/*) pages
│   │   ├── services/    # Fetch API wrappers (api.js, studentService.js, adminService.js)
│   │   ├── utils/       # Domain color palettes and helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── render.yaml
└── README.md
```

---

## 🔒 Security Considerations

- **HTTP-Only JWT Cookies:** Authentication tokens are stored in HTTP-only cookies via `cookie-parser`, preventing client-side JavaScript token theft.
- **Backend RBAC Enforcement:** Every student and admin route is guarded by `protect` and `authorizeRoles('student' | 'admin')` middleware independently of frontend route guards.
- **Input Validation & Rate Limiting:** Incoming payloads are validated with `zod`, and Express routes apply `helmet`, `cors`, and `express-rate-limit`.
- **Server-Side API Secrets:** Groq, SerpApi, and YouTube API keys remain strictly inside `backend/.env` and are never exposed to frontend bundles or usage logs.
- **Controlled Content Publishing:** Discovered YouTube resources enter `under_review` and only appear to students once verified and approved by an admin.

---

## 🚧 Future Enhancements *(Proposed)*

- Real isolated sandboxed code execution for automated DSA test-case grading.
- Multilingual voice and UI accessibility support.
- Deeper spaced-repetition flashcards and adaptive weekly study reminders.
- Expanded mobile PWA offline support for Learning Hub notes.

---

## 🤝 Contributors & Acknowledgements

- **Lead Developer:** `<Your Name / GitHub Handle>`
- **Team / Contributors:** `<Add Contributor Names & Roles>`
- **Acknowledgements:** Built with React, Express, MongoDB Atlas, Groq Cloud, and SerpApi.
