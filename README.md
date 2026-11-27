# COMP229 Assignment 3 — Full-Stack Portfolio

This project uses the Week 6 MERN starter structure with the React portfolio from Assignment 1. It integrates the portfolio frontend and backend, supports JWT authentication and user roles, and provides administrator CRUD screens. Required assignment fields remain the core database records; presentation fields are stored in related collections in the same `Portfolio` database.

## Database collections

| Collection | Assignment core fields | Related data / extensions |
| --- | --- | --- |
| `contacts` | `firstname`, `lastname`, `email` | `contactdetails`: phone and message, linked by `contact` |
| `projects` | `title`, `firstname`, `lastname`, `email`, `completion`, `description` | `projectdetails`: slug, image gallery, technologies, links, case-study content, linked by `project` |
| `qualifications` | `title`, `firstname`, `lastname`, `email`, `completion`, `description` | `qualificationdetails`: date label, institution, and icon, linked by `qualification` |
| `users` | `name`, `email`, password credential, `created`, `updated`, `role` (`user` or `admin`) | Public signup always assigns `user`; passwords are salted `scrypt` hashes, never plaintext |

The server creates these collections when it connects. `npm run seed` adds the current portfolio project and education content to their core and related collections. Seeding can be repeated to update those records.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, npm, and MongoDB local or Atlas.

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to your private MongoDB connection string. The application uses the `Portfolio` database. A local MongoDB default is shown in `.env.example`.
3. Set `JWT_SECRET` to a random secret of at least 32 characters. Configure a private bootstrap administrator using `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 12 characters.
4. From this folder, install and start the application:

   ```powershell
   npm install
   npm run seed
   npm run dev
   ```

The React client is served by Vite (normally `http://localhost:5173`) and proxies `/api` and `/auth` requests to the Express API on port `5000`. The root endpoint is `http://localhost:5000/`. To build the client, run `npm run build`.

The server creates or updates the configured administrator account at startup. Sign in at `/signin` with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your local `.env`; administrators are directed to `/admin`. The configured administrator password is re-applied at server startup, so change it in `.env` to rotate it.

Never commit `.env` or include it in the submission ZIP. `.env.example` contains placeholders only.

## REST API

The core API routes implement list, read-by-ID, create, update, delete-by-ID, and delete-all operations. Single-record operations use JSON request/response bodies.

| Resource | Collection route | Single-record route |
| --- | --- | --- |
| Contacts | `/api/contacts` | `/api/contacts/:id` |
| Projects | `/api/projects` | `/api/projects/:id` |
| Qualifications / education | `/api/qualifications` | `/api/qualifications/:id` |
| Users | `/api/users` | `/api/users/:userId` |

Use `GET`, `POST`, and `DELETE` on each collection route; use `GET`, `PUT`, and `DELETE` on each single-record route. Project case studies can also be fetched from `/api/projects/slug/:slug`. Responses include related client details under `details`.

Contact submissions accept core fields plus `details.phone` and `details.message`. The public contact form submits to `POST /api/contacts/message`; this intake endpoint creates a contact but does not grant access to manage contacts. Project and qualification create/update requests may include their related fields under `details`.

### Roles and authorization

- Sign-up through `POST /auth/signup` or `POST /api/users`; the server always assigns the `user` role and ignores client-supplied roles.
- Sign in with `POST /auth/signin`; the server sets an HTTP-only JWT cookie and returns a user summary including the role. `GET /auth/me` restores the current session, and `POST /auth/signout` clears the cookie.
- Signed-in users can read portfolio content. Only a signed-in `admin` can create, update, or delete contacts, projects, and qualifications. The API checks the role on every write request; hiding buttons in the client is not the security boundary.
- A regular user's attempt to write portfolio content returns `403 Forbidden`. Missing/invalid JWTs return `401 Unauthorized`.
- Bootstrap admin credentials are private environment configuration. Passwords are salted `scrypt` hashes in MongoDB; never commit or share the `.env` file.

### Client routes

- `/signup` and `/signin` provide controlled React account forms.
- `/projects` and `/education` display API-backed portfolio content to visitors.
- `/admin` is restricted to administrators and provides create, edit, and delete forms for contacts, projects, and qualifications.
- The public Contact page uses React state, reports request errors, and stores submissions in MongoDB without exposing the administrator CRUD route.

### Authentication

- `POST /auth/signup` or `POST /api/users` registers a regular user. Send `name`, `email`, and `password` (at least 8 characters).
- `POST /auth/signin` accepts `email` and `password`; the response includes a one-hour JWT and sets an HTTP-only cookie.
- `GET /auth/me` returns the signed-in user and role, or JSON `null` when no session exists.
- `GET /auth/signout` or `POST /auth/signout` clears the cookie. A bearer token remains valid until its one-hour expiry.
- `GET /api/users` requires a JWT. `GET /api/users/:userId` requires a JWT and is limited to the signed-in user. Updating/deleting user accounts requires the Admin role.
- All contact, project, and qualification write routes require a JWT and the `admin` role. Their read routes remain available to visitors.
- Send the JWT as `Authorization: Bearer <token>` when testing with Postman. User-list deletion additionally requires `x-confirm-delete-all: true`.

Example user registration:

```json
{
  "name": "Portfolio Student",
  "email": "student@example.com",
  "password": "replace-with-a-long-password"
}
```

The Postman collection in `requests/Portfolio API.postman_collection.json` includes CRUD and authentication calls. Set `baseUrl` to `http://localhost:5000`. Set the `adminEmail` and `adminPassword` variables privately in Postman from your local `.env` before running the Admin CRUD requests; never export those values with the collection. IDs and JWTs are saved to the collection during tests. Collection-level delete-all requests are disabled by default because they erase data. Only enable them when testing against a disposable database.

## Assignment submission checklist

- [ ] Export the completed project as a `.zip` archive (not `.rar`); include this README, `client`, `server`, `config`, `.env.example`, package manifests, and lockfile.
- [ ] Exclude `.env`, credentials, `node_modules`, and generated `client/dist`.
- [ ] Add the GitHub repository link to the submission.
- [ ] Create a Word document with screenshots showing:
  - [ ] MongoDB `Portfolio` database and required `contacts`, `projects`, `qualifications`, and `users` collections.
  - [ ] The API/server running in the browser or terminal.
  - [ ] The successful MongoDB connection in the server console.
  - [ ] Postman/Thunder Client tests for each resource’s CRUD endpoints.
  - [ ] User and Admin sign-in, sign-up, role-specific route access, denied User write attempts, and successful Admin CRUD.
  - [ ] Admin dashboard forms for contacts, projects, and qualifications, plus the public contact submission.
- [ ] Verify `npm install`, `npm test`, `npm run build`, User/Admin permissions, the seeded client pages, and all Admin CRUD forms against your configured MongoDB before archiving.
- [ ] Keep the existing Assignment 1 live site unchanged for now; deployment can be planned after the assignment submission is complete.
