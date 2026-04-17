# Complete MERN Attendance Management System

I have successfully scaffolded and developed the full MERN-stack Attendance Management System according to your requirements. I've designed it with a modern, minimalistic, glassmorphic UI built from scratch using clean CSS, and avoided Tailwind as requested. 

## Key Features Implemented:

### 1. Backend (Node.js/Express)
- **Robust Architect:** Created `User` and `Attendance` schemas in MongoDB.
- **Authentication:** JWT-based user authentication differentiating between `admin` and `student` roles.
- **Stats & Predictor Engine:** A robust calculation engine inside `stats.js` that checks a student's attendance. It precisely calculates the 75% target and provides a predictive message (e.g. "You need to attend next 5 classes" or "You can afford to miss 2 classes").

### 2. Frontend (React/Vite)
- **Stunning UI:** Used `index.css` to build a dark mode, glassmorphic layout with smooth hover variations and gradients designed for a premium feel.
- **Auth Context:** Global state handles routing logic, pushing users who aren't authorized immediately back to the login screen.
- **Role-Based Dashboards:**
  - **Student View:** Displays dynamic stats summary, the 75% predictor, and a list of their recent attendance.
  - **Admin View:** Displays a master list of all students including their individual attendance percentages, predictions, and a dedicated control to Mark Today's Attendance.

## Running the Application

I've crafted a setup that's ready to go. You will need to start both the backend and frontend concurrently. 

> [!IMPORTANT]
> The backend relies on MongoDB. Make sure you have a local instance of MongoDB running on the default port `27017` before running the servers.

**1. Initialize the Database:**
To add an initial admin user and sample student, open your terminal and run:
```powershell
cd backend
node seed.js
```
*(This creates an Admin login: `admin@system.com` / `admin123` and a Student: `student1@university.com` / `student123`)*

**2. Start the Backend API:**
```powershell
cd backend
nodemon server.js
```

**3. Start the Frontend Application:**
In a new terminal window:
```powershell
cd frontend
npm run dev
```

> [!TIP]
> Navigate to the local URL (usually `http://localhost:5173`) and test the dynamic UI and predictor using the seed login accounts provided!
