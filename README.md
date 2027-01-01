# CampusDesk

A full-stack web application where students report campus and hostel problems and track them until they are resolved by maintenance staff.

---

## Architecture Diagram

```mermaid
flowchart LR
    subgraph Frontend ["Frontend (React + Vite :5173)"]
        UI[Pages & Components]
        AX[Axios API Service]
        UI --> AX
    end

    subgraph Backend ["Backend (Node.js + Express :5000)"]
        RT[Express Routes]
        MW[JWT & Role Middleware]
        CT[Controllers]
        RT --> MW --> CT
    end

    subgraph Database ["Database (MySQL)"]
        DB[(campusdesk)]
    end

    AX -- "REST API (Bearer JWT)" --> RT
    CT -- "mysql2 (Parameterized SQL)" --> DB
```

---

## Ticket Lifecycle

```mermaid
stateDiagram-v2
    [*] --> open : Student creates ticket
    open --> assigned : Admin assigns staff
    assigned --> in_progress : Staff starts work
    in_progress --> resolved : Staff marks resolved
    assigned --> resolved : Staff marks resolved
    resolved --> [*]
```

---

## Database Schema (ER Diagram)

```mermaid
erDiagram
    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        enum role "student | staff | admin"
        timestamp created_at
    }

    TICKETS {
        int id PK
        varchar title
        text description
        enum category "wifi | projector | water | hostel | other"
        varchar block
        varchar floor
        enum status "open | assigned | in_progress | resolved"
        int created_by FK
        int assigned_to FK "nullable"
        timestamp created_at
        timestamp resolved_at "nullable"
    }

    USERS ||--o{ TICKETS : "creates (created_by)"
    USERS ||--o{ TICKETS : "assigned to (assigned_to)"
```

---

## Folder Structure

```
CampusDesk/
├── client/                     # React (Vite) frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── TicketFilters.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── NewTicket.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── StaffDashboard.jsx
│   │   │   └── StudentDashboard.jsx
│   │   ├── services/
│   │   │   └── api.js          # Axios instance + JWT interceptor
│   │   ├── App.jsx
│   │   ├── index.css           # Dark theme, responsive CSS
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js          # Proxies /api to localhost:5000
│
├── server/                     # Node.js + Express backend
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── ticketController.js
│   │   ├── db/
│   │   │   ├── pool.js         # mysql2 connection pool
│   │   │   └── seed.js         # Seeds admin, staff, and student
│   │   ├── middleware/
│   │   │   └── auth.js         # JWT auth & role authorization
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── ticketRoutes.js
│   │   └── index.js            # Express entry point
│   ├── .env.example
│   ├── package.json
│   └── schema.sql              # Database & table definitions
│
├── .gitignore
└── README.md
```

---

## Tech Stack
- **Frontend:** React 18 (Vite), React Router, Axios, plain CSS (dark theme, responsive)
- **Backend:** Node.js, Express
- **Database:** MySQL with `mysql2` (parameterized SQL queries, no ORM)
- **Authentication:** JWT (`jsonwebtoken`) + `bcrypt`

---

## API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register a new **student** account |
| `POST` | `/api/auth/login` | Public | Login and receive JWT token |
| `POST` | `/api/tickets` | Student | Create a new ticket |
| `GET` | `/api/tickets` | Authenticated | List tickets scoped by role (`?status=&category=&block=`) |
| `GET` | `/api/staff` | Admin | List all staff members |
| `PATCH` | `/api/tickets/:id/assign` | Admin | Assign a ticket to a staff member |
| `PATCH` | `/api/tickets/:id/status` | Assigned Staff | Update status to `in_progress` or `resolved` |

---

## Local Setup

### 1. Database Setup
1. Start MySQL and execute `server/schema.sql`:
   ```powershell
   mysql -u root -p < server/schema.sql
   ```
2. Copy `server/.env.example` to `server/.env` and set your `DB_PASSWORD` and `JWT_SECRET`.

### 2. Backend Setup
```powershell
cd server
npm install
npm run seed
npm run dev
```
Runs on `http://localhost:5000`.

### 3. Frontend Setup
```powershell
cd client
npm install
npm run dev
```
Runs on `http://localhost:5173`.

---

## Seeded Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@campusdesk.edu` | `password123` |
| Staff | `staff@campusdesk.edu` | `password123` |
| Student | `student@campusdesk.edu` | `password123` |

---

## Contributors
- [@mratulsingh09](https://github.com/mratulsingh09)
- [@Zephyr4772](https://github.com/Zephyr4772)
