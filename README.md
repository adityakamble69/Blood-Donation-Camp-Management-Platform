# 🩸 Lifeline

**Team ID:** CX040  
**Team Name:** Syntax Squad

---

# 👥 Team Members

| Name | Role |
|------|------|
| **Aditya Kamble** | Team Lead, Database, Integration |
| **Yasshree** | Frontend Developer |
| **Mohit** | Backend Developer |
| **Vaishnavi** | Testing, Documentation & Deployment |

---

# 📌 Problem Statement

Develop a Blood Donor Network platform that connects blood donors, recipients, and blood donation camps through a centralized web application.

The system enables users to register as blood donors, search for nearby donors based on blood group and location, register for blood donation camps, and raise emergency blood requests. The platform aims to reduce the time required to find compatible blood donors during emergencies.

---

# 🚀 Tech Stack

### Frontend
- Svelte
- Vite
- Tailwind CSS v4

### Backend
- Node.js
- Express.js

### Database
- MySQL

### Other Tools
- Git & GitHub
- Postman
- REST API
- MySQL Workbench

---

# ✨ Features

- 🩸 Blood Donor Registration
- 🔍 Search Donors by Blood Group & City
- 🚨 Emergency Blood Requests
- 🏥 Blood Donation Camp Management
- 📝 Camp Registration
- 🔐 REST API Backend
- 📱 Responsive User Interface

---

# ⚙️ Installation

## Frontend

```bash
cd frontend
npm install
```

## Backend

```bash
cd backend
cp .env.example .env
npm install
```

Update the `.env` file with your local MySQL credentials.

---

# ▶️ How to Run

## Frontend

```bash
cd frontend
npm run dev
```

Runs at:

```
http://localhost:5173
```

---

## Backend

```bash
cd backend
npm run dev
```

or

```bash
npm start
```

Runs at:

```
http://localhost:5000
```

Health Check:

```
http://localhost:5000/api/health
```

---

# 🗄️ Database

Create a MySQL database:

```sql
CREATE DATABASE lifeline;
```

Import the schema:

```
database/schema.sql
```

---

# 📂 Project Structure

```
lifeline/
│
├── frontend/
├── backend/
├── database/
│   └── schema.sql
│
├── docs/
│   ├── architecture.md
│   ├── design.md
│   ├── memory.md
│   ├── phases.md
│   ├── PRD.md
│   ├── rules.md
│   └── postman_collection.json
│
└── README.md
```

---

# 📊 Project Status

| Module | Status |
|---------|--------|
| Project Setup | ✅ Completed |
| Database Design | ✅ Completed |
| Backend APIs | ✅ Completed |
| Frontend UI | ✅ Completed |
| Testing | ⏳ Pending |
| Deployment | ⏳ Pending |

---

## ❤️ Built for CODEX Hackfest 2026 by Syntax Squad