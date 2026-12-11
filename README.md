# Student Notes Sharing Platform

A full-stack student resource-sharing application built with React, Node.js, Express and MongoDB.

## Features
- Student registration and login (JWT + bcrypt)
- Upload PDF, DOC, DOCX, PPT and PPTX notes
- Browse, search and filter notes by subject, semester and department
- Download notes
- Manage your own uploads
- Student profile
- Admin dashboard for reviewing and deleting notes
- Responsive interface

## Requirements
- Node.js 18 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- npm

## Setup

1. Extract the ZIP.
2. Open a terminal in the extracted `student-notes-sharing-platform` folder.
3. Install the root helper dependency:

   ```bash
   npm install
   ```

4. Install frontend and backend dependencies:

   ```bash
   npm run install:all
   ```

5. Configure the backend:

   - Copy `server/.env.example` to `server/.env`.
   - Set `MONGO_URI` to your MongoDB connection string.
   - Change `JWT_SECRET` to a long random secret.
   - Set `CLIENT_URL=http://localhost:5173`.
   - To make an admin account, set `ADMIN_EMAIL` to the email you will register with.

6. Start MongoDB if using a local database.
7. Start both apps:

   ```bash
   npm run dev
   ```

8. Open `http://localhost:5173`.

Backend API runs at `http://localhost:5000`.

## Admin access
Register using the exact email configured in `ADMIN_EMAIL`. That account receives the `admin` role when it registers. Keep this email private and do not expose admin credentials.

## Upload storage
Uploaded files are stored in `server/uploads`. MongoDB stores note metadata and the file path. For production, use a managed file-storage service such as Cloudinary or S3 and configure authentication, file scanning, backups and HTTPS.

## Important notes
- This is an educational starter project. Before public deployment, add email verification, password reset, rate limiting, stronger validation, malware scanning, moderation workflows and cloud file storage.
- Only upload materials you have permission to share.
- Never commit `.env` or real secrets to source control.
