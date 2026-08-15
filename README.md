# ⚡ HabitForge — Gamified Habit-Tracking Web Application

HabitForge is a full-stack habit tracking application built with **React, TypeScript, Vite, Node.js, Express, PostgreSQL, and Drizzle ORM**. It helps you forge positive habits and discipline through gamification: earning XP, leveling up from Novice to Master Forger, building streaks, and unlocking achievement badges.

---

## 🌟 Key Features

* 🔐 **Authentication**: Secure registration and login with bcrypt password hashing and JWT tokens.
* 📋 **Habit Management**: Create, edit, categorize, and archive habits with custom frequencies and target days per week.
* ⚡ **Gamification & XP**: Earn XP (+25 XP default) on every habit check-in.
* 📈 **Level Progression**: Dynamic level curve with rank titles (*Novice*, *Apprentice*, *Practitioner*, *Disciplined*, *Master Forger*, etc.) and animated XP progress bars.
* 🔥 **Streak Tracking**: Automatic daily streak calculation with flame badges and longest streak records.
* 🏆 **Achievements System**: Built-in badges (*First Step*, *3-Day Spark*, *7-Day Momentum*, *Iron Will*, *Century of Focus*, *Master Forger*, *Daily Champion*) that automatically unlock and grant bonus XP.
* 📊 **Dashboard & Activity Matrix**: Today's active habits, category filters, quick status toggles, and a 7-day completion calendar matrix.
* 📱 **Clean Light UI**: Crisp, modern, fast, responsive design optimized for desktop, tablet, and mobile.

---

## 🛠️ Technology Stack

* **Frontend**: React 18, TypeScript, Vite, Lucide React icons, Vanilla CSS Design System
* **Backend**: Node.js, Express, TypeScript, `tsx`, JSON Web Tokens, `bcryptjs`
* **Database & ORM**: PostgreSQL, Drizzle ORM, `pg` driver, `drizzle-kit`

---

## 🚀 Quick Setup & Run (Windows Instructions)

Follow these simple steps to set up and run HabitForge locally on Windows without needing Docker.

### 1. Prerequisites
Ensure you have the following installed:
* **Node.js** (v18 or higher): [Download Node.js](https://nodejs.org/)
* **PostgreSQL** database:
  * **Option A (Local)**: Installed locally via [PostgreSQL Windows Installer](https://www.postgresql.org/download/windows/) (comes with pgAdmin).
  * **Option B (Free Cloud DB)**: A free PostgreSQL connection string from [Neon.tech](https://neon.tech), [Supabase](https://supabase.com), or [Render](https://render.com).

---

### 2. Create the Database (If using Local PostgreSQL)

Open **PowerShell** or the **SQL Shell (psql)** installed with PostgreSQL and run:

```sql
CREATE DATABASE habitforge;
```

*(Alternatively, open **pgAdmin 4**, right-click **Databases** > **Create** > **Database**, name it `habitforge`, and click Save.)*

---

### 3. Clone / Open the Project

Open **PowerShell** or **Command Prompt** in the `HabitForge` project folder:

```powershell
cd "C:\Users\Avantika Kadam\.gemini\antigravity\scratch\HabitForge"
```

---

### 4. Configure Environment Variables

1. Copy `.env.example` in the `server` directory to `server/.env`:

```powershell
copy server\.env.example server\.env
```

2. Open `server/.env` in VS Code or Notepad and set your PostgreSQL connection string:

```env
# Format: postgresql://<username>:<password>@localhost:5432/<database_name>
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/habitforge

PORT=5000
JWT_SECRET=habitforge_super_secret_jwt_key_2026
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

*(If using Neon/Supabase, simply paste your cloud connection string into `DATABASE_URL`)*.

---

### 5. Install Dependencies

Install all dependencies across the root, server, and client with one command:

```powershell
npm run install:all
```

---

### 6. Synchronize Database Schema & Seed Achievements

Push the Drizzle ORM schema to your PostgreSQL database and seed the default achievements:

```powershell
# Automatically syncs database tables (no manual migrations needed)
npm run db:push

# Populates default achievement badges
npm run db:seed
```

---

### 7. Run the Application

Start both the backend server and frontend client concurrently:

```powershell
npm run dev
```

* **Frontend**: [http://localhost:5173](http://localhost:5173)
* **Backend API**: [http://localhost:5000](http://localhost:5000)

---

## 📂 Project Structure

```
HabitForge/
├── package.json               # Root scripts to run both client and server
├── README.md                  # Project documentation & setup guide
├── .gitignore                 # Excludes node_modules, .env, build output
├── .env.example               # Root example environment configuration
│
├── server/                    # Node.js + Express + Drizzle ORM Backend
│   ├── package.json
│   ├── tsconfig.json
│   ├── drizzle.config.ts      # Drizzle ORM configuration
│   ├── .env.example
│   └── src/
│       ├── index.ts           # Express server & API endpoints
│       ├── db/
│       │   ├── schema.ts      # Users, Habits, HabitLogs, Achievements tables
│       │   ├── index.ts       # PostgreSQL connection pool
│       │   └── seed.ts        # Default achievement seeder
│       ├── middleware/
│       │   └── auth.ts        # JWT token authentication middleware
│       ├── routes/
│       │   ├── auth.ts        # Register, Login, /me
│       │   ├── habits.ts      # Habits CRUD & toggle completion
│       │   ├── achievements.ts# Achievements list & status
│       │   └── user.ts        # Profile & stats summary
│       └── services/
│           └── gamification.ts# Streak calculator, level progression & badge engine
│
└── client/                    # React + TypeScript + Vite Frontend
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── App.tsx            # Main application layout & routing
        ├── main.tsx           # React root
        ├── types/             # TypeScript interfaces
        ├── styles/
        │   └── index.css      # Clean Light UI design system
        ├── context/
        │   ├── AuthContext.tsx    # User session management
        │   └── HabitsContext.tsx  # Habits state & live sync
        ├── services/
        │   └── api.ts         # Axios API client
        ├── components/
        │   ├── Navbar.tsx     # Gamified navigation header
        │   ├── HabitCard.tsx  # Interactive habit item
        │   ├── HabitModal.tsx # Add & edit habit dialog
        │   ├── LevelCard.tsx  # Level stats & XP progress card
        │   ├── WeeklyMatrix.tsx # 7-day completion calendar
        │   └── Toast.tsx      # Notifications for XP and badges
        └── pages/
            ├── Dashboard.tsx  # Daily habits & filters
            ├── HabitsPage.tsx # Habit management & search
            ├── AchievementsPage.tsx # Badges showcase
            ├── ProfilePage.tsx# User profile & stats
            ├── LoginPage.tsx  # Sign In
            └── RegisterPage.tsx # Sign Up
```

---

## 📡 API Endpoints Reference

### Authentication
* `POST /api/auth/register` — Create a new user account
* `POST /api/auth/login` — Sign in and receive JWT token
* `GET /api/auth/me` — Get current logged-in user profile & level

### Habits
* `GET /api/habits` — Fetch all habits with completion status and streak metrics
* `POST /api/habits` — Create a new habit
* `PUT /api/habits/:id` — Update habit details or archive state
* `DELETE /api/habits/:id` — Delete a habit
* `POST /api/habits/:id/toggle` — Toggle completion for today / given date (awards XP and evaluates achievements)

### Achievements
* `GET /api/achievements` — Fetch all achievements and user unlock statuses

### User & Statistics
* `GET /api/user/stats` — Fetch level progression, streaks, 7-day activity, and totals
* `PUT /api/user/profile` — Update username

---

## 🐙 Push to GitHub

To push this repository to GitHub:

```powershell
git init
git add .
git commit -m "Initial commit: HabitForge full-stack habit tracking app"
git branch -M main
git remote add origin https://github.com/<your-username>/HabitForge.git
git push -u origin main
```

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
