# StudyNest

A course-centered note-taking and study collaboration platform for university students.

## Technology stack

- Frontend: React + Vite
- Backend: Node.js + Express.js
- Database: MongoDB + Mongoose
- Authentication: JWT + bcryptjs
- File attachments: local disk storage through Multer
- Deployment targets: Vercel (frontend) and Render (backend)

## Implemented features

- Student registration, login and protected API routes
- Course notebooks organized by semester
- Notes with Bangla and English text support
- Search by note title/content and filters by course/tag
- Assignment and exam tasks with due dates and completion status
- PDF and image attachments on notes
- Note sharing with view or edit permission
- Debounced autosave for note title, content and tags
- Responsive dashboard and note editor
- Print-friendly PDF export (use the browser's Print > Save as PDF)

## Not included in the first prototype

Advanced OCR, real-time collaborative editing, cross-device offline sync, audio timestamp linking and DOCX export are stretch goals from the proposal and are not part of this implementation.

## Requirements

- Node.js 18 or newer
- npm 9 or newer
- MongoDB local instance or MongoDB Atlas database

## Run locally

1. Extract the project ZIP and open the `studynest-project` folder in VS Code.
2. Open a terminal in the project root.
3. Install root-level tools and both applications:

   ```bash
   npm install
   npm run install:all
   ```

4. Create the backend environment file:

   ```bash
   cp server/.env.example server/.env
   ```

5. Edit `server/.env` and set a MongoDB connection string and a long random JWT secret.
6. Start both applications:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:5173`.

The API runs at `http://localhost:5000` and its health endpoint is `http://localhost:5000/api/health`.

## Optional demo data

After setting `server/.env` and ensuring MongoDB is running:

```bash
npm run seed
```

Demo login:

- Email: `demo@studynest.local`
- Password: `StudyNest@123`

Change or remove this demo account before deploying a public instance.

## Run each part separately

Backend:

```bash
cd server
npm install
npm run dev
```

Frontend, in another terminal:

```bash
cd client
npm install
npm run dev
```

## Environment variables

See `server/.env.example` and `client/.env.example`.

## Deployment overview

### Backend on Render

- Create a Web Service from the repository.
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Add `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` and `NODE_ENV=production` environment variables.
- Attach a persistent disk mounted at `/opt/render/project/src/uploads` if local file attachments must survive deployments. For production, object storage is preferable.

### Frontend on Vercel

- Import the repository.
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` to the deployed backend API URL, ending in `/api`.
- The included `client/vercel.json` supports client-side route fallback.

## Important production notes

This is a course prototype, not a security-audited production service. Before real deployment, use HTTPS, a strong unique JWT secret, a managed private object store for attachments, database backups, email verification/password reset, stronger validation, monitoring and a formal privacy policy. JWT is stored in browser localStorage in this prototype. Uploaded files are limited to PDF and common image formats and have a 10 MB per-file limit.

## Project structure

```text
studynest-project/
  client/                 React + Vite application
  server/                 Express API and MongoDB models
  docs/                   API, testing and project report
  package.json            Root convenience scripts
  render.yaml             Render deployment blueprint
```

## Super Admin setup

The Super Admin area is available at `/admin/login`. Public registration always creates a `student`; it never accepts a role from the browser.

To create the first Super Admin safely:

1. Open `server/.env` (never commit or share this file).
2. Add `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL`, and a unique `SUPER_ADMIN_PASSWORD` (at least 12 characters).
3. From the project root run `npm run admin:create` (on Windows PowerShell, `npm.cmd run admin:create`).
4. After the command reports success, remove `SUPER_ADMIN_PASSWORD` from `server/.env` and save the file.
5. Open `http://localhost:5173/admin/login` and sign in with the email/password you configured.

The script refuses to promote an existing account. This prevents accidental privilege escalation. Choose a new, dedicated admin email. Admin APIs are protected by server-side role checks. Student accounts remain students and the existing student routes and data are preserved.

Admin pages currently provide platform overview, student search/status controls, and read-only course and note inventories. Student suspension blocks future login and invalidates access on the next authenticated API request. Admin accounts are not exposed in the student management list.
