![DropUI](./i.jpeg)

# DropUI

**Hosted builder:** [dropuistudio.onrender.com](https://dropuistudio.onrender.com) · **CLI package:** [`dropui-cli`](https://www.npmjs.com/package/dropui-cli)

The hosted URL is associated with this repository on Render; availability may vary.

DropUI is a full-stack visual UI builder: drag components onto a canvas, tune
styles and props, save projects to the cloud, manage a reusable component
registry from an admin dashboard, and pull saved projects down as React code
with a publishable npm CLI.

## Repository Structure

```text
DragUI/
├── Client/           # User-facing visual builder (React 19 + Vite + Zustand)
├── admin/            # Admin dashboard and component registry (React + Vite)
├── server/           # Express 5 API, auth, projects, registry and AI helpers
├── cli/              # npm package `dropui-cli` (bin: `dropui`)
├── ADMIN_SETUP.md    # Admin bootstrap and API notes
├── PROJECT_BLUEPRINT.md
└── README.md
```

## Features

- **Visual builder** — drag-and-drop canvas, component tree, property inspector,
  responsive preview, undo/redo, themes, and saved project designs.
- **Accounts and projects** — email/password auth, optional Google/GitHub OAuth,
  project dashboard, public/marketplace visibility, and CLI login approval.
- **Admin dashboard** — dashboard metrics, component editor with live preview,
  Monaco code editing, version history, lock/unlock, publish/archive, asset and
  marketplace metadata, plus activity/presence views.
- **Component registry** — public registry API and search for reusable
  components, with admin CRUD and versioning endpoints.
- **CLI (`dropui`)** — login (password, OAuth or token), list/pull projects as
  `design.json` + `index.html` + `Component.jsx`, search/install/update/remove
  registry components, validate/doctor, publish components, and workspace tools.

## Requirements

- Node.js **22.13+** (recommended; the CLI's dependencies require it)
- npm 10+
- MongoDB (local or Atlas)
- Optional: Redis, Cloudinary, OpenAI, Google/GitHub OAuth credentials

## Quick Start

### 1. Install dependencies

```bash
cd server && npm install && cd ..
cd Client && npm install && cd ..
cd admin && npm install && cd ..
cd cli && npm install && cd ..
```

### 2. Configure environment variables

Copy the example files and fill in your own values. Never commit real secrets.

```bash
cp server/.env.example server/.env
cp Client/.env.example Client/.env
cp admin/.env.example admin/.env
```

Key variables:

| Variable | Where | Purpose |
| --- | --- | --- |
| `MONGO_URI` | `server/.env` | MongoDB connection string |
| `JWT_SECRET`, `SESSION_SECRET` | `server/.env` | Long random signing secrets |
| `CLIENT_URL`, `ADMIN_URL` | `server/.env` | CORS and OAuth redirect allowlist |
| `ADMIN_SETUP_KEY` | `server/.env` | Required to register admins after the first one |
| `GOOGLE_*`, `GITHUB_*` | `server/.env` | Optional OAuth providers (disabled when blank) |
| `CLOUDINARY_*` | `server/.env` | Optional image uploads |
| `OPENAI_API_KEY` | `server/.env` | Optional AI generate/fix features |
| `VITE_API_URL` | `Client/.env`, `admin/.env` | API base URL (default `http://localhost:5000/api`) |

### 3. Run the apps

```bash
# Terminal 1 — API
cd server && npm run dev      # http://localhost:5000

# Terminal 2 — builder
cd Client && npm run dev      # http://localhost:5173

# Terminal 3 — admin dashboard
cd admin && npm run dev       # http://localhost:3001
```

Check the API with `curl http://localhost:5000/api/health`.

### 4. Create the first admin

In local development, the first admin can register without a setup key
when `ADMIN_SETUP_KEY` is unset:

```bash
curl -X POST http://localhost:5000/api/admin-auth/register \
  -H "Content-Type: application/json" \
  -d '{"adminId":"admin","email":"admin@example.com","password":"use-a-strong-password"}'
```

After the first admin exists, set `ADMIN_SETUP_KEY` in `server/.env` and pass
it in the `x-admin-setup-key` header (or `setupKey` body field) to register
additional admins.

## Deploy

See [Deployment](DEPLOYMENT.md) for the Render Blueprint, hosted MongoDB,
and the npm release.

## CLI

### Local development

```bash
cd cli
npm link
dropui --help
```

### Install from npm (after publishing)

```bash
npm install -g dropui-cli
dropui login
dropui projects
dropui pull <projectId>
```

### Publish to npm

The package is named `dropui-cli` and exposes the `dropui` binary. It runs a
syntax check on every source file before publishing (`prepublishOnly`).

```bash
cd cli
npm login
npm run check
npm pack --dry-run
npm publish --dry-run
npm publish
```

Credentials are stored at `~/.dropui/auth.json` (override with
`DROPUI_AUTH_FILE`). The CLI defaults to `http://localhost:5000/api` and
`http://localhost:5173`; override with `DROPUI_API_URL` and `DROPUI_CLIENT_URL`.

See [`cli/README.md`](./cli/README.md) for the full command reference.

## API Overview

| Base path | Description |
| --- | --- |
| `/api/health` | Liveness and database status |
| `/api/auth` | Register, login, profile, notifications, OAuth |
| `/api/projects` | Project CRUD, save, public marketplace listing |
| `/api/registry` | Public component registry, search, manifests, versions |
| `/api/components` | Admin component CRUD, publish/archive, versions, lock/unlock |
| `/api/admin-auth` | Admin register/login/profile |
| `/api/admin` | Admin dashboard metrics |
| `/api/cli` | CLI login approval and project pull helpers |
| `/api/marketplace` | Marketplace listing and popular components |
| `/api/search` | Component search |
| `/api/upload` | Authenticated image upload (8 MB images) |
| `/api/ai` | Optional AI component generate/fix helpers |
| `/api/activity`, `/api/presence` | Admin activity feed and presence |

Authentication uses Bearer JWTs. User routes accept user tokens; admin API
routes require admin tokens (with `/api/admin-auth/register` and `/login` as
the public entrypoints) and verify the admin account still exists.

## Build and Verify

```bash
cd Client && npm run build
cd admin && npm run build
cd cli && npm run check && npm pack --dry-run
```

## Security Notes

- `.env` files are ignored by git; use `.env.example` as the template.
- Set long, unique `JWT_SECRET` and `SESSION_SECRET` values in production.
- OAuth redirect targets are restricted to configured origins and loopback
  addresses used by CLI login.
- Admin endpoints require an admin JWT; registration is locked behind
  `ADMIN_SETUP_KEY` once an admin exists.
- If you previously committed environment files or secrets, treat those values
  as compromised and rotate every key and credential.

## License

MIT. See [`LICENCE`](./LICENCE) and [`cli/LICENSE`](./cli/LICENSE).
