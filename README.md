# VolunteerHub – Industrial System

**VolunteerHub** is a premium, full-stack Volunteer Management & Donation Tracking System designed with a modern industrial aesthetic. It provides a comprehensive platform for organizations to manage field operatives, track resource allocation, and coordinate strategic community initiatives.

---

## 🚀 Key Features

- **Authentication Terminal**: Secure login and registration for Volunteers and Coordinators with a sleek glassmorphism UI.
- **Resource Allocation (Donations)**: Tracking of inflow and outflow of community funds with real-time updates.
- **Human Capital (Volunteers)**: Management of field operatives, including registration, deployment, and role assignment.
- **Strategic Initiatives (Events)**: Centralized scheduling and execution of critical community campaigns.
- **Dynamic Dashboard**: A responsive, data-driven dashboard for system monitoring and operation control.
- **Modern UI/UX**: Built with an industrial design system featuring noise overlays, structural grids, and high-performance WebGL plasma effects.

---

## 🛠️ Technology Stack

### Backend
- **Core**: Node.js & Express.js
- **Database**: SQLite (managed with `sql.js`)
- **Security**: JWT (JSON Web Tokens) for authentication, `bcryptjs` for password hashing.
- **Middleware**: CORS, Dotenv for environment management.

### Frontend
- **Structure**: Semantic HTML5
- **Styling**: Vanilla CSS with a custom design system (Industrial Aesthetic).
- **Interactions**: Vanilla JavaScript.
- **Visuals**: OGL (Tiny WebGL library) for dynamic plasma backgrounds and custom animations.

---

## 📂 Project Structure

```text
/project
├── /backend
│   ├── /config         # System configuration
│   ├── /controllers    # Logic for API endpoints
│   ├── /middleware     # Auth and validation middleware
│   ├── /routes         # API route definitions
│   ├── server.js       # Main server entry point
│   ├── schema.sql      # Database initialization script
│   └── volunteerhub.db # SQLite database file
└── /frontend
    ├── index.html      # Landing page & Auth terminal
    ├── dashboard.html  # Main control center
    ├── donations.html  # Donation tracking system
    ├── events.html     # Event management interface
    ├── volunteers.html # Volunteer registry
    └── api.js          # Unified API communication layer
```

---

## ⚙️ Setup & Installation

### 1. Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### 2. Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Start the server:
   ```bash
   npm start
   ```
   The backend will run on `http://localhost:5000`.

### 3. Frontend Setup
The frontend is built with vanilla technologies and can be served using any static file server or simply by opening `index.html` in a browser.

1. Open `frontend/index.html` in your preferred browser.
2. Ensure the backend is running to enable data synchronization.

---

## 🔒 Security Protocols
- All API routes are protected by JWT authentication except for initial registration and login.
- Password data is unidirectional hashed using industrial-grade bcrypt logic.

---

## 👤 Author
- **GitHub**: [@mohit60122](https://github.com/mohit60122)

---

## 📝 License
This project is for educational and organizational management purposes. All rights reserved.
