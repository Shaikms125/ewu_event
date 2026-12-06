# Verification Record

Date: 2026-12-06

## Environment

- Node.js 24.14.1
- Neon PostgreSQL 17 project: `eventhub-cse412`
- Region: `aws-ap-southeast-1`
- Application endpoint tested locally: `http://localhost:3010`

## Checks completed

- `npm run db:init` — schema initialized successfully in Neon.
- `npm run db:seed` — demo organizer, participant, and workshop inserted.
- `GET /api/health` — returned `{"ok":true,"database":"connected"}`.
- `npm test` — 5 validation tests passed.
- `node --check server.js` — passed.
- `node --check public/app.js` — passed.
- `npm audit --omit=dev` — 0 vulnerabilities.
- Frontend smoke check — HTTP 200 and seeded event rendered.

## Browser flow

Using the seeded participant account (`participant@eventhub.test`, password
`password`):

1. Login modal opened with email/password fields.
2. Registration changed the seeded workshop from 40 to 39 seats.
3. Participant dashboard showed a `confirmed` registration.
4. Cancellation changed the registration to `cancelled` and restored 40 seats.

Using the seeded organizer account (`organizer@eventhub.test`, password
`password`):

1. Organizer dashboard displayed the create-event form.
2. Existing events displayed registered count and remaining seats.
3. Participants, Edit, and Delete controls were visible.

## Issue fixed during verification

The modal overlay was visible while it had the `hidden` class because the later
`.modal` CSS rule overrode `.hidden`. This caused the blank overlay in the
provided screenshot and prevented the Log in button from receiving clicks. The
fix is in `public/modal-fix.css`.
