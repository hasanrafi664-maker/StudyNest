# StudyNest API reference

Base URL: `http://localhost:5000/api`

All routes except registration, login and health require `Authorization: Bearer <token>`.
Responses are JSON. IDs are MongoDB ObjectIds.

## Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create account with name, email, password |
| POST | `/auth/login` | Login and receive JWT |
| GET | `/auth/me` | Get current account |

## Courses

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/courses` | List current user's courses |
| POST | `/courses` | Create course (`name`, `semester`, optional `description`) |
| GET | `/courses/:id` | Get owned course |
| PATCH | `/courses/:id` | Update course |
| DELETE | `/courses/:id` | Delete course and its owned notes/tasks |

## Notes

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/notes?q=&courseId=&tag=&updatedFrom=&updatedTo=` | Search accessible notes and apply filters |
| POST | `/notes` | Create note (`courseId`, optional `title`) |
| GET | `/notes/:id` | Read owned or shared note |
| PATCH | `/notes/:id` | Update title/content/tags; owner or edit permission required |
| DELETE | `/notes/:id` | Delete note; owner only |
| POST | `/notes/:id/share` | Share with existing user (`email`, `permission=view|edit`) |
| DELETE | `/notes/:id/share/:userId` | Revoke access; owner only |
| POST | `/notes/:id/attachments` | Upload one PDF/image using multipart field `file` |
| GET | `/notes/:id/attachments/:filename` | Download/view attachment after note access check |
| DELETE | `/notes/:id/attachments/:attachmentId` | Remove attachment; owner or edit permission |

Allowed attachments: PDF, JPEG, PNG and WebP. Default maximum size: 10 MB.

## Tasks

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/tasks?courseId=` | List current user's tasks |
| POST | `/tasks` | Create task (`title`, `courseId`, `dueDate`, optional `kind`, `noteId`) |
| PATCH | `/tasks/:id` | Update title, due date, kind or completed status |
| DELETE | `/tasks/:id` | Delete task |

Task `kind` is `assignment`, `exam` or `other`.
