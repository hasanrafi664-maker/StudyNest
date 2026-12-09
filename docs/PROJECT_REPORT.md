# StudyNest - Mini Project Report

## 1. Introduction

StudyNest is a course-centered note-taking and study collaboration platform designed for university students. It brings course notebooks, bilingual notes, study materials, assignment/exam deadlines and controlled note sharing into one responsive web application.

## 2. Problem statement

Students often keep lecture notes, course files, task deadlines and shared study materials in separate applications or folders. This makes it harder to find relevant information, maintain a course-based structure and collaborate with classmates. Students may also mix Bangla and English while studying, so searching across both languages is an important usability requirement.

## 3. Objectives

- Provide a digital notebook for each course and semester.
- Support writing and searching notes in Bangla and English.
- Help students track assignment and examination deadlines.
- Allow controlled sharing of notes with view or edit permission.
- Build and evaluate a working prototype using a modern web stack.

## 4. Scope and features

### Committed prototype features

1. User registration and login.
2. Course-based notebooks organized by semester.
3. Notes with title, content and tags.
4. Search by title/content and filter by course/tag.
5. Assignment/exam checklist tasks with due dates and completion status.
6. PDF and image attachments on notes.
7. Sharing with view/edit permissions.
8. Debounced autosave.
9. Responsive browser interface.
10. Print-friendly note export to PDF.

### Stretch goals not implemented

Advanced OCR for lecture images, real-time collaborative editing, cross-device offline synchronization, audio timestamp linking and DOCX export.

## 5. System architecture

The system uses a React single-page application connected to a Node.js/Express REST API. The API authenticates users with JWT, hashes passwords with bcrypt and stores application records in MongoDB through Mongoose. File attachments are stored on the backend disk and served only after the API verifies access to the associated note.

```mermaid
flowchart LR
  U[Student browser] --> FE[React + Vite frontend]
  FE -->|HTTPS / JSON + JWT| API[Express REST API]
  API --> AUTH[JWT authentication]
  API --> DB[(MongoDB)]
  API --> FS[Private local uploads]
```

## 6. Technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React + Vite | User interface and client-side routing |
| Styling | Responsive CSS | Desktop and mobile layouts |
| Backend | Node.js + Express | REST API and business rules |
| Database | MongoDB + Mongoose | Users, courses, notes and tasks |
| Authentication | JWT + bcryptjs | Session tokens and password hashing |
| Attachments | Multer + local disk | PDF and image uploads |
| Version control | Git + GitHub | Team collaboration and change history |
| Deployment target | Vercel + Render | Frontend and backend hosting |

## 7. Main modules

### 7.1 Authentication module

Students can register and log in. Passwords are hashed before storage. Protected endpoints require a valid bearer token.

### 7.2 Course notebook module

A student creates a course with a semester and optional description. Notes are associated with a course and displayed in that course notebook.

### 7.3 Note module

Each note stores a title, text content, tags, attachments and sharing permissions. The content field supports Unicode, including Bangla and English characters. Autosave sends changes after the student pauses typing.

### 7.4 Search module

Students can search note titles and content and filter by course, tag or last-updated date range. MongoDB text is matched using case-insensitive regular expressions, which can match Bangla and English Unicode text.

### 7.5 Deadline module

Tasks are associated with a course and can be categorized as assignment, exam or other. Each task has a due date and completion status. The dashboard labels overdue, due-today, upcoming and completed tasks.

### 7.6 Sharing module

A note owner can share a note with an existing StudyNest account. The owner selects view or edit permission. The API checks the permission on every note read, update and attachment operation.

### 7.7 Attachment and export module

The prototype accepts PDF, JPEG, PNG and WebP files, with a configurable 10 MB default limit. The note editor offers browser printing so a student can save the note as PDF.

## 8. Database design

### User

- `_id`: unique identifier
- `name`: student's display name
- `email`: unique login and sharing address
- `passwordHash`: bcrypt password hash
- `createdAt`, `updatedAt`: timestamps

### Course

- `_id`: unique identifier
- `owner`: reference to User
- `name`: course name
- `semester`: semester label
- `description`: optional course description
- timestamps

### Note

- `_id`: unique identifier
- `owner`: reference to User
- `course`: reference to Course
- `title`: note title
- `content`: Unicode text content
- `tags`: array of strings
- `attachments`: original name, stored filename, MIME type and size
- `shares`: user reference and permission (`view` or `edit`)
- timestamps

### Task

- `_id`: unique identifier
- `owner`: reference to User
- `course`: reference to Course
- `note`: optional reference to Note
- `title`: task title
- `kind`: assignment, exam or other
- `dueDate`: deadline
- `completed`: completion status
- timestamps

## 9. Core use cases

1. Student registers or logs in.
2. Student creates a course notebook for a semester.
3. Student creates a note and writes mixed Bangla/English content.
4. Student adds tags and attaches a lecture PDF or image.
5. Student searches notes by title or content.
6. Student adds an assignment or exam deadline.
7. Student shares a note with a classmate using view/edit permission.
8. Student exports a note through the browser print dialog.

## 10. Security and validation

- Passwords are hashed with bcryptjs.
- API routes use JWT authentication.
- Course and task access is restricted to their owner.
- Note access is restricted to the owner and explicitly shared users.
- View-only collaborators cannot update note content or attachments.
- Only PDF and common image MIME types are accepted for attachments.
- File size is limited by configuration.
- Helmet, CORS and login rate limiting are enabled.

## 11. Testing and evaluation

The test plan in `TESTING.md` covers authentication, course creation, bilingual notes, search, deadlines, attachments, sharing permissions, export and responsive layouts. Testing should include both positive and negative authorization cases, especially ensuring that a view-only collaborator cannot modify a note.

## 12. Six-week development plan

| Week | Activities | Deliverable |
|---|---|---|
| 1 | Finalize requirements, use cases, wireframes and database design | Approved scope and schema |
| 2 | Set up React, Express and MongoDB connection | Project skeleton |
| 3 | Implement login, courses and CRUD notes | Core note workflow |
| 4 | Add search, tags, deadlines and attachments | Study organization features |
| 5 | Implement sharing permissions and responsive UI | Integrated prototype |
| 6 | Testing, bug fixing, deployment and documentation | Demo-ready application |

## 13. Limitations and future work

The prototype uses local disk for attachments, so production deployment requires persistent storage or object storage. It does not provide real-time multi-user editing, offline synchronization, OCR, audio timestamp links, DOCX export, email reminders or password reset. These can be added in future iterations.

## 14. Conclusion

StudyNest demonstrates how course-based notes, bilingual writing, deadlines, lecture attachments and controlled sharing can be combined in one student-focused workspace. The prototype prioritizes the core workflows and permission checks while keeping advanced collaboration and automation features as future enhancements.
