# COMP229 Assignment 2 — Portfolio API

This project uses the Week 6 MERN starter structure with the React portfolio from Assignment 1. The required assignment fields remain the core database records. Presentation and contact-form fields that do not belong to those core schemas are stored in related collections in the same `Portfolio` database.

## Database collections

| Collection | Assignment core fields | Related client-only fields |
| --- | --- | --- |
| `contacts` | `firstname`, `lastname`, `email` | `contactdetails`: phone and message, linked by `contact` |
| `projects` | `title`, `firstname`, `lastname`, `email`, `completion`, `description` | `projectdetails`: slug, image gallery, technologies, links, case-study content, linked by `project` |
| `qualifications` | `title`, `firstname`, `lastname`, `email`, `completion`, `description` | `qualificationdetails`: date label, institution, and icon, linked by `qualification` |
| `users` | `name`, `email`, password credential, `created`, `updated` | Passwords are stored as salted `scrypt` hashes, never as plaintext |

The server creates these collections when it connects. `npm run seed` adds the current portfolio project and education content to their core and related collections. Seeding can be repeated to update those records.

## Run locally

Requirements: Node.js 20.19+ or 22.12+, npm, and MongoDB local or Atlas.

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to your private MongoDB connection string. The application uses the `Portfolio` database. A local MongoDB default is shown in `.env.example`.
3. Replace `JWT_SECRET` with a random secret of at least 32 characters.
4. From this folder, install and start the application:

   ```powershell
   npm install
   npm run seed
   npm run dev
   ```

The React client is served by Vite (normally `http://localhost:5173`) and proxies `/api` and `/auth` requests to the Express API on port `5000`. The root endpoint is `http://localhost:5000/`. To build the client, run `npm run build`.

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

Contact submissions accept core fields plus `details.phone` and `details.message`. Project and qualification create/update requests may include their related fields under `details`.

### Authentication

- `POST /api/users` registers a user. Send `name`, `email`, and `password` (at least 8 characters).
- `POST /auth/signin` accepts `email` and `password`; the response includes a one-hour JWT and sets an HTTP-only cookie.
- `GET /auth/signout` or `POST /auth/signout` clears the cookie. A bearer token remains valid until its one-hour expiry.
- `GET /api/users`, `GET /api/users/:userId`, `PUT /api/users/:userId`, and `DELETE /api/users/:userId` require a JWT. Single-user access is limited to the signed-in user.
- Send the JWT as `Authorization: Bearer <token>` when testing with Postman. User-list deletion additionally requires `x-confirm-delete-all: true`.

Example user registration:

```json
{
  "name": "Portfolio Student",
  "email": "student@example.com",
  "password": "replace-with-a-long-password"
}
```

The Postman collection in `requests/Portfolio API.postman_collection.json` includes the core CRUD and authentication calls. Set its `baseUrl` to `http://localhost:5000`, then run the requests in order; IDs and the JWT are saved to the active Postman environment. Collection-level delete-all requests are disabled by default because they erase data. Only enable them when testing against a disposable database.

## Assignment submission checklist

- [ ] Export the completed project as a `.zip` archive (not `.rar`); include this README, `client`, `server`, `config`, `.env.example`, package manifests, and lockfile.
- [ ] Exclude `.env`, credentials, `node_modules`, and generated `client/dist`.
- [ ] Add the GitHub repository link to the submission.
- [ ] Create a Word document with screenshots showing:
  - [ ] MongoDB `Portfolio` database and required `contacts`, `projects`, `qualifications`, and `users` collections.
  - [ ] The API/server running in the browser or terminal.
  - [ ] The successful MongoDB connection in the server console.
  - [ ] Postman/Thunder Client tests for each resource’s CRUD endpoints.
  - [ ] User registration, sign-in, a protected route, sign-out, and a denied unauthenticated request.
- [ ] Verify `npm install`, `npm test`, `npm run build`, the seeded client pages, and the contact form against your configured MongoDB before archiving.
- [ ] Keep the existing Assignment 1 live site unchanged for now; deployment can be planned after the assignment submission is complete.
