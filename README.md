# CrisisHub — Disaster Management System

Production-ready DMS built with **Spring Boot 3** + **React 18** + **MySQL 8**.

---

## 📁 Project Structure

```
DMS/
├── backend/          # Spring Boot 3.x Maven project
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/dms/
│       │   ├── config/         # Security, WebSocket, CORS
│       │   ├── controller/     # REST controllers
│       │   ├── dto/            # Request/Response DTOs
│       │   ├── model/          # JPA entities
│       │   ├── repository/     # Spring Data repos
│       │   ├── security/       # JWT filter + util
│       │   ├── service/        # Business logic
│       │   └── websocket/      # EventPublisher
│       └── resources/
│           ├── application.properties
│           ├── schema.sql      # DB schema (DDL)
│           └── data.sql        # Seed data
└── frontend/         # React 18 + Vite project
    ├── src/
    │   ├── api/      # Axios instances per module
    │   ├── components/ # Shared UI components
    │   ├── context/  # AuthContext (JWT in-memory)
    │   ├── hooks/    # WebSocket, alerts, incidents hooks
    │   └── pages/    # All page components
    └── package.json
```

---

## ⚡ Quick Start

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+
- MySQL 8.x running on localhost:3306

---

### Step 1 — Database Setup

```sql
-- Connect to MySQL and run:
CREATE DATABASE dms_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

The schema and seed data are auto-applied by Spring Boot on first run.

---

### Step 2 — Configure MySQL Password

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.password=YOUR_MYSQL_PASSWORD_HERE
```

> Only this one line needs to change. Everything else is pre-configured.

---

### Step 3 — Start the Backend

```bash
cd DMS/backend
mvn spring-boot:run
```

Backend starts on **http://localhost:8080**

---

### Step 4 — Start the Frontend

```bash
cd DMS/frontend
npm install       # first time only
npm run dev
```

Frontend starts on **http://localhost:5173**

---

## 🔑 Default Login Credentials

| Email | Password | Role |
|---|---|---|
| `admin@dms.gov` | `password123` | ADMIN (full access) |
| `operator@dms.gov` | `password123` | OPERATOR (create/update) |
| `viewer@dms.gov` | `password123` | VIEWER (read-only) |

---

## 🏗 Architecture Overview

### Backend (Spring Boot 3)
- **JWT Auth** — Stateless JWT authentication via `JwtAuthFilter`
- **Role-Based Access** — `@PreAuthorize` guards on all write endpoints
- **WebSocket** — STOMP over SockJS at `/ws`, topics: `/topic/incidents`, `/topic/alerts`, `/topic/resources`
- **JPA/Hibernate** — Auto DDL via `schema.sql`, seed via `data.sql`

### Frontend (React 18)
- **JWT Storage** — Token stored in module-level variable (NOT localStorage) 
- **Axios Interceptor** — Auto-attaches `Authorization: Bearer <token>`
- **React Query** — Server state management with auto-cache invalidation
- **WebSocket Hook** — `useWebSocket` subscribes to all 3 topics
- **Real-time Toasts** — Bottom-right toast per WebSocket event

---

## 📡 REST API Reference

### Authentication
| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Returns JWT token |

### Incidents
| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/incidents` | All | List with filters + pagination |
| GET | `/api/incidents/{id}` | All | Get single incident |
| GET | `/api/incidents/{id}/logs` | All | Get audit trail |
| POST | `/api/incidents` | ADMIN, OPERATOR | Create incident |
| PUT | `/api/incidents/{id}` | ADMIN, OPERATOR | Update incident |
| PATCH | `/api/incidents/{id}/status?status=RESOLVED` | ADMIN, OPERATOR | Update status |
| POST | `/api/incidents/{id}/assign-team?teamId=1` | ADMIN, OPERATOR | Assign team |
| POST | `/api/incidents/{id}/assign-resource` | ADMIN, OPERATOR | Assign resource |
| DELETE | `/api/incidents/{id}` | ADMIN | Delete incident |

### Teams
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/teams` | List teams |
| POST | `/api/teams` | Create team |
| PUT | `/api/teams/{id}` | Update team |
| DELETE | `/api/teams/{id}` | Delete team |

### Resources
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/resources` | List resources |
| GET | `/api/resources/availability` | Availability stats |
| POST | `/api/resources` | Create resource |
| PUT | `/api/resources/{id}` | Update resource |
| DELETE | `/api/resources/{id}` | Delete resource |

### Alerts
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/alerts` | List alerts (filter by `?acknowledged=false`) |
| GET | `/api/alerts/unread` | Unread alerts list |
| GET | `/api/alerts/count` | Unread count |
| POST | `/api/alerts` | Create manual alert |
| PATCH | `/api/alerts/{id}/acknowledge` | Acknowledge alert |

### Reports
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/summary` | KPI summary |
| GET | `/api/reports/by-type` | Counts by incident type |
| GET | `/api/reports/by-severity` | Counts by severity |
| GET | `/api/reports/trend?days=30` | Daily incident count |
| GET | `/api/reports/response-time-trend` | Avg response time per day |
| GET | `/api/reports/export?format=csv` | Stream CSV download |

---

## 🔌 WebSocket Events

Connect to `/ws` with SockJS + STOMP:

```js
const client = new Client({
  webSocketFactory: () => new SockJS('/ws'),
  connectHeaders: { Authorization: `Bearer ${token}` }
})

client.subscribe('/topic/incidents', msg => { /* IncidentResponse JSON */ })
client.subscribe('/topic/alerts',    msg => { /* AlertResponse JSON */ })
client.subscribe('/topic/resources', msg => { /* Resource JSON */ })
```

Triggered by: incident create/update/status-change, alert creation, resource assignment.

---

## 🎨 UI Features

- 🌑 **Dark theme** with deep navy palette
- 🔴 **Live indicator** pulsing in topbar
- 🕐 **Real-time clock** in topbar header  
- 🔔 **Alert bell** with unread badge count
- 📊 **Recharts** bar, pie, and line charts
- 💀 **Loading skeletons** on all data tables
- ✨ **Toast notifications** per WebSocket event
- 📋 **Slide-in detail panel** for incident inspection
- 🎨 **Color-coded severity** badges (red/amber/blue/green)
- 📱 Responsive sidebar with mobile collapse

---

## 🛠 Troubleshooting

| Issue | Solution |
|---|---|
| `Access denied` on API calls | Check JWT token attached, role has permission |
| `Connection refused :8080` | Ensure backend is running, check port |
| `Unknown database dms_db` | Run `CREATE DATABASE dms_db` in MySQL |
| WebSocket not connecting | Ensure `/ws` path is not blocked by firewall |
| `Bad credentials` on login | Verify seed data inserted, password is `password123` |
| CORS error | Check `cors.allowed-origins` in `application.properties` matches frontend port |
