<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# School ERP: project rules

## Stack
- Next.js (App Router), JavaScript, Tailwind CSS, src/ directory
- MongoDB Atlas + Mongoose, Route Handlers in src/app/api, Zod validation
- Auth: JWT (jose) in httpOnly cookie, bcrypt password hash
- Files: Vercel Blob (private access for student and employee documents)
- next-intl for languages: en, hi, gu, mr (locale in a cookie, no URL prefix)
- lucide-react for icons

## Roles
admin, teacher, student, parent, staff (staffType: accountant, librarian, receptionist, transport)

## Current phase: BACKEND
- The UI is built with mock data. Replace mocks one module at a time, only when asked.
- Keep the UI design unchanged.
- Pages get data only through src/services/.

## Folders
- src/app/(auth)/login, src/app/{admin,teacher,student,parent,staff}
- src/app/api
- src/components/{ui,forms,tables,layout}
- src/lib (db, auth, permissions), src/models, src/validations, src/server/services
- src/mocks, src/services, src/messages

## Data rules
- Every record has schoolId (except School), createdAt and updatedAt.
- A student's class is stored in Enrollment per academic year, not in Student.
- Money is stored in integer paise and shown as INR.
- Do not delete records; mark them inactive with status.
- Update payment and invoice together in one MongoDB transaction.

## Security rules
- Every protected route handler checks session, role and data ownership. Do not rely on proxy alone.
- A student sees only own data; a parent only linked children; a teacher only assigned classes.
- Salary: admin has full access; teacher and staff see only their own; student and parent have none.
- Validate every input with Zod.
- Never print, hardcode or commit secrets. Keep .env.local in .gitignore.

## UI rules
- Mobile first. Must work at 360px, 768px and 1280px with no page-level horizontal scroll.
- Mobile: bottom nav (max 4 items + "More" drawer). Desktop: collapsible sidebar.
- Tables become stacked cards on mobile.
- Touch targets at least 44px. Inputs at least 16px font.
- Every list has loading, empty and error states.
- No hardcoded UI text: every string goes in all 4 message files.
- Fonts via next/font: Noto Sans, Noto Sans Devanagari, Noto Sans Gujarati.
- Reuse components; never copy-paste a layout per role.

## Working style
- Show a plan first and wait for approval. Do only the current task.
- Run lint and build before saying done.
- Explain to me in Hinglish.
