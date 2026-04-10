<div align="center">
  <h1>🏥 MediBridge</h1>
  <p><strong>A Full-Stack, AI-Powered Telemedicine Platform</strong></p>
  <p>
    <img alt="React" src="https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white&style=flat-square"/>
    <img alt="Node.js" src="https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white&style=flat-square"/>
    <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white&style=flat-square"/>
    <img alt="TailwindCSS" src="https://img.shields.io/badge/TailwindCSS-3-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square"/>
    <img alt="Socket.io" src="https://img.shields.io/badge/Socket.io-Real--Time-black?logo=socket.io&style=flat-square"/>
    <img alt="License" src="https://img.shields.io/badge/License-MIT-green?style=flat-square"/>
  </p>
  <p>
    <a href="#-demo--screenshots">Demo</a> •
    <a href="#-features">Features</a> •
    <a href="#-tech-stack">Tech Stack</a> •
    <a href="#-quick-start">Quick Start</a> •
    <a href="#-deployment">Deployment</a>
  </p>
</div>

---

## 📌 About

MediBridge is a **production-ready, startup-grade telemedicine platform** that connects patients with doctors through a seamless digital experience. It features AI-powered symptom analysis, real-time appointment booking, secure record management, and live communication — all without requiring external API keys for core functionality.

> **Built as a portfolio project to demonstrate full-stack engineering depth at a startup scale.**

---

## ✨ Features

### 🏥 For Patients
- **AI Symptom Checker** — Local, offline rule engine. No OpenAI API needed.
- **Smart Doctor Search** — Filter by specialization, city, fee range, language
- **Real-Time Appointment Booking** — Pick a slot, pay, get confirmed instantly
- **Health Records** — Upload, manage and share medical documents with consent
- **Family Profiles** — Manage health data for multiple family members
- **Medicine Finder** — Search and compare medicines & prices
- **Nearby Pharmacies** — Locate pharmacies (location-aware)
- **Emergency SOS** — One-tap alert broadcasting to nearby doctors via WebSocket
- **Health Score** — AI-calculated personal health score from profile data

### 👨‍⚕️ For Doctors
- **Doctor Dashboard** — Real-time appointment management
- **Availability Slots** — Set custom weekly schedule
- **License Verification** — Simulated NMC credential check
- **Earnings Dashboard** — Track consultations and revenue with charts
- **Doctor Profile** — Public-facing profile with ratings

### 🔧 Platform Features
- **JWT Authentication** — Secure, role-based access (Patient/Doctor)
- **Dark Mode** — System-aware with manual toggle
- **10-Language Support** — EN, HI, BN, TE, TA, MR, GU, KN, ML, UR (RTL)
- **PWA Ready** — Installable as a mobile app, works offline
- **Low Bandwidth Mode** — Disables animations for slow connections
- **Mock Payment** — Works without Razorpay keys (auto-confirms appointments)
- **Real Payments** — Plug in your Razorpay keys for live payments

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, Vite, TailwindCSS 3 |
| **State** | React Context API (Auth, Language, AppSettings) |
| **HTTP** | Axios with JWT interceptor |
| **Real-time** | Socket.IO |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose (in-memory fallback for local dev) |
| **Auth** | JWT + bcryptjs (12-round hashing) |
| **File Uploads** | Multer |
| **Charts** | Recharts |
| **i18n** | react-i18next |
| **Icons** | React Icons (Feather set) |
| **PWA** | vite-plugin-pwa |
| **Deployment** | Vercel (frontend) + Render (backend) |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **npm** v9+
- **MongoDB** (optional — an in-memory server auto-starts for local dev)

### 1. Clone the repository
```bash
git clone https://github.com/VIKAL-PANDEY/MEDIBRIDGE.git
cd MEDIBRIDGE
```

### 2. Setup the Backend
```bash
cd backend
npm install
copy .env.example .env  # Windows
# cp .env.example .env  # Mac/Linux
npm run dev
```
Backend runs on → **http://localhost:5000**

> The in-memory MongoDB auto-starts if no `MONGODB_URI` is set, so you can run it with **zero config**.

### 3. Setup the Frontend
```bash
cd frontend
npm install
copy .env.example .env  # Windows
# cp .env.example .env  # Mac/Linux
npm run dev
```
Frontend runs on → **http://localhost:5173**

### 4. Open the app
Navigate to `http://localhost:5173` and register as a **Patient** or **Doctor**.

---

## 🗂 Project Structure

```
MEDIBRIDGE/
├── backend/
│   ├── config/           # MongoDB connection
│   ├── controllers/      # Route handlers (auth, doctor, patient, AI, payment...)
│   ├── middleware/        # JWT auth, role guard
│   ├── models/           # Mongoose schemas (User, DoctorProfile, Appointment...)
│   ├── routes/           # Express routes
│   ├── utils/
│   │   ├── aiEngine.js   # Local AI symptom analysis engine
│   │   ├── generateToken.js
│   │   └── config/
│   │       └── multer.js # File upload config
│   └── server.js         # Entry point
│
└── frontend/
    ├── src/
    │   ├── api/          # Axios instance with JWT interceptor
    │   ├── components/   # Navbar, Sidebar, EmergencyButton...
    │   ├── context/      # Auth, Socket, Language, AppSettings
    │   ├── pages/        # Auth, Patient, Doctor, Booking, Chat
    │   └── routes/       # ProtectedRoute, RoleRoute
    └── vite.config.js
```

---

## 🔑 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register (patient/doctor) |
| POST | `/api/auth/login` | Public | Login → JWT |
| GET | `/api/auth/me` | 🔒 | Get current user |
| GET | `/api/doctor/search` | Public | Search doctors |
| GET | `/api/doctor/:id` | Public | Doctor public profile |
| GET/PUT | `/api/doctor/profile` | 🔒 Doctor | Doctor profile |
| PUT | `/api/doctor/availability` | 🔒 Doctor | Set availability slots |
| GET | `/api/doctor/earnings` | 🔒 Doctor | Earnings & stats |
| POST | `/api/appointments/create` | 🔒 Patient | Book appointment |
| GET | `/api/appointments/get` | 🔒 | List appointments |
| PUT | `/api/appointments/update/:id` | 🔒 | Accept/reject/complete |
| POST | `/api/records/upload` | 🔒 Patient | Upload health record |
| GET | `/api/records/get` | 🔒 Patient | List health records |
| POST | `/api/ai/symptom-check` | Optional | AI symptom analysis |
| POST | `/api/ai/recommend-doctor` | Optional | AI doctor recommendation |
| GET | `/api/ai/health-score` | 🔒 Patient | Health score |
| POST | `/api/payment/initiate` | 🔒 | Start payment (mock/real) |
| POST | `/api/payment/verify` | 🔒 | Confirm payment |
| POST | `/api/emergency/sos` | 🔒 | Broadcast SOS alert |

---

## 🌐 Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/medibridge   # optional: auto in-memory if localhost
JWT_SECRET=your_super_secret_key_here_change_in_production
JWT_EXPIRES_IN=7d

# Optional — payment works in mock mode without these
RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXX
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Optional — for cross-origin (set to your Vercel URL in production)
FRONTEND_URL=https://your-app.vercel.app
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000
VITE_RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXX
VITE_APP_NAME=MediBridge
```

---

## 🌎 Deployment

### Backend → [Render.com](https://render.com) (Free)
1. Create a **New Web Service** → connect your GitHub repo
2. **Root Directory**: `backend`
3. **Build Command**: `npm install`
4. **Start Command**: `npm start`
5. Add env vars:
   - `JWT_SECRET` — generate a strong random string
   - `MONGODB_URI` — get a free cluster from [MongoDB Atlas](https://cloud.mongodb.com)
   - `FRONTEND_URL` — your Vercel URL (add after deploying frontend)

### Frontend → [Vercel.com](https://vercel.com) (Free)
1. **Add New Project** → import from GitHub
2. **Root Directory**: `frontend`
3. **Framework Preset**: Vite
4. Add env var:
   - `VITE_API_URL` — your Render backend URL

> **Both services are free tier** — perfect for demo and portfolio use.

---

## 🧪 Test Accounts

Since data is ephemeral in development (in-memory DB), register fresh accounts:

| Role | Action |
|------|--------|
| Patient | Register at `/register` with role "Patient" |
| Doctor | Register at `/register` with role "Doctor" + specialization |

---

## 🛡️ Security

- Passwords hashed with bcryptjs (12 rounds)
- JWT tokens expire after 7 days
- Role-based middleware on all protected routes
- File upload validation (type + size limits)
- Explicit consent before sharing medical records
- CORS restricted to known frontend origins

---

## 🤖 AI Features (No API Key Required)

The **AI Symptom Checker** uses a fully local, rule-based engine (`aiEngine.js`):
- **Input**: Symptom text (natural language or voice)
- **Output**: Possible conditions, risk level (Low/Medium/High), recommended specialist, self-care tips
- Works completely **offline** with no external API calls

---

## 📄 License

MIT © 2025 [Vikal Pandey](https://github.com/VIKAL-PANDEY)

---

<div align="center">
  <p>Built with ❤️ to make quality healthcare accessible to everyone</p>
  <p>
    <a href="https://github.com/VIKAL-PANDEY/MEDIBRIDGE/issues">Report Bug</a> •
    <a href="https://github.com/VIKAL-PANDEY/MEDIBRIDGE/issues">Request Feature</a>
  </p>
</div>
