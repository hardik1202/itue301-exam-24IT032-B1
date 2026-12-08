# SwiftParcel Set A Report: Screenshot and PDF Guide

This guide explains how to capture genuine evidence for `[24IT032]_SetA_Report.pdf`. It is a capture checklist, not a substitute for the screenshots themselves. Capture the application running on your own computer; do not recreate or edit evidence to make an untested result look successful.

## Completion status

The project implementation and production frontend build are in place. The submission is **not complete** until you have captured the required evidence, assembled the PDF, and submitted the public repository URL, final commit SHA, and PDF through the faculty Google Form.

Two evidence items need special attention:

- The cache timings currently in `README.md` came from a local Node `fetch` smoke test. Task 5 specifically asks for Postman timings, so take six fresh Postman measurements and update the table before submitting.
- The repository does not contain the report PDF. Do not claim that screenshots or the Google Form submission are complete until you have done them.

## 1. Prepare the project and evidence folder

1. Make sure MongoDB is running and `backend\.env` exists with your local `MONGO_URI`, `JWT_SECRET`, and `PORT`. Use `.env.example` as a template. Never capture or publish the real `.env`.
2. From PowerShell at the repository root, seed the demo records and start both apps:

   ```powershell
   npm run seed --prefix backend
   npm run dev
   ```

3. Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The backend normally listens at `http://localhost:5000`.
4. Create a folder outside the repository for raw captures, so images and tokens are not accidentally committed:

   ```powershell
   New-Item -ItemType Directory -Force "$HOME\Pictures\SwiftParcelEvidence"
   ```

5. Capture with **Win+Shift+S**, select the relevant window/area, then save the image as a PNG in that folder. Keep the browser URL, relevant page title, Postman method/status, or terminal timestamp visible where it helps prove the result.
6. Use legible zoom and crop out unrelated desktop content. Never show `.env`, passwords, bearer tokens, private connection strings, or real customer personal information. Blur or crop sensitive values before inserting a screenshot into the PDF.
7. Prefer a small number of clear, task-focused captures. Do not submit a collage so small that code, response JSON, or timing values cannot be read.

## 2. Capture the application evidence

Capture these screens in order. Suggested filenames are included to keep the report organized.

### UI-01 — Sign-in and demo roles

1. Open `/` in the browser while signed out.
2. Make sure the sign-in form and all three demo-role options are visible.
3. Capture as `01-login-demo-roles.png`.

This shows the login page and the customer, delivery-agent, and admin demo entry points.

### UI-02 — Light and dark themes

1. Capture the app in light mode with the theme control visible: `02-theme-light.png`.
2. Use the navigation theme control to switch to dark mode.
3. Capture the same page in dark mode: `03-theme-dark.png`.

Keep the same page and browser size for both images so the theme difference is clear.

### UI-03 — Booking form and live estimate

1. Sign in with **Customer demo**.
2. Open **Book parcel**.
3. Choose an operational origin hub, enter a destination city, set weight to `2`, and choose **Express**.
4. Confirm the estimate reads **₹135** before submitting.
5. Capture as `04-booking-estimate.png`, with the selected inputs and estimate visible.

### UI-04 — Booking result and tracking ID

1. Submit the booking from the previous screen.
2. Wait for the success message containing the tracking ID.
3. Capture as `05-booking-tracking-id.png`. Keep the tracking ID readable, but do not expose unrelated customer data.

### UI-05 — Customer parcels and status filter

1. Open **My parcels** after customer sign-in.
2. Show the fetched parcel cards and the status filter. If necessary, choose a status that has a seeded parcel.
3. Capture as `06-customer-parcels-filter.png`.

For a cancellation demonstration, create a disposable new booked parcel and cancel that parcel only. Do not cancel one of the baseline seeded parcels just to make a screenshot. Capture the cancellation result separately as `07-cancel-parcel.png`.

### UI-06 — Agent panel and status progression

1. Sign out and sign in using **Delivery agent demo**.
2. Open `/agent` and show the agent parcel queue and an available next-status action.
3. If demonstrating an update, advance a booked parcel by exactly one status step and capture the resulting status.
4. Save as `08-agent-panel.png`.

Do not use a backward or skipped status as the successful example; those should be rejected.

### UI-07 — Admin dashboard

1. Sign out and sign in using **Admin demo**.
2. Open `/admin` and wait for the live summary and recent parcel records to load.
3. Capture as `09-admin-dashboard.png`. Check that no password/hash fields are visible.

## 3. Capture lazy-loading and build evidence

### PERF-01 — Production build output

1. Open a terminal at the repository root and run:

   ```powershell
   npm run build
   ```

2. Capture the terminal output showing both the main JavaScript entry and a separate `AgentPanel-*.js` chunk.
3. Save as `10-production-build-chunks.png`.

Do not crop out the Vite build command or the chunk names and sizes. The committed README currently records the last verified values; if your fresh build differs, update the README with the values from that run.

### PERF-02 and PERF-03 — Agent chunk loads only on the agent route

For strongest evidence, use the built app rather than relying only on a development-server request:

1. Ensure `frontend\.env` points `VITE_API_URL` at your local backend if needed, then rebuild with `npm run build --prefix frontend`.
2. In a second terminal, start the Vite preview:

   ```powershell
   npm run preview --prefix frontend
   ```

3. Open the preview URL shown in the terminal. Open DevTools (**F12**) and select **Network**. Enable **Preserve log**, enable **Disable cache**, set throttling to **Slow 3G**, and clear the request list.
4. While signed out on the login page, capture the Network list with no `AgentPanel-*.js` request as `11-agent-chunk-before.png`.
5. Sign in with **Delivery agent demo**. Wait for `/agent` and the panel to load. Filter Network requests by `AgentPanel`; capture the request showing it loaded successfully (HTTP 200) as `12-agent-chunk-after.png`.

The two screenshots together should show that the separate chunk is requested when the agent route is opened, not on the initial login page.

## 4. Capture API and MongoDB evidence

Use Postman against `http://localhost:5000/api/v1`. Keep request method, URL, response status, response body, and relevant headers visible. Do not show bearer-token values in screenshots. Store tokens in Postman variables or redact them.

### API-01 — Authentication and role protection

1. Use `POST /auth/login` with a demo account and verify a successful response.
2. Use an authenticated request to a protected endpoint and show success.
3. Send a protected request without a token and show **401**.
4. Call an agent-only endpoint with the customer token and show **403**.
5. Save focused captures as `13-api-login.png` and `14-api-auth-errors.png`. Crop or blur JWTs and passwords.

### API-02 — Booking and parcel operations

1. With the customer token, send `POST /parcels` using a valid operational `originHubId`, `destinationCity`, numeric `weightKg`, and `serviceType`.
2. Show the **201** response with the generated tracking ID and server-calculated charge. Do not send a `charge` field as proof that the server calculates it.
3. Use `GET /parcels/my` and show the parcel in the returned list.
4. With the agent token, use `GET /parcels/agent` and demonstrate one valid next-step `PATCH /parcels/:id/status`.
5. Demonstrate a rejected skipped status with **400**, and an owner mismatch or invalid cancellation with the appropriate **403/400** response.
6. Save readable response captures as `15-api-parcel-create.png`, `16-api-parcel-list.png`, and `17-api-status-and-errors.png`.

Use a new test parcel for state-changing requests where practical. The seed script preserves existing demo parcel statuses between runs.

### API-03 — Hub cache and invalidation

1. Sign in as the agent and use `GET /hubs` to obtain a valid hub `_id`.
2. In Postman, send `PATCH /hubs/<hub-id>` with the agent token. This endpoint toggles the hub's operational state and invalidates the cache; it does not need a request body.
3. Immediately send `GET /hubs`. Confirm the response header is `X-Cache: MISS`; record the Postman response time.
4. Send `GET /hubs` again without an intervening update. Confirm `X-Cache: HIT`; record the response time.
5. Repeat steps 2–4 until you have **three MISS times and three HIT times**. A PATCH between pairs forces a new MISS.
6. If you toggle a hub an odd number of times, toggle it once more afterward to restore its original operational state. Check `GET /hubs` to confirm the final state.
7. For screenshots, capture one MISS response with its `X-Cache` header and time (`18-cache-miss.png`), one HIT response (`19-cache-hit.png`), and a legible table containing all six measurements (`20-cache-measurements.png`).
8. Calculate each average as `(time 1 + time 2 + time 3) / 3`. Replace the existing Node-fetch sample values in the README cache table with the actual Postman measurements and update the interpretation sentence. Do not label old Node-fetch measurements as Postman results.

### API-04 — Validation and database error mapping

1. Send `POST /parcels` with a missing/blank destination, non-numeric weight, or invalid service type. Show HTTP **400** and the structured JSON message.
2. Register an email that already exists with `POST /auth/register`. Show HTTP **409** and the safe message; do not show a password in the capture.
3. If you capture an invalid ObjectId error, show HTTP **400** and the structured response.
4. Save at least one clear error response as `21-api-validation-error.png`. Make sure no stack trace or password hash appears.

### DB-01 — MongoDB collections and seeded records

1. Open MongoDB Compass and connect to the local/Atlas database configured for this project.
2. Show the database and the exact `Customer`, `Hub`, and `Parcel` collections in the sidebar: `22-mongodb-collections.png`.
3. In `Hub`, show at least three records, including one where `isOperational` is `false`: `23-mongodb-hubs.png`.
4. In `Parcel`, show the demo tracking IDs, customer/hub references, service type, charge, and status: `24-mongodb-parcels.png`.
5. If showing customer records, hide the `password` field. Never include a password hash in the report.

### API-05 — Asynchronous notification

1. Keep the backend terminal visible while you create a new parcel from the customer UI or with Postman.
2. Wait for all three lines: `[NOTIFY] start`, the completed `[POST] [/api/v1/parcels] [201] [...]` request-logger line, and `[NOTIFY] done`.
3. Confirm the request-logger line appears before `[NOTIFY] done`.
4. Capture the terminal as `25-async-notification.png`. Make sure the timestamps and ordering can be read; crop/redact any personal email if it is not a demo account.

## 5. Assemble the report PDF

Use Word, Google Docs, or another editor that exports to PDF. Suggested structure:

1. **Cover:** `SwiftParcel Courier Booking & Tracking System`, ITUE301 Set A, your name/roll number/batch, date, public GitHub URL, and final commit SHA.
2. **Task 1 — Frontend:** UI-01, UI-03, UI-04, UI-05, and UI-06. Add short captions describing the evidence.
3. **Task 2 — API consumption and performance:** customer parcel result, PERF-01, PERF-02, PERF-03, and the final two-row bundle-size table from README.
4. **Task 3 — REST API and middleware:** the login/authorization and parcel API Postman results, including a 401/403 or 404 example.
5. **Task 4 — MongoDB and validation:** MongoDB collections/hubs/parcels plus one structured 400/409 database/validation response.
6. **Task 5 — Cache and background work:** the six Postman timings and averages, cache HIT/MISS screenshots, asynchronous notification log, and the README scaling analysis.
7. **Optional UI polish:** light/dark theme and admin dashboard, if the report remains readable and within any faculty page limit.

For each image, add a short caption such as “Figure 3. Express parcel estimate for 2 kg: ₹135.” Keep text and screenshots readable at normal PDF zoom. Include the Richardson Maturity Model justification and scaling analysis as selectable text in the report or reference the corresponding README sections.

Export the PDF with this exact filename:

```text
[24IT032]_SetA_Report.pdf
```

Before submission, reopen the exported PDF and check every page, image, URL, and SHA. Do not submit this Markdown guide in place of the PDF.

## 6. Final submission checklist

- [ ] Fresh Postman cache test has three MISS and three HIT measurements; README table and averages match those results.
- [ ] Actual build and browser Network screenshots show the separate Agent Panel chunk and lazy request.
- [ ] API, database, and asynchronous notification evidence is captured and readable.
- [ ] Screenshots contain no real `.env` values, passwords, bearer tokens, password hashes, or unintended personal data.
- [ ] `[24IT032]_SetA_Report.pdf` exists and has been reopened for a final check.
- [ ] Final public GitHub URL and final commit SHA are copied after the last commit. From PowerShell, get the SHA with:

  ```powershell
  git rev-parse HEAD
  ```

- [ ] Submit both the repository URL + SHA and the PDF through the faculty Google Form before its deadline.

The form URL was not provided with the project files. Confirm the correct faculty form before submitting.
