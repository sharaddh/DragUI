# Admin Setup & Usage Guide

DropUI's admin app manages the component registry, marketplace metadata, AI
helpers, and platform activity. Admin accounts are separate from normal user
accounts and use their own JWT flow.

## 1. Server Setup

1. Copy `server/.env.example` to `server/.env` and set at least:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/DragUI
JWT_SECRET=replace-with-a-long-random-secret
SESSION_SECRET=replace-with-another-long-random-secret
CLIENT_URL=http://localhost:5173
ADMIN_URL=http://localhost:3001
ADMIN_SETUP_KEY=
```

2. Install and start the server:

```bash
cd server
npm install
npm run dev
```

3. Confirm the API is up:

```bash
curl http://localhost:5000/api/health
```

## 2. Create the First Admin

For the hosted app, open the API service in Render and check that
`ADMIN_SETUP_KEY` is set to a long random secret. Keep it out of frontend
environment variables. Open the admin sign-in screen, select **Set up the
first administrator**, and enter the key, email, admin ID and password.
Store the password in your password manager. Once signed in, remove the key
from the API environment to disable further registrations, or rotate it
before provisioning another administrator.

With no admins and no setup key configured, local development allows the
first registration (assigned `super_admin`). Production requires
`ADMIN_SETUP_KEY` even for the first admin; see [Deployment](DEPLOYMENT.md).

```bash
curl -X POST http://localhost:5000/api/admin-auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "adminId": "admin",
    "email": "admin@example.com",
    "password": "use-a-strong-password"
  }'
```

The response includes a JWT and the admin profile (without the password).

### Additional Admins

After the first admin exists, registration is locked. Set `ADMIN_SETUP_KEY` in
`server/.env` and send it with each registration request via the
`x-admin-setup-key` header (or a `setupKey` JSON field):

```bash
curl -X POST http://localhost:5000/api/admin-auth/register \
  -H "Content-Type: application/json" \
  -H "x-admin-setup-key: $ADMIN_SETUP_KEY" \
  -d '{
    "adminId": "editor",
    "email": "editor@example.com",
    "password": "another-strong-password"
  }'
```

## 3. Admin App Setup

```bash
cd admin
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # http://localhost:3001
```

Sign in with your `adminId` and password. The JWT is stored in
`localStorage.adminToken` and sent as `Authorization: Bearer <token>`.

## 4. Admin Features

| Page | What it does |
| --- | --- |
| Dashboard | User/project/component/download totals and recent components |
| Components | Search, create, edit, publish, archive, and delete components |
| Component editor | Fullscreen live preview, code editor, props builder, assets, versions, lock/unlock, marketplace settings |
| Marketplace | Review published components and public marketplace projects |
| AI Studio | Generate/fix component code when `OPENAI_API_KEY` is configured |
| Collaboration | Activity feed and active presence (polls `/api/activity` and `/api/presence`) |

## 5. Admin API Overview

All admin endpoints below require `Authorization: Bearer <adminToken>` unless
noted otherwise.

| Endpoint | Purpose |
| --- | --- |
| `POST /api/admin-auth/register` | Register with the setup key (optional for the first admin in local development if unset) |
| `POST /api/admin-auth/login` | Login with `adminId` + `password` |
| `GET /api/admin-auth/profile` | Current admin profile |
| `GET /api/admin/dashboard` | Dashboard stats + recent components |
| `GET /api/activity` | Activity/audit feed |
| `GET /api/presence` | Active collaboration sessions |
| `GET/POST /api/components` | List (paginated, max 100/page) / create components |
| `GET/PUT/PATCH/DELETE /api/components/:id` | Component CRUD |
| `PATCH /api/components/:id/publish`, `/draft`, `/archive` | Lifecycle changes |
| `GET /api/components/:id/versions`, `/health`, `/manifest` | Version/health/manifest data |
| `POST /api/components/:id/lock`, `/unlock` | Lock/unlock editing |
| `POST /api/components/:id/clone` | Duplicate component |
| `POST /api/comments` | Add an admin comment (`componentId`, `message`, optional `line`) |
| `GET /api/comments/:componentId` | List comments for a component |

### Uploads and AI

- Uploads (`POST /api/upload`) accept user or admin JWTs and require
  Cloudinary environment variables; only image files up to 8 MB are accepted.
- AI helpers return `503` with a clear message when `OPENAI_API_KEY` is not
  configured.

## 6. Security Notes

- Passwords are hashed with bcrypt; password fields are excluded from API
  responses.
- Admin middleware rejects user tokens and verifies the admin still exists.
- Use long, unique `JWT_SECRET`/`SESSION_SECRET` values in production and
  rotate any secrets that were ever committed to git.
- Keep `ADMIN_SETUP_KEY` secret and unset/private once your admin team is
  created.
- Serve the admin app and API over HTTPS in production and restrict
  `CLIENT_URL`/`ADMIN_URL` to your real origins.

## 7. CLI Admin Commands

Admins can also authenticate from the CLI:

```bash
dropui admin-login
dropui publish ./components
dropui workspace generate
```

See [`cli/README.md`](./cli/README.md) for details.
