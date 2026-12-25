# Deploy DropUI

## Render

1. Set up a hosted MongoDB database (for example, MongoDB Atlas), using a
   dedicated database user and the Render API service's [outbound IP ranges](https://render.com/docs/outbound-ip-addresses)
   in its network allowlist. Set the database name in the connection string
   (e.g. `/DragUI`). Render cannot connect to MongoDB on your laptop at
   `127.0.0.1`. Move any local data you want online in a separate migration.
2. In [Render](https://dashboard.render.com/), choose **New → Blueprint** and
   connect `sharaddh/DragUI` on `main`. The `render.yaml` file creates a free
   Node API and two static sites. Enter `MONGO_URI` during setup:

   | Variable | Value |
   | --- | --- |
   | `MONGO_URI` | Hosted MongoDB connection string |
   | `CLIENT_URL` | Defaults to `https://dropuistudio.onrender.com` in the Blueprint |
   | `ADMIN_URL` | Defaults to `https://dropui-admin.onrender.com` in the Blueprint |

   Use the URLs shown by Render if it adds a suffix. The static builds get
   the API URL from the Blueprint automatically. The API generates separate
   JWT, session and admin setup secrets. Optional OAuth, upload and AI
   credentials can be added in the API's Render environment.
3. Check `https://<api-host>/api/health` for `"db":true`. Open the Studio and
   Admin sites using the URLs Render provides.
4. Create the first admin using `POST /api/admin-auth/register` with JSON
   fields `adminId`, `email`, and a strong `password`. Include the API
   service's `ADMIN_SETUP_KEY` as the `x-admin-setup-key` header.

## npm

After the Render API is healthy, verify the package and publish from `cli/`
using an npm account authorized to publish:

```bash
cd cli
npm ci
npm pack --dry-run
npm login
npm publish --access public
```

Use the deployed API and Studio URLs when signing in:

```bash
npm install -g dropui-cli
export DROPUI_API_URL=https://<api-host>/api
export DROPUI_CLIENT_URL=https://<studio-host>
dropui login
```
