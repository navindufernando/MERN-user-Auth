# MERN User Authentication

A complete MERN authentication application with email verification, login, logout, password reset, secure HTTP-only JWT cookies, and a protected dashboard.

## Tech Stack

- React and Vite
- Express 5
- MongoDB and Mongoose
- JOSE for JWT authentication
- Resend for transactional email
- Bcrypt for password hashing

## Features

- User signup and login
- Bcrypt password hashing with an eight-character minimum
- Email verification with a six-digit code
- Password reset via emailed link
- Protected authenticated route
- HTTP-only JWT cookie sessions
- Responsive React interface

## Prerequisites

- Node.js 20 or newer
- A MongoDB database
- A Resend API key
- Optional: a custom `CLIENT_URL` for password reset links

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create the local environment file:

   ```bash
   cp .env.example .env
   ```

3. Configure `.env`:

   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/mern-auth
   JWT_SECRET=replace-with-a-long-random-secret
   RESEND_API_KEY=re_your_key
   CLIENT_URL=http://localhost:5173
   PORT=3000
   NODE_ENV=development
   ```

4. Start MongoDB and run the application:

   ```bash
   npm run dev
   ```

- Frontend: http://localhost:5173
- API: http://localhost:3000

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run frontend and backend in development mode |
| `npm run client` | Run only the Vite frontend |
| `npm run server` | Run only the Express backend |
| `npm run build` | Create a production frontend build |
| `npm start` | Serve the production build and API |

For a production build:

```bash
npm run build
npm start
```

Set `NODE_ENV=production` and provide `MONGO_URI`, `JWT_SECRET`, and `RESEND_API_KEY` in the production environment.

## Authentication API

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/signup` | Create an account |
| `POST` | `/api/auth/login` | Authenticate and set the session cookie |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `POST` | `/api/auth/verify-email` | Verify an email with a six-digit code |
| `POST` | `/api/auth/forgot-password` | Request a password reset link |
| `POST` | `/api/auth/reset-password/:token` | Reset a password |
| `GET` | `/api/auth/check-auth` | Return the authenticated user |
| `GET` | `/api/health` | Check API availability |