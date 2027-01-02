# Applywise

Applywise is a small job application tracker for keeping company, role, application status, dates, links, and follow-up notes together in one place.

## Features

- Create, edit, and delete job application records.
- Track Applied, Interview, Offer, and Rejected statuses.
- Search by company, role, or location and filter by status.
- Store listing URLs and notes with each application.
- Validate required fields and report API/database errors in the interface.

## Technologies and architecture

- **Frontend:** React and Vite (`client/`)
- **Backend:** Node.js and Express (`server/`)
- **Database:** MongoDB with Mongoose
- The Vite development server proxies `/api` requests to Express on port `5000`.
- Express serves the application API under `/api/applications`; MongoDB stores each application document.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A MongoDB instance, local or hosted

## Setup and run

1. Start MongoDB, or provision a MongoDB database.
2. Configure the backend environment:

   ```powershell
   Copy-Item server\.env.example server\.env
   ```

   Set `MONGODB_URI` (or `MONGO_URI`) in `server\.env` if your database is not at the default local URL. Keep Atlas credentials in this ignored file, not in `.env.example` or source control.
3. Install dependencies:

   ```powershell
   npm install --prefix server
   npm install --prefix client
   ```
4. Open two terminals from the project root and run:

   ```powershell
   npm run dev --prefix server
   ```

   ```powershell
   npm run dev --prefix client
   ```
5. Open <http://localhost:5173>. The API health check is at <http://localhost:5000/api/health>.

To create a production frontend bundle, run `npm run build --prefix client`.

## Testing

Run `npm test --prefix server` for the backend validation tests and `npm run build --prefix client` to check the frontend production build.

## Main API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/applications` | List applications |
| `POST` | `/api/applications` | Create an application |
| `PUT` | `/api/applications/:id` | Update an application |
| `DELETE` | `/api/applications/:id` | Delete an application |
| `GET` | `/api/health` | Check API and database connection state |

## Screenshots or demo

![Applywise dashboard showing a job application](docs/dashboard.png)

## Code0 development notes

The assessment asks for 3–5 accurate examples of Code0 usage. Record the tasks actually completed with Code0 and what you independently checked; do not claim tool usage that did not occur.

| Development activity | How Code0 helped | Independent verification and outcome |
| --- | --- | --- |
| Replace with an activity actually completed using Code0 |  |  |
| Replace with an activity actually completed using Code0 |  |  |
| Replace with an activity actually completed using Code0 |  |  |

## Known limitations

- This MVP has no user accounts; all records in the configured database are shared.
- Search and status filtering happen in the browser after the API returns the records.
- A MongoDB instance must be available for application data operations. If it is unavailable, the API reports a disconnected health state and returns `503` for application routes.
