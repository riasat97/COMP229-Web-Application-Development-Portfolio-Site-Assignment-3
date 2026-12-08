# COMP229 Assignment 4 — Portfolio Application

## Overview

A full-stack portfolio application built on the existing COMP229 portfolio. The React client and Express API work together with MongoDB; MongoDB Atlas is the planned cloud database. The application is production-ready locally, but it has **not** been deployed.

## Technology

- React, React Router, and Vite
- Node.js and Express 5
- MongoDB with Mongoose
- JWT authentication using HTTP-only cookies
- Node.js test runner, Vitest, React Testing Library, and Cypress

## Features

- Public Home, About, Projects, project-detail, Education, Services, and Contact pages.
- User registration and sign-in; the server assigns new accounts the `user` role.
- Role-protected Admin dashboard. Admins can create, view, update, and delete Contacts, Projects, and Qualifications; API authorization enforces these permissions.
- Public contact submissions saved to MongoDB.
- Related detail collections for portfolio presentation fields alongside the assignment's core records.

## Local setup

Requirements: Node.js 20.19+ or 22.12+, npm, and MongoDB.

1. Install dependencies from the repository root:

   ```sh
   npm ci
   ```

2. Copy `.env.example` to `.env` and configure these variable **names** privately:

   ```text
   NODE_ENV
   PORT
   MONGODB_URI
   JWT_SECRET
   ADMIN_NAME
   ADMIN_EMAIL
   ADMIN_PASSWORD
   ```

   Do not commit `.env` or share its values. The application uses the `Portfolio` database. `npm run seed` is optional for local development and must not be run against production.

3. Start the development client and API:

   ```sh
   npm run dev
   ```

The client uses Vite and proxies `/api` and `/auth` to Express. In production, Express serves the built React app and API from one origin. Build before starting the production server, and set `NODE_ENV` to production:

```sh
npm run build
npm start
```

## Tests and performance

Latest verified local results:

- `npm test` — 10 backend tests and 6 React unit tests passed.
- `npm run test:e2e` — 7 Cypress end-to-end tests passed.
- `npm run build` — production build succeeded.
- `npm audit --no-fund` — 0 vulnerabilities.

The Cypress runner starts a temporary MongoDB instance in a unique temporary directory and uses disposable credentials. It does not read the project's `.env`, seed the portfolio database, or delete existing portfolio data. It requires a local `mongod` executable. Cypress screenshots and videos are generated locally and excluded from Git.

Five production-build pages (Home, Projects, Education, Contact, and Admin) each scored **100 Performance and 100 Accessibility** in local desktop Lighthouse testing. The Projects page's CLS improved from **0.1006 to 0**. Detailed Lighthouse reports and screenshots are retained locally in `Phase3_Performance/`; generated screenshots are excluded from Git.

## Render deployment plan

The planned architecture is one Render Web Service serving the React/Vite build and Express API, connected to MongoDB Atlas. The verified service commands are:

```sh
npm ci && npm run build
npm start
```

Configure the required environment variables privately in Render. The service uses Render's `PORT`, production HTTPS cookies, and `/api/health` for its health endpoint. Seeding is blocked in production; normal startup does not overwrite existing portfolio records or an existing Admin account.

- **Deployed URL:** PENDING — no cloud deployment has happened.
- **CI/CD demonstration:** PENDING — complete after the initial deployment in a separate branch, then merge and verify the live update.
- **Cypress Studio AI evidence:** PENDING — no AI-assisted Studio recording has been performed.

## Assignment 4 deliverables

- React unit-test and Cypress E2E source, configurations, and verified local results.
- Before/after Lighthouse evidence and documented performance improvements.
- Production-ready single-origin hosting configuration and deployment instructions; live deployment evidence remains pending.
- CI/CD branch, merge, live-update verification, and screenshots remain pending until deployment and the demonstration are completed.
