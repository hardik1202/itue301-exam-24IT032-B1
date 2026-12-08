# SwiftParcel Courier Booking & Tracking

SwiftParcel is a React/Vite client and Express/Mongoose API for booking, tracking, and managing courier parcels.

## Requirements

- Node.js 20+ and npm
- MongoDB Community Server or an accessible MongoDB URI

## Setup and run

1. Copy `.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`. Keep the real `.env` out of Git.
2. Copy `frontend/.env.example` to `frontend/.env` if the API is not at `http://localhost:5000/api/v1`; set `VITE_API_URL` to the API base URL.
3. From the project root, install the root tool and app dependencies:

   ```sh
   npm install
   npm run install:all
   ```

4. Seed three sample hubs, the demo accounts, and four sample parcels owned by the customer demo:

   ```sh
   npm run seed --prefix backend
   ```

   Seeding is repeatable: demo parcels are inserted only if their tracking IDs do not already exist, so agent status updates are preserved on later runs.

5. Start both apps from the root with `npm run dev`. The Vite client runs at `http://localhost:5173`; the API listens on the configured port (5000 by default). Alternatively, start the API with `node server.js` from `backend/` or `npm start --prefix backend`, then run `npm run dev --prefix frontend`.
6. Use **Create an account** on the sign-in page for a customer; registration always assigns the `customer` role and hashes the password. To promote an account manually, edit its `role` in MongoDB Compass under the `Customer` collection to `agent` or `admin`. The seed script also creates the demo roles below. Demo passwords are for local development only; change or remove these accounts before deploying publicly.

| Demo role | Sign-in button | Email | Password |
|---|---|---|---|
| Customer | Customer demo | `customer.demo@swiftparcel.local` | `CustomerDemo123!` |
| Delivery agent | Delivery agent demo | `agent.demo@swiftparcel.local` | `AgentDemo123!` |
| Admin | Admin demo | `admin.demo@swiftparcel.local` | `AdminDemo123!` |

Clicking a demo button signs in immediately and opens the corresponding customer parcels, agent, or admin dashboard. Registration cannot assign the admin role.

The backend uses the explicit MongoDB collection names `Customer`, `Hub`, and `Parcel`.
The customer demo starts with four sample parcels. The agent dashboard can advance those parcels, and the admin dashboard reads live counts and recent parcel records from MongoDB. Use the navigation theme control to switch between light and dark mode; the preference is saved in the browser.

## API

All application endpoints are under `/api/v1`:

| Method | Path | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/hubs` | Public; cached for 60 seconds |
| PATCH | `/hubs/:id` | Agent |
| POST | `/parcels` | Customer |
| GET | `/parcels/my` | Customer |
| PATCH | `/parcels/:id/cancel` | Owner |
| PATCH | `/parcels/:id/status` | Agent |
| GET | `/parcels/agent` | Agent |
| GET | `/admin/summary` | Admin |
| GET | `/health` | Public |

Protected endpoints require `Authorization: Bearer <token>`. Auth tokens expire after one hour. Parcel charges are calculated by the API; client-provided charges are ignored.

### Database error response example

Registering an email that already exists returns HTTP 409:

```json
{
  "success": false,
  "message": "email already exists"
}
```

Mongoose validation errors return HTTP 400 with an `errors` array, and invalid ObjectIds return HTTP 400 without exposing raw database errors.

The API reaches **Richardson Maturity Model Level 2**: resources are URI-addressable, and HTTP methods and status codes express operations and outcomes.
It does not reach Level 3 because responses do not include hypermedia controls or links.

## Measured evidence to capture

For the step-by-step screenshot checklist and PDF assembly guidance, see [SCREENSHOT_GUIDE.md](./SCREENSHOT_GUIDE.md).

The current implementation uses lazy loading for the Agent Panel. Bundle numbers below are local Vite build output (Vite 6.4.6); gzip sizes are shown for context. Rebuild on your machine and replace these values if your build differs. The static-import control was built temporarily, then restored to the lazy-loaded implementation.

### Main JavaScript bundle

| Build | Main JS bundle (kB, as reported by Vite) |
|---|---:|
| Before lazy loading (static-import control) | 204.06 |
| After lazy loading (main entry) | 201.65 |

The lazy build also emits `AgentPanel` as a separate **3.87 kB** chunk (1.47 kB gzip), fetched only when the agent route is opened. Compared with the static-import control, the main entry is 2.41 kB smaller.

In Chrome DevTools, throttle the Network tab to **Slow 3G**, load a non-agent page, and capture the Network tab before and after opening `/agent` to show the Agent Panel chunk is requested on navigation.

### `GET /api/v1/hubs` response times

These are six local HTTP measurements from a Node `fetch` smoke test against the running API. The test invalidated the cache between MISS samples by toggling a hub through the agent endpoint; the hub was restored afterward. The first request includes cold-connection/database startup overhead, so treat this small sample as illustrative. Reproduce in Postman or Thunder Client and capture that output for the PDF.

| Result | Request 1 (ms) | Request 2 (ms) | Request 3 (ms) | Average (ms) |
|---|---:|---:|---:|---:|
| MISS | 90.87 | 9.39 | 7.35 | 35.87 |
| HIT | 8.55 | 4.99 | 4.42 | 5.99 |

In this sample, the HIT average was about 29.88 ms faster than the MISS average; the cold first request raises the MISS average, while cache hits avoid the MongoDB read.

### Event-driven notification evidence

After creating a parcel, capture the terminal output showing the request logger's completed `POST /api/v1/parcels` line before `[NOTIFY] done`. The notification listener simulates a two-second SMS and does not block the HTTP response. This local run produced:

```text
[NOTIFY] start 2026-12-08T08:25:07.620Z ... -> Surat
[POST] [/api/v1/parcels] [201] [17 ms]
[NOTIFY] done 2026-12-08T08:25:09.631Z ...
```

### Report screenshots

Task 2's API integration, role redirect, and lazy-loaded route have been implemented; the production build was verified with the bundle sizes above. These measurements and logs are documented text, not screenshots. Capture the following evidence from local runs and include it in `[RollNo]_SetA_Report.pdf`:

- Vite build output showing the separate Agent Panel chunk.
- Chrome DevTools Network tab under Slow 3G, before and after opening `/agent`, showing the chunk loads on navigation.
- Hub cache timing results and the asynchronous notification log.
- A database validation/duplicate-key response screenshot or representative response.

Submit the PDF and the public repository URL plus final commit SHA using the faculty Google Form.

## Scaling analysis

With three backend instances, each process has its own `node-cache`; a hub update handled by one instance invalidates only that instance, leaving stale entries on the others. Replace it with a shared cache such as Redis so all instances read and invalidate the same key.

The in-process EventEmitter only reaches listeners in the process that handled the request, and its work is lost if that process exits. Replace it with a durable shared queue/broker (for example, BullMQ backed by Redis or RabbitMQ) and independent workers. Keeping API instances stateless lets the load balancer route requests to any instance without relying on process-local cache or event state.
