# Employee Leave Management System (HRMS)

A complete full-stack web application for managing employee leave requests.

## Tech Stack
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Node.js with Express
- **Database:** SQLite
- **Authentication:** JWT (JSON Web Tokens) with bcrypt password hashing

## Features
### Admin
- Dashboard with statistics (Total Employees, Pending Leaves, Approved Leaves).
- View, Create, and Delete Employees.
- View all leave requests.
- Approve/Reject leave requests (Auto-updates leave balance).

### Employee
- View Profile and Leave Balance.
- Apply for Leave (with date validation).
- View Leave History and Status.

## Setup Instructions

### 1. Database Setup
- No separate database installation is needed.
- The app uses SQLite and stores data in `database/database.sqlite`.
- Initialize tables and seed default users:
  ```bash
  cd backend
  node init-db.js
  ```
- **Default Admin Login:**
  - Email: `admin@example.com`
  - Password: `admin123`

### 2. Backend Setup
- Navigate to the `backend` folder:
  ```bash
  cd backend
  ```
- Install dependencies:
  ```bash
  npm install
  ```
- Configure environment variables in `.env`:
  ```env
  PORT=5000
  JWT_SECRET=your_secret_key
  ```
- Start the server:
  ```bash
  node server.js
  ```

### 3. Frontend Setup
- Since this is a vanilla JS application, you can open `frontend/index.html` in your browser.
- Ensure the backend server is running on `http://localhost:5000` for frontend API calls.
- You can also use VS Code Live Server to serve the frontend.

## Folder Structure
```text
EmployeeLeaveAMSD/
|-- backend/            # Express API
|   |-- config/         # DB connection
|   |-- controllers/    # Business logic
|   |-- middleware/     # Auth middleware
|   |-- routes/         # API endpoints
|   `-- server.js       # Entry point
|-- frontend/           # UI files
|   |-- css/            # Styles
|   |-- js/             # Frontend logic
|   |-- admin-dashboard.html
|   |-- employee-dashboard.html
|   `-- index.html      # Login page
`-- database/
    `-- database.sqlite # SQLite database file
```

## Business Rules
- Default leave balance is set to **20 days**.
- Leave balance is automatically reduced when a leave is **Approved**.
- If an **Approved** leave is later **Rejected**, the balance is restored.
- Prevent applying for leave if the balance is insufficient.
- Prevent selecting an end date before the start date.
## if any error occurs ##
- the connection of the folders are related like for the backend cd backend
- and then go throught npm install
- then npm start
- this the actual process if error occurs from the backend 