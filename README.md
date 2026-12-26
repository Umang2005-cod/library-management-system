# Library Management System

A full-stack web application for managing a library built with React, Node.js/Express, MongoDB, Tailwind CSS, and JWT authentication.

## Prerequisites
- Node.js v18+
- A MongoDB Atlas database for a public deployment (local development uses an embedded MongoDB)

## Quick Start

### 1. Backend
```bash
cd server
copy .env.example .env   # edit if needed
npm install
npm run dev              # runs on http://localhost:5000
```

### 2. Frontend
```bash
cd client
npm install
npm run dev              # runs on http://localhost:5173
```

The server automatically adds demo data on its first local startup. For production, it creates the initial admin account and book catalog using the environment variables below.

## Local Demo Credentials (after first local startup)

These accounts are for local development only; production creates a separate admin account from the environment variables below.

| Role      | Email                     | Password     |
|-----------|---------------------------|--------------|
| Admin     | admin@library.com         | Admin@123    |
| Librarian | librarian@library.com     | Lib@1234     |
| Student   | arjun@student.com         | Student@123  |
| Student   | priya@student.com         | Student@123  |
| Student   | rohan@student.com         | Student@123  |
| Student   | sneha@student.com         | Student@123  |
| Student   | vikram@student.com        | Student@123  |

## Environment Variables (server/.env)
| Variable           | Default                                      | Description                         |
|--------------------|----------------------------------------------|-------------------------------------|
| MONGO_URI          | mongodb://localhost:27017/library_db         | Set to your Atlas URI in production; the local default uses embedded MongoDB |
| JWT_SECRET         | (required in production)                     | JWT signing secret                  |
| JWT_EXPIRES_IN     | 7d                                           | Token expiry                        |
| PORT               | 5000                                         | API server port                     |
| INITIAL_ADMIN_NAME | Library Administrator                       | Initial production admin name       |
| INITIAL_ADMIN_EMAIL| (required for first production startup)     | Initial production admin email      |
| INITIAL_ADMIN_PASSWORD | (required; at least 12 characters)       | Initial production admin password   |
| FINE_PER_DAY       | 5                                            | Fine (Rs.) per overdue day          |
| MAX_ISSUED_BOOKS   | 3                                            | Max books a student can borrow      |
| FINE_THRESHOLD     | 100                                          | Block issuing if unpaid fines > Rs. |

## Public Deployment (Render)

This repository includes a Render Blueprint in `render.yaml`. The client and API are deployed together, so the app uses one shareable URL.

1. Push the project to a GitHub repository. Do not commit `server/.env` or `server/data`; they are excluded by `.gitignore`.
2. Create a MongoDB Atlas database and database user. Allow connections from your hosting service and copy the Atlas connection string for the `library_db` database.
3. In Render, choose **New → Blueprint**, connect the GitHub repository, and set the prompted values:
   - `MONGO_URI`: the Atlas connection string
   - `INITIAL_ADMIN_EMAIL`: the email for the library admin
   - `INITIAL_ADMIN_PASSWORD`: a unique password with at least 12 characters
4. Deploy. Render will provide an `https://...onrender.com` address; share that URL. Use the initial admin email and password to sign in.

The first production startup adds the initial admin and book catalog only when no users exist in the Atlas database. It does not create the public demo accounts or their known passwords. The free Render plan may go idle and take a short time to wake up. Existing data in your local database is not automatically copied to Atlas.

## Project Structure
```
library-management-system/
├── server/                 # Node.js + Express REST API
│   ├── config/db.js        # MongoDB connection
│   ├── middleware/         # auth.js, roleCheck.js
│   ├── models/             # User, Book, Transaction
│   ├── routes/             # auth, books, members, transactions, fines, dashboard, reports
│   ├── seed.js             # Demo data seeder
│   ├── server.js           # Entry point
│   └── .env.example
└── client/                 # React + Vite + Tailwind CSS
    └── src/
        ├── api/axios.js        # Axios instance with JWT interceptor
        ├── context/            # AuthContext (JWT state management)
        ├── components/
        │   ├── Layout/         # AdminLayout (sidebar) + StudentLayout (topnav)
        │   ├── ProtectedRoute  # Role-based route guard
        │   └── ui/             # Button, Input, Modal, Badge, Spinner, EmptyState, StatCard
        └── pages/
            ├── Login, Register
            ├── admin/          # Dashboard, Books, Members, IssueBook, ReturnBook, Fines, Reports
            └── student/        # Dashboard

## Features by Role
### Admin
- Full dashboard with stats: total books, members, issued, overdue, fines collected
- Books CRUD (add/edit/delete with search & category filter)
- Member management (add/edit/delete students)
- Issue books to members
- Return books (auto-calculates overdue fines at Rs.5/day)
- Fine management (view all, mark as paid)
- Reports: top 5 borrowed books, overdue list (CSV export), monthly stats

### Librarian
- Same as Admin except: no member management, no reports

### Student
- View their currently issued books with due dates
- View their fine history and balance
- Search and browse book catalog

## Business Rules
- Loan period: 14 days
- Max books per student: 3 (configurable)
- Fine: Rs.5 per overdue day (configurable)
- Students with unpaid fines > Rs.100 cannot borrow more books (configurable)
