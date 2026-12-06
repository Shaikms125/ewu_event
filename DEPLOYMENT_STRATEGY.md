# Free Deployment Strategy

## Selected architecture

The verified live deployment is available at https://eventhub-cse412.onrender.com.
The health endpoint is https://eventhub-cse412.onrender.com/api/health and returns
`{"ok":true,"database":"connected"}`.

The application will be deployed as a single Node.js service:

```text
Browser -> Render Free Web Service (Express API + built React frontend)
                                      |
                                      v
                              Neon Free PostgreSQL
```

This is appropriate for the lab demonstration because it gives one public URL,
keeps the frontend and backend on the same origin, and avoids unnecessary CORS
configuration.

## Why these services

- **Render Free Web Service:** supports Node.js web services and can deploy from
  a Git repository. The free instance can sleep after inactivity, so the first
  request after a quiet period may be slow.
- **Neon Free PostgreSQL:** provides a hosted PostgreSQL database with a free
  tier suitable for a small academic application. The database connection URL
  will be supplied through the `DATABASE_URL` environment variable.
- **GitHub:** stores the project repository and triggers deployments from the
  main branch.

Render's free PostgreSQL offering is intentionally not selected because its
free database has a limited lifetime. Vercel Hobby is also not the primary
choice because its current terms restrict the plan to personal/non-commercial
use, while this project is being submitted as a course application.

## Deployment steps

1. Create a Neon PostgreSQL project and copy its pooled connection string.
2. Create a GitHub repository and push this project.
3. In Render, create a **Web Service** connected to the GitHub repository.
4. Use the build command `npm install && npm run build`.
5. Use the start command `npm start`.
6. Add `DATABASE_URL` and `SESSION_SECRET` in Render Environment Variables.
7. Run the migration/seed command once using the Render shell or a release step.
8. Open the generated Render URL and demonstrate registration, event creation,
   capacity limits, confirmation, and cancellation.

## Important limitations

- The Render service may sleep when idle and then require a cold start.
- The free database and hosting tiers are intended for demonstration, not
  production use.
- Credentials must remain in platform environment variables and must not be
  committed to Git or included in the ZIP.

## Local fallback

The ZIP will include a complete local deployment path using Node.js and a local
PostgreSQL database, plus a sample `.env.example`. This satisfies the exam's
local deployment option if an external provider is unavailable during marking.
