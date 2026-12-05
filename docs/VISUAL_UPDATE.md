# StudyFlow Studio visual update

This version starts from Archive(2).zip. The original upload was left intact. Existing server routes, planning rules, reminders, task progress, focus persistence, and Moss reward logic are retained.

The home screen now prioritizes an actual task and its next unchecked step. A compact time/energy control replaces the oversized introductory form; current tasks and progress sit alongside a smaller Moss panel. Navigation uses a consistent set of local SVG icons. Greetings use Georgia, while controls use the operating system's sans-serif font: no external font or animation service is required.

Task actions are grouped in a native details menu. Completion and step toggles remain directly available. Focus shows a circular timer driven by the existing server-backed session. The optional four-screen tour has Back, Skip, Escape, focus containment, and a return to the invoking control. It does not block returning users.

The SQLite database in the upload is included with accounts, tasks, preferences, workspace state and rewards preserved. The write-ahead log was consolidated before packaging. Login sessions were cleared in this copy, so sign in again. If you edited tasks in another local project after sending this upload, those newer local changes are outside this ZIP.

For a class presentation, use a synthetic demonstration account. The local database is private project data and should not be committed to a public repository.
