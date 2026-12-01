# Bellmont — Restaurant Staff Console

A web app for restaurant staff: reservations, a live floor plan, order taking, a kitchen display and a daily dashboard — one console with a separate workspace for each role (admin, waiter, kitchen).

The frontend works with a real REST + Socket.IO backend ([restaurant-bellmont-backend](https://github.com/greatpersonn/restaurant-bellmont-backend), NestJS + PostgreSQL).

**Live demo:** [restaurant-admin-five-tau.vercel.app](https://restaurant-admin-five-tau.vercel.app) — sign in with one of the [demo accounts](#demo-accounts).

> The demo is public, so its data may have been changed by other visitors. The first request after a long pause can take a few seconds while the free server wakes up.

---

## Features

### Roles and access

- Sign in with a session cookie (httpOnly JWT, nothing stored in localStorage)
- Three roles with their own home page and navigation: **admin**, **waiter**, **kitchen**
- Protected routes per role, and actions the server would reject for a role are hidden (`useHasRole`)

### Floor plan (admin, waiter)

- Tables by zone (Main hall / Terrace / Bar) with color-coded statuses: free, reserved, busy
- Table panel adapts to the status:
  - **Free table** — choose guests, build an order from the menu, send it to the kitchen
  - **Reserved table** — upcoming reservation details; _Seat & send to kitchen_ creates the order and seats the reservation
  - **Busy table** — order details (items, notes, prices at order time, subtotal), _Mark served_ → _Close table_, add or change items while the order is still new, cancel the order
- Order drafts survive switching tables and closing the menu (Redux)
- **Manage tables** (admin): add, edit and delete tables of a zone in a modal

### Kitchen display (all roles, actions for admin and kitchen)

- Board with New / Cooking / Ready to serve columns, oldest orders first
- Cards show the table, order number, waiter, elapsed time (highlighted when late) and item notes
- _Start cooking_ / _Mark ready_, only the clicked card is blocked while it updates
- Live indicator: the board updates by itself and shows when the connection is lost

### Reservations (admin, waiter)

- 7-day day picker with booking counts, status filters
- Create and edit in a modal form with validation; assign a real table (only tables with enough seats)
- Status actions follow the server rules: _Confirm_ (pending), _Seat_ (confirmed), _Cancel_ with confirmation

### Menu (all roles, management for admin)

- Dishes by category, tags, availability switch (admin, kitchen)
- Add, edit and delete dishes: price entered in dollars and stored in cents, tags as chips; edit sends only changed fields
- Manage categories: add, rename, delete

### Dashboard (admin)

- Revenue, orders, tables occupied and reservations for today
- Revenue by hour chart (Recharts), top dishes, active orders, next reservations
- Updates in real time

### Staff (admin)

- Staff list with a role filter, role badges and an active switch
- Add a staff member (name, email, password, role) and change roles
- Deactivated staff can't sign in; an admin can't deactivate themselves or change their own role

---

## Tech stack

- **React 19** + **TypeScript** (strict mode), **Vite**
- **Tailwind CSS v4** with design tokens in `@theme`
- **React Router 7** — layout routes and nested role guards
- **TanStack Query v5** — server state, optimistic updates, cache invalidation
- **Redux Toolkit** — client-only state (order drafts, connection status)
- **Socket.IO client** — realtime updates
- **axios** — API client with credentials and a server-error interceptor
- **React Hook Form** + **Zod** — forms and schema validation
- **Recharts**, **date-fns**, **react-hot-toast**, **lucide-react**
- ESLint + Prettier

---

## Architecture highlights

- **Server state vs client state.** Everything that lives on the server (dishes, tables, orders, reservations, stats, staff) goes through TanStack Query. Redux holds only what exists on the client: per-table order drafts and the realtime connection status.
- **Realtime by invalidation.** The socket only says _"something changed"_ (`order.updated`, `reservation.created`, …); the matching query keys are invalidated and fresh data is fetched from the REST API. After a reconnect everything is refetched, so missed events are not a problem.
- **Hierarchical query keys.** `['orders']` (kitchen) and `['orders', id]` (table panel) are refreshed by a single `invalidateQueries({ queryKey: ['orders'] })`.
- **Type-safe models with discriminated unions.** A table's `activeOrder` and `nextReservation` exist only for the statuses where the server sends them; modal state is a single union (`closed | create | edit | delete`).
- **Adapting to the API contract.** Prices in cents, lists as `{ data, meta }`, strict request schemas: request bodies are built explicitly and edits send only changed fields.
- **Sequential mutations.** Seating a reservation runs `POST /orders` → `confirmed` → `seated` with `mutateAsync`, stopping at the first error.
- **Reusable UI kit.** `Button` (variants), `Badge`, `Card`, `FilterChip`, `Switch`, `FormField`, `Modal` (portal), `ConfirmDialog`, compound `Table`, `PageHeader`.
- **Accessibility.** Labelled form fields and errors (`aria-invalid`, `aria-describedby`), `useId` for unique ids, keyboard-friendly toggles and chips, status always shown as text, not color alone.

---

## Deployment

| Part                     | Hosting                                                       |
| ------------------------ | ------------------------------------------------------------- |
| Frontend                 | **Vercel**                                                    |
| Backend (NestJS, Docker) | **Render** — a fork of the backend with `trust proxy` enabled |
| Database (PostgreSQL 16) | **Neon**                                                      |

```
browser ──► Vercel (restaurant-admin…vercel.app)
              ├─ /            → the React app
              ├─ /api/*       → proxied to Render
              └─ /socket.io/* → proxied to Render (long polling)
```

- **Why a proxy.** The session lives in an httpOnly cookie. Vercel and Render are different sites, and Safari and every iOS browser block cross-site cookies. Proxying `/api` and `/socket.io` through Vercel keeps the cookie first-party, so sign-in works in all browsers.
- **Realtime in production** uses Socket.IO long polling, since Vercel rewrites don't support WebSocket. Events still arrive instantly; locally the client uses WebSocket.
- **Config.** `VITE_API_URL=/api/v1` in production (relative, same origin); the socket URL is resolved against `window.location.origin`. All rewrites, including the SPA fallback to `index.html`, are in `vercel.json`.
- Server secrets (`JWT_SECRET`, `DATABASE_URL`) live only in Render's environment; the frontend has no secrets.

---

## Project structure

```
src/
├── api/            # API client (axios), socket URL, requests per resource
├── app/            # Providers (Redux, TanStack Query)
├── components/     # Shared components (Modal, PageHeader, ProtectedRoute)
│   └── ui/         # UI kit
├── features/       # Feature modules: hooks, components, constants
│   ├── auth/
│   ├── dashboard/
│   ├── floor/
│   ├── kitchen/
│   ├── menu/
│   ├── orders/
│   ├── reservations/
│   └── staff/
├── hooks/          # Shared hooks (useNow, useRealtime)
├── layouts/        # App layout and sidebar
├── lib/            # Helpers (formatPrice, formatElapsed)
├── pages/          # Route-level pages
├── store/          # Redux store, slices, typed hooks
└── types/          # Shared domain types
```

---

## Getting started

### 1. Backend

Run the [backend](https://github.com/greatpersonn/restaurant-bellmont-backend) with Docker (see its README). The API runs on `http://localhost:3000`, Swagger on `http://localhost:3000/api/docs`.

### 2. Frontend

```bash
git clone https://github.com/Liv-O/restaurant-admin.git
cd restaurant-admin
npm install
cp .env.example .env.local   # VITE_API_URL=http://localhost:3000/api/v1
npm run dev
```

### Demo accounts

| Role    | Email                      | Password   |
| ------- | -------------------------- | ---------- |
| Admin   | `anna@bellmont.example`    | `password` |
| Waiter  | `waiter@bellmont.example`  | `password` |
| Kitchen | `kitchen@bellmont.example` | `password` |

### Scripts

| Command             | Description                      |
| ------------------- | -------------------------------- |
| `npm run dev`       | Start the dev server             |
| `npm run build`     | Type-check and production build  |
| `npm run preview`   | Preview the production build     |
| `npm run lint`      | Run ESLint                       |
| `npm run typecheck` | Run the TypeScript compiler only |
| `npm run format`    | Format code with Prettier        |

---

## Roadmap

- [x] UI kit and design tokens
- [x] Login and role-based access (admin / waiter / kitchen)
- [x] Real API with TanStack Query
- [x] Menu: categories, availability, dish and category management
- [x] Reservations: create, edit, statuses, table assignment
- [x] Floor plan: zones, statuses, table panel, table management
- [x] Orders: drafts (Redux), send to kitchen, edit while new, serve, close, cancel
- [x] Kitchen display
- [x] Realtime updates (Socket.IO)
- [x] Dashboard
- [x] Staff management
- [x] Deployment (Vercel + Render + Neon)
- [ ] Polish: error boundary, loading and empty states, filters in the URL, tablet layout

---

## Known limitations

- Items can be added or changed only while an order is **new** (backend rule).
- A table is shown as reserved only within 2 hours before the reservation (backend rule).
- Dashboard stats cover today only.
- Staff names and emails can't be edited, and staff can't be deleted — only deactivated (backend rule).
- Order drafts are kept in memory and are lost on page reload.
- One line per dish in a draft: the same dish cannot have two different notes.
- Preview deployments on Vercel can't sign in: the backend allows only the production origin.
- Not implemented: dish photos (needs external file storage), pagination (not supported by the API yet), assigning an order to another waiter.

---

## Credits

- Backend: [restaurant-bellmont-backend](https://github.com/greatpersonn/restaurant-bellmont-backend) — built by [greatpersonn](https://github.com/greatpersonn).
  I built the frontend in this repository, integrated it with the API and deployed both parts
  (the backend runs from a fork with a small proxy-related change).

## Author

**Olha Shapoval**

- GitHub: [@Liv-O](https://github.com/Liv-O)
- LinkedIn: [olha-shapoval-olha](https://www.linkedin.com/in/olha-shapoval-olha/)
