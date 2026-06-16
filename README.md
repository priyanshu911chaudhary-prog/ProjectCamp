# Project Camp Backend

Project Camp Backend is a robust RESTful API service built for a collaborative project management system. The system enables teams to organize projects, manage tasks with subtasks, maintain project notes, and handle user authentication with role-based access control.

## 🚀 Features

- **Authentication & Authorization:** Secure JWT-based login/registration, email verification, password reset, and access token refresh mechanism.
- **Role-Based Access Control (RBAC):** Three-tier permission system (Admin, Project Admin, Member) to secure project resources.
- **Project Management:** Create, update, delete, and list projects. Manage team members and their roles within projects.
- **Task & Subtask Management:** Create hierarchical tasks and subtasks, assign them to members, and track completion statuses (`todo`, `in_progress`, `done`).
- **File Attachments:** Support for attaching multiple files to tasks via Multer.
- **Project Notes:** Maintain project-specific notes restricted to Admins.
- **System Health:** Endpoint for system status monitoring.

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JSON Web Tokens (JWT) & bcrypt
- **Validation:** express-validator
- **File Uploads:** Multer
- **Mails:** Nodemailer & Mailgen

## ⚙️ Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB running locally or a MongoDB Atlas URI

### Installation

1. **Clone the repository (or navigate to the folder):**
   ```bash
   cd projectcamp
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root of your project and configure the following variables:
   ```env
   PORT=8000
   MONGODB_URI=your_mongodb_connection_string
   CORS_ORIGIN=http://localhost:5173
   
   # JWT Secrets
   ACCESS_TOKEN_SECRET=your_access_token_secret
   ACCESS_TOKEN_EXPIRY=1d
   REFRESH_TOKEN_SECRET=your_refresh_token_secret
   REFRESH_TOKEN_EXPIRY=10d
   
   # Email Configuration (Nodemailer)
   SMTP_HOST=your_smtp_host
   SMTP_PORT=your_smtp_port
   SMTP_MAIL=your_smtp_email
   SMTP_PASSWORD=your_smtp_password
   
   # App URLs
   SERVER_URL=http://localhost:8000
   FORGOT_PASSWORD_URL=http://localhost:5173/reset-password
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   The server will start on `http://localhost:8000`.

## 📖 API Documentation

The API endpoints are grouped into the following categories:

*   **Auth Routes** (`/api/v1/auth`): Registration, Login, Logout, Email Verification, Password Resets.
*   **Project Routes** (`/api/v1/projects`): CRUD operations for projects and project members.
*   **Task Routes** (`/api/v1/tasks`): CRUD operations for tasks, subtasks, and file attachments.
*   **Note Routes** (`/api/v1/notes`): CRUD operations for project notes.
*   **Healthcheck** (`/api/v1/health`): Check API server status.

*(For detailed payload structures and route definitions, please refer to the `PRD.md` file included in this repository).*

## 🔒 Security

- Passwords are cryptographically hashed using `bcrypt` before storage.
- All protected routes utilize a `verifyJWT` middleware.
- Advanced endpoint security ensures actions are authorized based on user roles (`validateProjectPermission`).
- Multi-document transactions ensure data integrity during complex delete operations.

## 📝 License
ISC
