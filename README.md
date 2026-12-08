# COMP229 Assignment 4 — Portfolio Application (Final Release)

## Overview

A completed full-stack portfolio application built on the existing COMP229 portfolio. The React/Vite frontend and Node.js/Express backend use MongoDB Atlas for the deployed cloud database. Assignment 4 testing, performance optimization, deployment, and CI/CD demonstration are complete.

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

Requirements: Node.js 20.19+ or 22.12+, npm, and MongoDB for local development. The deployed application uses MongoDB Atlas.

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

   Do not commit `.env` or share its values. The local example uses the `Portfolio` database. `npm run seed` is optional for local development only and must not be run against production.

3. Start the development client and API:

   ```sh
   npm run dev
   ```

The client uses Vite and proxies `/api` and `/auth` to Express. In production, Express serves the built React app and API from one origin. Build before starting the production server, and set `NODE_ENV` to production:

```sh
npm run build
npm start
```

## Testing and performance

- `npm test` — all 16 unit tests passed (10 backend and 6 React).
- `npm run test:e2e` — all 7 Cypress end-to-end tests passed, including public navigation, authorization, and CRUD workflows.
- `npm run build` — production build succeeded.
- `npm audit --no-fund` — zero vulnerabilities were reported during verification.

The Cypress runner uses an isolated, disposable MongoDB instance and test credentials. It does not read `.env`, seed the portfolio database, or delete existing portfolio data, and requires a local `mongod` executable. Cypress screenshots and a video recording were generated. The Cypress Studio navigation test was completed with manual assertions; AI-generated assertions are not claimed.

Production desktop Lighthouse audits for Home, Projects, Education, Contact, and Admin each scored **100 Performance and 100 Accessibility**. Projects CLS improved from **0.1006 to 0** in the measured test. Lighthouse reports and screenshots were captured as Assignment 4 evidence.

## Production deployment

The application is deployed on Render Free as one Web Service serving the React/Vite build and Express API, connected to MongoDB Atlas. The service commands are:

```sh
npm ci && npm run build
npm start
```

Configure environment-variable names and values privately in Render. The service uses Render's `PORT`, production HTTPS cookies, and `/api/health` as its health endpoint. Seeding is blocked in production; normal startup does not overwrite existing portfolio records or an existing Admin account.

- **Live website:** [https://riasatraihan.onrender.com](https://riasatraihan.onrender.com)
- **GitHub repository:** [COMP229-Web-Application-Development-Portfolio-Site-Assignment-3](https://github.com/riasat97/COMP229-Web-Application-Development-Portfolio-Site-Assignment-3)

Render Free may put the service to sleep after inactivity, so the first request after a quiet period can have a cold start and take longer to respond.

## CI/CD demonstration

The CI/CD demonstration is complete. The homepage update was developed on the `assignment4-cicd-demo` branch, reviewed and merged into `main` through [GitHub PR #1](https://github.com/riasat97/COMP229-Web-Application-Development-Portfolio-Site-Assignment-3/pull/1), and triggered an automatic Render deployment. Before-and-after homepage screenshots were captured.

## Assignment 4 deliverables

- React unit tests and Cypress E2E tests with recorded results, screenshots, and video.
- Before-and-after Lighthouse results documenting the measured performance and accessibility improvements.
- Live Render deployment backed by MongoDB Atlas.
- Completed CI/CD branch, pull request, merge to `main`, automatic deployment, and before/after homepage evidence.
