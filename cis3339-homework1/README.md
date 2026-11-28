# CIS 3339 Homework 1: Student Management System

A full-stack Vue 3 and MongoDB application for managing students, courses, and course enrollments.

## Requirements

- Node.js 18 or newer
- npm
- MongoDB Community Edition running locally
- A modern browser

## Environment

The repository includes `backend/.env`:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
```

No MongoDB credentials or cloud database are required. The backend creates the database, collections, schemas, and unique indexes during startup.

## Install MongoDB and start the local service

Install MongoDB Community Edition for Windows, start MongoDB so it listens on `127.0.0.1:27017`, and verify it is running. For example, if installed as a Windows service:

```powershell
Get-Service MongoDB
Start-Service MongoDB
```

The exact service name may vary by MongoDB installation.

## Install dependencies

From the repository root:

```powershell
npm run install:all
```

This installs the Vue frontend and Express backend dependencies.

## Production build

From the repository root:

```powershell
npm run build
```

The command creates the production assets in `frontend/dist`.

## Start the application

From the repository root:

```powershell
npm start
```

Open **http://localhost:3000**. Express serves the built Vue application and REST API from this URL.

## Development commands

Start MongoDB, then run the backend:

```powershell
cd backend
npm start
```

In a second terminal, run the Vite development server:

```powershell
cd frontend
npm run dev
```

Vite runs at the URL printed in the terminal and proxies `/api` requests to port 3000.

## Features

- Vue 3 Composition API with reusable components
- Vue Router navigation for students, courses, and enrollments
- Pinia shared application state
- Student add, search, list, and cascading delete
- Course add, list, and cascading delete
- Enrollment creation and course roster display
- MongoDB persistence with Mongoose
- Duplicate, validation, and not-found error handling
- Responsive, accessible interface

## API

- `GET /api/students?search=...`
- `POST /api/students`
- `DELETE /api/students/:id`
- `GET /api/courses`
- `POST /api/courses`
- `DELETE /api/courses/:id`
- `GET /api/enrollments?courseId=...`
- `POST /api/enrollments`
- `GET /api/health`
