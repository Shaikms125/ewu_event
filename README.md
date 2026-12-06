# EventHub — CSE412 Lab Exam Project

Online Event Management and Registration System implementing FR-01 through FR-10.

Live deployment: https://eventhub-cse412.onrender.com

Health check: https://eventhub-cse412.onrender.com/api/health

## Local setup

1. Install Node.js 20+ and PostgreSQL.
2. Create a database named `eventhub`.
3. Copy `.env.example` to `.env` and set `DATABASE_URL` and `JWT_SECRET`.
4. Run `npm install`, `npm run db:init`, and `npm run db:seed`.
5. Run `npm start` and open `http://localhost:3000`.

Demo accounts from the seed file use the password `password` (change these before any real deployment).

## Main API routes

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`
- `GET /api/events`, `POST /api/events`, `PATCH/DELETE /api/events/:id`
- `POST /api/events/:id/register`, `GET /api/my-registrations`, `DELETE /api/registrations/:id`
- `GET /api/events/:id/participants`

See [requirements and design](docs/REQUIREMENTS_AND_DESIGN.md), [deployment strategy](DEPLOYMENT_STRATEGY.md), and [AI usage report](docs/AI_USAGE_REPORT.md).
