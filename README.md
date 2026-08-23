# Secure Online Examination System

A minimal, full-stack online examination system built as a web application
security assignment demonstration. The functional scope is deliberately
small — the point of the project is to give every listed security control
(auth, authorization, input validation, IDOR protection, auditing, etc.) a
concrete, working implementation that can be inspected and tested.

## 2. Description

Students log in, browse available exams, take a multiple-choice exam, and
view their own results. Admins log in, create exams and questions, and
review all student results and the security audit log. All scoring and
access-control decisions are made on the backend; the frontend never makes
a security decision by itself.

## 3. Features

**Student**
- Login / logout
- View available exams with question counts and their own past result
- Take an exam and submit answers
- View their own result (and only their own — enforced server-side)

**Admin**
- Login / logout
- Create exams and add multiple-choice questions
- View all exams
- View all student results
- View the security audit log

Not implemented (out of scope by design): email verification, password
reset, payments, social login, notifications, chat, file uploads,
real-time features, question randomization, or complex scheduling.

## 4. Technology Stack

```
React, Vite, React Router, Axios      (frontend)
Node.js, Express.js, Prisma ORM       (backend)
PostgreSQL                            (database)
JWT, bcrypt                           (authentication)
express-validator                     (input validation)
helmet, cors, express-rate-limit      (security middleware)
winston, morgan                       (logging)
```

## 5. Architecture

```
Browser
   |  HTTPS
   v
React (Vite SPA)
   |  HTTPS (JSON over Axios)
   v
Express API
   |
   v
helmet -> cors -> rate limiter
   |
   v
authenticateToken (JWT) -> requireRole -> express-validator
   |
   v
Controller / Service layer
   |
   v
Prisma ORM (parameterized queries only)
   |
   v
PostgreSQL
```

The frontend never talks to PostgreSQL directly. Every write and every
sensitive read passes through the Express API, which is the single point
where authentication, authorization, and validation are enforced.

Backend folder structure:

```
backend/
├── src/
│   ├── controllers/    # request handlers (auth, exam, result, audit, admin)
│   ├── routes/         # route definitions + which middleware guards them
│   ├── middleware/     # auth, error handling, rate limiting
│   ├── validators/     # express-validator rule sets
│   ├── config/         # env loading/validation, Prisma client singleton
│   └── utils/          # logger, audit-log writer
├── prisma/
│   ├── schema.prisma
│   └── seed.js
├── server.js
└── .env.example
```

## 6. Security Controls

| Requirement             | Implementation                                                                 |
|--------------------------|---------------------------------------------------------------------------------|
| Authentication           | JWT, signed server-side, payload limited to `{ userId, role }`                 |
| Password security        | bcrypt, 12 salt rounds, never logged, never returned by any API                |
| Authorization            | `authenticateToken` + `requireRole("ADMIN")` middleware on every protected route |
| Parameter manipulation   | Server-side ownership check on `GET /api/results/:id` (`result.userId === req.user.id`); server-side scoring on submit — client-sent scores are never read |
| Input validation         | `express-validator` on every write endpoint (login, exam, question, submission) |
| SQL injection            | Prisma ORM only — no string-concatenated queries anywhere in the codebase       |
| XSS                      | React's default escaping; `dangerouslySetInnerHTML` is never used              |
| Session management       | JWT with expiration (`JWT_EXPIRES_IN`, default 1h); 401 responses redirect the frontend to `/login` |
| Sensitive data exposure  | `passwordHash` never serialized in any response; `correctOption` only ever returned to ADMIN requests |
| Configuration management | All secrets in `.env` (gitignored); `.env.example` provided with placeholders; server fails fast at startup if `DATABASE_URL`/`JWT_SECRET` are missing |
| Exception management     | Centralized `errorHandler.js` — generic message in responses, no stack traces/SQL/paths leaked |
| Logging                  | winston application logger with a redaction safety net for sensitive keys      |
| Auditing                 | Every security-relevant action persisted to the `AuditLog` Postgres table, viewable at `/admin/audit-logs` |
| Rate limiting             | Strict limiter on `POST /api/auth/login` (default 5 requests / 15 min); looser general API limiter |
| Security headers         | `helmet()` on every response                                                    |
| CORS                      | Locked to `FRONTEND_URL`, never `origin: "*"`                                   |
| HTTPS                     | Expected to be terminated by the hosting platform/reverse proxy in production   |

## 7. Setup Instructions

Prerequisites: Node.js 18+, a running PostgreSQL instance.

```bash
# Backend
cd backend
cp .env.example .env        # then fill in DATABASE_URL and JWT_SECRET
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev                 # http://localhost:5000

# Frontend (separate terminal)
cd frontend
cp .env.example .env        # VITE_API_URL should point at the backend
npm install
npm run dev                 # http://localhost:5173
```

Generate a strong `JWT_SECRET` with, e.g.:

```bash
openssl rand -base64 48
```

## 8. Environment Variables

See `backend/.env.example` and `frontend/.env.example`. Never commit a real
`.env` file — both are already listed in `.gitignore`.

Backend:
```
PORT, NODE_ENV, DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN,
FRONTEND_URL, LOGIN_RATE_LIMIT_WINDOW_MS, LOGIN_RATE_LIMIT_MAX
```

Frontend:
```
VITE_API_URL
```

## 9. Demo Credentials (development/demo only — do not use in production)

| Role    | Email                 | Password        |
|---------|------------------------|------------------|
| Admin   | admin@example.com      | Admin@12345      |
| Student | student1@example.com   | Student@12345    |
| Student | student2@example.com   | Student@12345    |

All seeded passwords are bcrypt-hashed before being written to the
database — the seed script never inserts plaintext.

## 10. Security Testing

Run these against the live API to demonstrate each control:

1. **Authentication** — `POST /api/auth/login` with a wrong password →
   expect `401 Unauthorized`.
2. **Authorization** — log in as a student, call an admin-only endpoint
   (e.g. `GET /api/audit-logs`) → expect `403 Forbidden`.
3. **Parameter manipulation / IDOR** — log in as `student1`, note a
   `resultId` from their own result, then request it as `student2` (or
   vice versa) via `GET /api/results/:id` → expect `403 Forbidden`.
4. **Input validation** — `POST /api/exams/:examId/questions` with
   `"marks": -100` → expect `400 Bad Request`.
5. **SQL injection** — submit `' OR '1'='1` as the login email → login
   still fails normally; Prisma's parameterized queries prevent injection.
6. **XSS** — create a question whose text contains
   `<script>alert('XSS')</script>` → it renders as inert text in the React
   UI, the script does not execute.
7. **Invalid JWT** — call any protected endpoint with a malformed
   `Authorization: Bearer` header → expect `401 Unauthorized`.
8. **Rate limiting** — send more than `LOGIN_RATE_LIMIT_MAX` login requests
   within the configured window → expect `429 Too Many Requests`.
9. **Sensitive data exposure** — inspect any API response: confirm
   `passwordHash`, `JWT_SECRET`, and `DATABASE_URL` never appear, and that
   `correctOption` is absent from exam responses returned to students.
10. **Exception handling** — trigger an unexpected error (e.g. an
    unreachable database) → the client receives
    `{"success": false, "message": "An unexpected error occurred."}` with
    no stack trace or internal detail.

## 11. Deployment URL

_Not deployed as part of this delivery — add your deployed URL here._

## Known Limitations / Honesty Notes

- **Token storage**: the frontend stores the JWT in `localStorage` for
  simplicity, which is readable by any script on the page (an XSS
  vulnerability elsewhere in the app could steal it). A production system
  should instead issue the JWT as an **HttpOnly, Secure, SameSite** cookie
  so client-side JavaScript can never read it directly. This tradeoff is
  intentional and documented rather than silently made — see Rule 13 in
  the assignment brief. **NOT IMPLEMENTED**: HttpOnly-cookie-based auth.
- **HTTPS** is expected to be provided by the deployment platform (e.g. a
  managed host or reverse proxy) — the Node process itself listens on
  plain HTTP, which is normal for an app server sitting behind a
  TLS-terminating proxy or PaaS. **NOT IMPLEMENTED**: in-app TLS termination.
- **Logout** is a client-side token discard plus an audit-log entry, since
  JWTs are stateless; there is no server-side token blacklist/revocation
  list. A stolen token remains valid until it naturally expires
  (`JWT_EXPIRES_IN`). **NOT IMPLEMENTED**: token revocation/blacklisting.
- This build was developed and code-reviewed in a network-restricted
  sandbox where `npx prisma migrate` could not reach Prisma's binary
  engine host, so the live database flow could not be executed end-to-end
  in that environment. The PostgreSQL schema was independently verified by
  applying an equivalent raw-SQL translation of `schema.prisma` to a real
  PostgreSQL 16 instance (succeeded), and the bcrypt/JWT logic used by the
  auth controller was executed and verified directly (correct password
  accepted, wrong password rejected, invalid JWT rejected). Run
  `npx prisma migrate dev` and `npx prisma db seed` yourself in a normal
  environment to bring up the full stack — the code has not been proven
  to run against a live server process end-to-end.
- The frontend was installed and built successfully with
  `npm run build` (Vite) in this environment, confirming there are no
  JSX/import/build errors.
