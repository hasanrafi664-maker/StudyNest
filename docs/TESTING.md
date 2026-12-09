# StudyNest test plan

Run the API and frontend locally, then verify the following workflows manually.

| ID | Test | Expected result |
|---|---|---|
| T01 | Register with valid details | Account is created and dashboard opens |
| T02 | Register with an existing email | API returns a conflict message |
| T03 | Login with wrong password | Login is rejected |
| T04 | Open protected API without token | API returns 401 |
| T05 | Create course with name and semester | Course appears on dashboard |
| T06 | Create a note inside a course | Note opens in editor |
| T07 | Type English and Bangla text | Both scripts remain in the note |
| T08 | Pause typing for about one second | Autosave status changes to saved |
| T09 | Search by a word in note content | Matching note appears |
| T10 | Filter notes by tag | Only matching notes appear |
| T11 | Create assignment/exam deadline | Task appears in deadline list |
| T12 | Mark task complete | Task status and visual state update |
| T13 | Upload PDF, PNG, JPG or WebP | Attachment appears on the note |
| T14 | Upload unsupported file type | API rejects the upload |
| T15 | Share note with an existing user as view | Recipient can read but cannot edit |
| T16 | Share note with an existing user as edit | Recipient can edit the note |
| T17 | Revoke a classmate's access | Shared note is no longer accessible |
| T18 | Print/export note | Browser print dialog can save a PDF |
| T19 | Use app at mobile viewport width | Navigation, cards and editor adapt to screen |
| T20 | Try to access another user's private course | API returns not found/forbidden |

## Suggested evaluation criteria

- Functional correctness: all committed user workflows complete successfully.
- Authorization: ownership and view/edit permissions are enforced by the API, not only by the UI.
- Usability: a student can create a course, write a bilingual note, add a deadline and share a note without guidance.
- Reliability: autosave does not lose content during normal use; validation errors are displayed clearly.
- Responsiveness: core workflows remain usable on laptop and mobile browser widths.
