# SwiftParcel — Every Parcel Has a Story.

**ITUE301 Advanced Web Development Frameworks — Practical Examination Project**  
A full-stack courier booking and parcel tracking system built with React, Vite, Node.js, Express, MongoDB, Mongoose, JWT, `node-cache`, and Node.js `EventEmitter`.

---

## 1. Project Overview

SwiftParcel allows customers to register, sign in, book parcels from operational hubs with live fare calculation, view and filter their shipments, and cancel booked parcels. Delivery agents have a dedicated lazy-loaded operations console and API endpoints to update parcel status transitions (`booked → in-transit → out-for-delivery → delivered`) and toggle hub operational status.

---

## 2. Technology Stack

- **Frontend:** React 19, Vite 6, React Router DOM 7, JavaScript
- **Backend:** Node.js, Express 5, CORS, dotenv
- **Database:** MongoDB + Mongoose 8
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`, 1h expiry) + `bcrypt`
- **Caching:** `node-cache` (60s TTL on `GET /api/v1/hubs`)
- **Background Processing:** Node.js `EventEmitter` (`parcel-booked` async notification)

---

## 3. Folder Structure

```text
EPE/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── seed/
│   │   └── seedHubs.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── App.jsx
│   │   ├── config.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 4. MongoDB Setup Instructions

1. Ensure MongoDB Community Server is installed and running locally on port `27017` (default URI: `mongodb://127.0.0.1:27017/swiftparcel`).
2. Verify MongoDB is accepting connections (e.g., via MongoDB Compass or `mongosh`).
3. Run the idempotent hub seed script from `backend/`:
   ```powershell
   cd backend
   npm run seed
   ```
   This upserts 3 hubs (`Ahmedabad Hub` - operational, `Surat Hub` - operational, `Vadodara Hub` - not operational) without creating duplicates on repeated runs.

---

## 5. Backend Installation & Run Commands

```powershell
cd backend
npm install
npm run seed
npm start
```

For development with auto-reload:
```powershell
cd backend
npm run dev
```

Verify server health at `GET http://localhost:5000/health`.

---

## 6. Frontend Installation & Run Commands

```powershell
cd frontend
npm install
npm run dev
```

To build for production:
```powershell
cd frontend
npm run build
```

---

## 7. Environment Variable Setup

Never commit `.env` files. Copy the example templates:

- **Backend (`backend/.env` from `backend/.env.example`):**
  ```env
  MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
  JWT_SECRET=replace_with_a_long_random_secret
  PORT=5000
  ```

- **Frontend (`frontend/.env` from `frontend/.env.example`):**
  ```env
  VITE_API_URL=http://localhost:5000
  ```

---

## 8. API Endpoints & Access Roles

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Server & MongoDB connection status |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (always assigns `customer` role) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and issue 1h JWT |
| `GET` | `/api/v1/hubs` | Public | List all hubs (cached with `node-cache`, 60s TTL) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Update hub `isOperational` and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Book a parcel (server-calculated charge + async notification) |
| `GET` | `/api/v1/parcels/my` | Customer | Get logged-in customer's parcels (newest first, populated hub) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancel a `booked` parcel |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance status (`booked → in-transit → out-for-delivery → delivered`) |

---

## 9. Richardson Maturity Model Level

**Level 2 (Resources + HTTP Verbs + Status Codes)**  
SwiftParcel models domain entities as pluralized resource URIs (`/api/v1/hubs`, `/api/v1/parcels`) and uses semantic HTTP methods (`GET`, `POST`, `PATCH`) with appropriate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

## 10. Lazy Loading & Bundle Size Evidence

`AgentPanel` is loaded dynamically with `React.lazy()` and `<Suspense fallback={<div>Loading agent tools…</div>}>` in `frontend/src/App.jsx`.

| Build State | Main JS Bundle (`index-*.js`) | Separate `AgentPanel` Chunk | Notes |
|---|---|---|---|
| Before lazy loading (Task 1 baseline) | `280.64 kB` (`87.96 kB` gzip) | None | Single JS chunk |
| After lazy loading + Task 2 API integration | `284.87 kB` (`89.53 kB` gzip) | `2.06 kB` (`0.76 kB` gzip) | `AgentPanel-BiM-DN2-.js` split into separate chunk |

### How to Verify Lazy Loading in Chrome DevTools
1. Run `npm run build` and `npm run preview` inside `frontend/`.
2. Open Chrome DevTools → **Network** tab, select **Slow 3G**, and check **Disable cache**.
3. Sign in as a customer and open `/my-parcels` — observe that `AgentPanel-*.js` is **not** downloaded.
4. Sign in as an agent and navigate to `/agent` — observe the `Loading agent tools…` fallback briefly, and confirm `AgentPanel-*.js` downloads on demand.

---

## 11. Cache MISS / HIT Measurement (`GET /api/v1/hubs`)

### How to Measure in Postman
1. Send `GET http://localhost:5000/api/v1/hubs` (Request 1 — `X-Cache: MISS`). Record the response time in ms.
2. Wait 61 seconds (or update a hub via `PATCH /api/v1/hubs/:id` to invalidate `hubs:all`) before each subsequent MISS measurement (Requests 2 and 3).
3. Immediately after each MISS, send `GET http://localhost:5000/api/v1/hubs` again to record the corresponding `X-Cache: HIT` response time.

| Request | MISS response time | HIT response time |
|---|---|---|
| 1 | To be measured | To be measured |
| 2 | To be measured | To be measured |
| 3 | To be measured | To be measured |
| Average | Calculate from actual measurements | Calculate from actual measurements |

---

## 12. Three-Instance Scaling Analysis

If the SwiftParcel backend is deployed as three separate Node.js instances behind a load balancer, each instance maintains its own isolated in-memory `node-cache` and its own in-process `EventEmitter`. A `PATCH /api/v1/hubs/:id` cache invalidation on Instance A would leave stale `hubs:all` data in Instances B and C, and an emitted `parcel-booked` event is never visible to other instances. To keep the backend stateless and horizontally scalable, replace `node-cache` with a shared external cache such as **Redis**, and replace the in-process `EventEmitter` with a shared message broker such as **RabbitMQ** or **Redis Streams**.

---

## 13. Testing Instructions & Report Structure (`[RollNo]_SetA_Report.pdf`)

### Running End-to-End Tests
1. Start MongoDB on `127.0.0.1:27017`.
2. Start the backend (`cd backend && npm start`).
3. Start the frontend (`cd frontend && npm run dev`).
4. Test registration, login, parcel booking, client-side filtering, cancellation, agent status progression, `X-Cache: MISS/HIT`, and `[NOTIFY] start` / `[NOTIFY] done` server logs.

### Report Screenshot Checklist (`[RollNo]_SetA_Report.pdf`)
Include the following sections and captured screenshots in your submission PDF:
1. **Frontend Tracking & Filtering:** `[Placeholder: MyParcelsPage showing parcel cards, status badges and filter]`
2. **Parcel Booking (201 Created):** `[Placeholder: Postman POST /api/v1/parcels returning 201]`
3. **Validation / Duplicate Error (400 or 409):** `[Placeholder: Postman showing a 400 or 409 error]`
4. **Vite Code Splitting Build Output:** `[Placeholder: Build output showing separate AgentPanel chunk]`
5. **Slow 3G Lazy Loading:** `[Placeholder: Chrome DevTools Network tab under Slow 3G showing AgentPanel chunk loading only on /agent]`
6. **Hub Caching Headers:** `[Placeholder: Postman X-Cache MISS and HIT headers]`
7. **Non-Blocking EventEmitter Logs:** `[Placeholder: Backend console showing POST /api/v1/parcels response log before [NOTIFY] done]`
8. **Database Persistence:** `[Placeholder: MongoDB Compass showing a saved Parcel document]`
