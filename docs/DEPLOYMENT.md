# Free public demo deployment

SpendWise can run as one Render web service. It builds the React client and serves it from the Express server, so the sign-in page and API share one HTTPS address. MongoDB Atlas supplies the demo database.

## What the free setup includes

- Render free Node web service for the app.
- MongoDB Atlas Free cluster for saved records.
- A `render.yaml` Blueprint that builds the client, starts the API, creates a private JWT key, and seeds the demo account only if it is missing.

Render free web services can sleep after 15 minutes without requests. The first visit after sleep may take a little while to wake. Atlas Free clusters are limited in storage and intended for small development/demo workloads.

## 1. Create an Atlas Free database

1. Create a MongoDB Atlas account and a Free (M0) cluster.
2. Create a database user with a strong password. This is separate from the Atlas website login.
3. In Network Access, allow `0.0.0.0/0` so the hosted app can connect from Render. The database still requires the database user's credentials; use this only for this demo database.
4. In Atlas, select **Connect → Drivers** and copy the connection string. Replace its username, password, and database name with your values. URL-encode special characters in the password.

Do not put the URI in Git, in a README, or in chat. Enter it only into Render's protected `MONGODB_URI` field during deployment.

## 2. Deploy the Blueprint

1. Sign in to Render and connect the GitHub account that can access `anika-p/Spendwise`. If GitHub does not show the repository, grant Render's GitHub app access to this repository.
2. Open the repository README and click **Deploy to Render**, or create a new Blueprint from the repository in the Render dashboard.
3. Review the service plan and settings. Keep the plan set to **Free**.
4. When prompted, enter the Atlas connection string as `MONGODB_URI`. Render generates `JWT_SECRET`; leave it generated and private.
5. Apply the Blueprint and wait for the service health check to pass.

Render shows a public service URL such as `https://spendwise-demo.onrender.com`. The login page is that URL followed by `/login`. The root URL also opens SpendWise.

## 3. Sign in and present

The service creates a demo account on first startup if it is not already present. It does not reset demo data on later starts.

- Email: `demo@spendwise.local`
- Password: `SpendWiseDemo123!`

The demo credentials are intentionally public for a presentation. Anyone with the URL can use this shared demo account and change its demo records. Keep real personal or financial information out of the demo account. Other users who register have separate data.

## Troubleshooting

- **Build failed:** confirm Render selected the repo root and the `render.yaml` at that root. The build uses the separate `client` and `server` lockfiles.
- **Database connection failed:** verify the Atlas database username/password in Render's `MONGODB_URI`, URL-encode special characters, and confirm the Atlas IP list allows Render.
- **Login page opens but API fails:** confirm the service has `NODE_ENV=production`, `VITE_API_URL=/api`, and the generated `JWT_SECRET`. Then redeploy.
- **First visit is slow:** a free Render service may be waking after inactivity; reload after the service responds.

To run only on your Mac instead, follow the local setup in the root README. `localhost` URLs are local development addresses and do not work for a teacher opening the GitHub README from another device.
