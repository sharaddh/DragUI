# DropUI Architecture Overview

This document summarizes how the repository is organized and how the pieces
fit together.

## Workspace Layout

```text
DragUI/
├── Client/              # Visual builder app (React 19 + Vite)
├── admin/               # Admin dashboard and component registry (React + Vite)
├── server/              # Express 5 API and services
├── cli/                 # `dropui-cli` npm package (bin: `dropui`)
├── ADMIN_SETUP.md       # Admin onboarding and API notes
├── PROJECT_BLUEPRINT.md # This architecture overview
└── README.md            # Setup and usage guide
```

## 1. Client (`Client/`)

User-facing visual builder.

- **Stack:** React 19, Vite, Tailwind CSS 4, React Router, Zustand, Axios,
  `@dnd-kit`
- **Pages/routes:** `/login`, `/auth-success`, `/cli-login`, `/builder`,
  `/dashboard`, `/projects`, `/profile`, `/settings`, `/theme`
- **Data flow:** `Client/src/api/index.js` is the shared axios instance. It
  targets `VITE_API_URL` (default `http://localhost:5000/api`), attaches the
  stored Bearer token, and redirects to `/login` on `401` while preserving the
  intended route.
- **Builder state:** `Client/src/store/useBuilderStore.js` stores the component
  tree, selection, history/undo, theme, clipboard, and project metadata
  (`currentProjectId`, `isPublic`, `isMarketplace`). Projects persist their
  tree in `Project.design` through `POST/PUT /api/projects`.
- **Built-in components:** `Client/src/DropUi/` holds builtins (Heading, Text,
  Paragraph, Button, Input, Image, Link, List, Divider, Container, Sidebar, …)
  and configs used by the sidebar palette and property inspector.

## 2. Admin (`admin/`)

Administration dashboard for the component registry and platform activity.

- **Stack:** React 18, Vite, Tailwind CSS, React Router, Axios, Monaco editor,
  Recharts, `react-hot-toast`
- **Routes:** `/login`, `/` (Dashboard), `/components`,
  `/components/new`, `/components/edit/:id`, `/marketplace`, `/collaboration`,
  `/ai-studio`
- **API client:** `admin/src/api/axios.js` sends the `adminToken` as a Bearer
  token and targets `VITE_API_URL` (default `http://localhost:5000/api`).
- **Component editor:** fullscreen editor with live preview, code editing,
  props builder, assets, versions, lock/unlock, publish/archive, and
  marketplace metadata.
- **Collaboration:** polls admin-protected `/api/activity` and `/api/presence`.

## 3. Server (`server/`)

Express 5 REST API backed by MongoDB/Mongoose.

- **Entrypoint:** `server/server.js` loads configuration, connects MongoDB,
  mounts routes, serves Socket.IO, and exposes `/api/health`.
- **Auth:** JWT Bearer tokens. User tokens carry `userId`; admin tokens carry
  `adminId`.
  - `middleware/auth.middleware.js` — user auth
  - `middleware/adminAuth.js` — admin auth (rejects user tokens and verifies
    the admin account exists)
  - `middleware/anyAuth.js` — accepts either user or admin (uploads)
  - `middleware/optionalAuth.js` — public routes with optional user context
- **Main route groups:**
  - `/api/auth` — email auth, profile, notifications, Google/GitHub OAuth
  - `/api/admin-auth` — admin register/login/profile
  - `/api/admin` — dashboard metrics
  - `/api/projects` — project CRUD, save, public marketplace
  - `/api/components` — admin component CRUD, publish/archive, versions,
    lock/unlock, health, manifest
  - `/api/registry` — public registry listing/search/manifests/versions
  - `/api/cli` — CLI login approval and pull helpers
  - `/api/marketplace`, `/api/search` — discovery APIs
  - `/api/upload` — authenticated image upload (8 MB images)
  - `/api/ai`, `/api/ai-projects` — optional OpenAI helpers
  - `/api/activity`, `/api/presence` — admin activity/presence
  - `/api/comments`, `/api/collaboration` — admin comments and project
    collaborator presence
- **Models:** `User`, `Admin`, `Project`, `Component`, `ComponentVersion`,
  `ComponentManifest`, `Comment`, `Notification`, `Workspace`,
  `RealtimeSession`, `AIProject`, and related analytics/audit documents.
- **Services:** project/component services, registry search (Fuse.js),
  analytics, workspaces, recommendations, AI project/frontend/backend
  generators, manifest and thumbnail helpers, and CLI manifest builder.
- **Middleware:** Helmet, CORS allowlist, compression, rate limiting, session,
  Passport, upload (Multer/Cloudinary), and centralized error handling.

## 4. CLI (`cli/`)

Published package: `dropui-cli` (binary: `dropui`, ESM, Node >= 22.13).

- **Entrypoint:** `cli/bin/dropui.js` wires commands with Commander.
- **Configuration:** `utils/config.js` reads `DROPUI_API_URL`/`DROPUI_API`
  (default `http://localhost:5000/api`) and `DROPUI_CLIENT_URL` (default
  `http://localhost:5173`).
- **Credentials:** `~/.dropui/auth.json` stores `{ token, role }` with `0600`
  permissions; override the path with `DROPUI_AUTH_FILE`.
- **Login:** email/password, OAuth via a loopback callback server, or a pasted
  token. Admin login stores an admin-role token for admin-only commands.
- **Projects:** `projects` lists owned projects; `pull` exports
  `design.json`, a standalone `index.html`, `Component.jsx` (when renderable),
  and a README.
- **Registry workflow:** `init`, `search`, `add`, `list`, `update`, `remove`,
  `publish`, `sync`, `validate`, `doctor`, and `workspace list/generate`.
- **Publish checks:** `npm run check` syntax-checks all source files;
  `prepublishOnly` runs it automatically.

## Data Flow Summary

1. The Client logs in through `/api/auth`, stores the JWT, and calls
   `/api/projects` (save loads/stores `design` and visibility metadata).
2. Admin users authenticate through `/api/admin-auth` and manage components
   via `/api/components`; the public registry reads safe published data
   through `/api/registry`.
3. The CLI authenticates against the same API, pulls projects from
   `/api/projects`, and installs/publishes registry components using the
   stored role-appropriate token.
4. Optional services (OAuth, Cloudinary uploads, OpenAI helpers, Redis-backed
   features) are configured through environment variables and degrade
   gracefully when unset.
