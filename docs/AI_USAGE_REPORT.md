# AI Usage Report Template

## Tool used

OpenAI Codex was used as an AI-based development assistant.

## Representative prompts

1. Design a full-stack event management system that satisfies the CSE412 lab exam requirements.
2. Implement an Express API with authentication, event CRUD, registration, cancellation, and capacity protection.
3. Create a PostgreSQL schema with primary keys, foreign keys, constraints, and seed data.
4. Build a responsive HTML/CSS/JavaScript interface for event browsing, login, event creation, and registration.
5. Prepare a free deployment strategy and local fallback instructions.

## Assisted tasks

- Initial project structure and API route design.
- SQL schema and seed data draft.
- Frontend layout and client-side API integration.
- Requirements and UML/DFD/ERD documentation.
- Deployment documentation.

## Human review and modifications

The generated code must be reviewed by the student. Important modifications include verifying database ownership checks, adding a transaction and row lock for the final-seat race condition, checking input validation, and testing registration cancellation.

## Limitations encountered

- AI-generated code can assume a database is available without proving connectivity.
- UI and API code can drift if endpoint names or response shapes are changed independently.
- Deployment free-tier policies can change and must be rechecked before submission.

## Verification approach

Run the application locally, initialize and seed the database, exercise the participant and organizer flows, verify the full-capacity rejection and cancellation seat release, check `/api/health`, and inspect the final ZIP for secrets and missing files.
