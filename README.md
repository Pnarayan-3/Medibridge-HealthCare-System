# MediBridge — Healthcare Management System

A full-stack healthcare management platform that unifies diagnostics, appointments, prescriptions, test results, health plans, notifications, and an integrated health store into one secure system.

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| **Backend** | Spring Boot (Java) | 4.0.5 / Java 17 |
| **Frontend** | React + Vite | React 19 / Vite 8 |
| **Database** | MySQL | 8.x |
| **Authentication** | JWT (jjwt) | 0.12.6 |
| **API Docs** | Swagger / SpringDoc OpenAPI | 3.0.2 |
| **PDF Generation** | OpenPDF | 2.0.3 |
| **Email** | Spring Mail (Gmail SMTP) | — |
| **Charts** | Recharts | 3.8.1 |
| **HTTP Client** | Axios | 1.15.0 |
| **State Management** | TanStack React Query | 5.97.0 |
| **Animations** | Framer Motion | 12.38.0 |
| **Icons** | Lucide React | 1.8.0 |
| **Testing** | JUnit 5 + Mockito | — |

---

## Project Structure

```
Capstone-Project/
├── healthcare-system/          # Spring Boot Backend
│   ├── src/main/java/com/healthcare/healthcare_system/
│   │   ├── config/             # Security, CORS, OpenAPI, DataSeeder
│   │   ├── controller/         # 19 REST controllers (124 endpoints)
│   │   ├── dto/                # Data Transfer Objects + Auth DTOs
│   │   ├── entity/             # 16 JPA entities
│   │   ├── exception/          # Global exception handler + custom exceptions
│   │   ├── repository/         # 18 JPA repositories
│   │   ├── scheduler/          # Health plan auto-expiry scheduler
│   │   ├── security/           # JWT filter, util, rate limiter
│   │   └── service/            # 17 service interfaces + implementations
│   ├── src/main/resources/
│   │   └── application.properties
│   ├── src/test/               # 157 unit tests (20 test classes)
│   └── pom.xml
│
├── medibridge-frontend/        # React Frontend
│   ├── src/
│   │   ├── app/                # AppRouter (routing configuration)
│   │   ├── components/
│   │   │   ├── layout/         # AppShell, Sidebar, Topbar, PublicLayout
│   │   │   └── ui/             # Reusable UI components (12 components)
│   │   ├── context/            # AuthContext (JWT + session management)
│   │   ├── hooks/              # useAuth hook
│   │   ├── pages/
│   │   │   ├── app/            # 16 protected pages (dashboard, patients, etc.)
│   │   │   └── public/         # 9 public pages (login, register, etc.)
│   │   ├── services/           # API client, auth service, healthcare service
│   │   ├── styles/             # CSS tokens (light/dark theme variables)
│   │   └── utils/              # PDF download utility
│   └── package.json
│
└── README.md
```

---

## Features

### Authentication & Security
- JWT-based stateless authentication with role-based authorization (ADMIN / USER)
- BCrypt password encoding
- OTP-based password reset via email (6-digit, 10-minute expiry)
- GDPR consent tracking (consent checkbox + timestamp for users)
- Rate limiting to prevent API abuse
- Auto-logout on 401 (deleted user detection)
- Dark mode / Light mode toggle (persisted in localStorage)

### Patient Features
| Feature | Description |
|---|---|
| **Patient Profile** | Register medical profile (BMI auto-calculated), upload profile image (max 5MB) |
| **Dashboard** | Personal stats — upcoming appointments, active subscriptions, quick navigation |
| **Appointments** | Book appointments, pay (Card/UPI/Net Banking/Cash with 18% GST), reschedule, download PDF receipts, calendar view |
| **Prescriptions** | View prescriptions, download/print PDF with full medical details |
| **Diagnostics** | Browse diagnostic centers & tests, view personal diagnostic journey |
| **Test Results** | View test readings with condition status (Normal/Abnormal) |
| **Health Plans** | Browse & filter plans, purchase with payment + promo codes (MEDI10, HEALTH20, WELCOME50) |
| **Purchased Plans** | View subscriptions, download payment receipts |
| **Health Store** | Browse products, place orders with payment, track order status (Processing → Shipped → Delivered) |
| **Notifications** | View received email/SMS notifications |
| **Profile & Reviews** | View account info, submit star ratings & reviews |

### Admin Features
| Feature | Description |
|---|---|
| **Dashboard** | System-wide analytics — 6 charts (revenue, trends, distributions), inline approve/reject appointments |
| **Patient Management** | View & edit all patients system-wide |
| **Appointment Management** | Approve, reject, reschedule, update, delete any appointment |
| **Prescription Management** | Create & update prescriptions for patients |
| **Diagnostics Management** | Full CRUD for diagnostic centers and tests with center-test mapping |
| **Test Results Management** | Add, update, delete test results |
| **Health Plan Management** | Full CRUD for health plans, toggle active/inactive |
| **Subscription Management** | View all purchased plans, cancel active subscriptions, filter by username |
| **Notification Management** | Send 4 types: appointment reminders, test result alerts, email, SMS |
| **Product & Order Management** | Full CRUD for products (with image upload), manage order fulfillment workflow |
| **User Management** | View all users, delete users (cascade deletes all related data) |
| **Audit Logs** | View all system actions (CREATE/UPDATE/DELETE/APPROVE/REJECT/PAYMENT), export CSV |
| **Monthly Reports** | Generate & download monthly PDF reports (revenue, appointments, orders) |

---

## Entity Relationship Overview

```
User ──(1:1)──→ Patient
Patient ──(1:N)──→ Appointments, Prescriptions, PurchasedHealthPlans, ProductOrders, NotificationLogs
Appointment ──(N:M)──→ DiagnosticTests
Appointment ──(1:N)──→ TestResults, Prescriptions, NotificationLogs
Appointment ──(1:1)──→ Payment
DiagnosticCenter ──(N:M)──→ DiagnosticTests
PurchasedHealthPlan ──(N:1)──→ HealthPlan
PurchasedHealthPlan ──(1:1)──→ Payment
ProductOrder ──(N:1)──→ Product
ProductOrder ──(1:1)──→ Payment
User ──(1:N)──→ PasswordResetOtp
```

All relationships cascade on delete — deleting a User removes the Patient and all associated data.

---

## Prerequisites

- **Java 17** or higher
- **Node.js 18+** and **npm**
- **MySQL 8.x**
- **Maven** (or use the included `mvnw` wrapper)
- A **Gmail account** with App Password for email notifications 

---

## Getting Started

### 1. Database Setup

```sql
CREATE DATABASE healthcare_db;
```

The application includes an **automatic data seeder** that populates the database with ~50 sample records on first startup (see [Database Seeding](#database-seeding) below).

### 2. Backend Setup

```bash
cd healthcare-system
```

Update `src/main/resources/application.properties` with your MySQL credentials:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/healthcare_db
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

For email notifications, update the mail config:

```properties
spring.mail.username=YOUR_EMAIL@gmail.com
spring.mail.password=YOUR_APP_PASSWORD
```

Run the backend:

```bash
./mvnw spring-boot:run
```

The backend starts on **http://localhost:8081**

### 3. Frontend Setup

```bash
cd medibridge-frontend
npm install
npm run dev
```

The frontend starts on **http://localhost:5173**

### 4. Access the Application

| URL | Purpose |
|---|---|
| http://localhost:5173 | Frontend application |
| http://localhost:8081/swagger-ui.html | Swagger API documentation |

---

## API Endpoints Summary

| Controller | Base Path | Endpoints | Access |
|---|---|---|---|
| Auth | `/auth` | 3 | Public |
| Users | `/users` | 5 | Public + Admin |
| Admin | `/admin` | 10 | Admin only |
| Patients | `/patients` | 8 | User + Admin |
| Appointments | `/appointments` | 13 | User + Admin |
| Prescriptions | `/prescriptions` | 6 | User + Admin |
| Diagnostic Centers | `/centers` | 9 | User + Admin |
| Diagnostic Tests | `/tests` | 8 | User + Admin |
| Test Catalog | `/test-catalog` | 4 | User + Admin |
| Test Results | `/test-results` | 5 | User + Admin |
| Health Plans | `/health-plans` | 7 | User + Admin |
| Subscriptions | `/subscriptions` | 5 | User + Admin |
| Products | `/products` | 6 | User + Admin |
| Product Orders | `/product-orders` | 4 | User + Admin |
| Notifications | `/notifications` | 7 | User + Admin |
| Reviews | `/reviews` | 2 | Public + User |
| Audit Logs | `/admin/audit-logs` | 2 | Admin only |
| Reports | `/admin/reports` | 1 | Admin only |

**Total: 124 API endpoints across 19 controllers**

---

## Testing

The project includes **157 unit tests** across 20 test classes using JUnit 5 + Mockito (no Spring context required).

| Category | Classes | Tests |
|---|---|---|
| Service layer tests | 17 | ~148 |
| Security tests (JwtUtil) | 1 | 6 |
| Exception handler tests | 1 | 6 |
| Application context test | 1 | 1 |

Run tests via IDE (Eclipse/IntelliJ) or:

```bash
cd healthcare-system
./mvnw test
```

---

## Application Flow

```
1. User registers (choose User or Admin role) → /register
2. Logs in → JWT token issued → redirected to /app/dashboard
3. (User) Completes patient profile with medical details
4. Browses diagnostic centers → Books appointment (selects center + tests)
5. Admin approves appointment → Patient makes payment
6. Patient visits center → Admin adds test results → Creates prescription
7. Patient downloads prescription PDF, views test results
8. Patient browses & purchases health plans (with promo codes)
9. Patient orders products from health store → Admin manages fulfillment
10. System sends email/SMS notifications for reminders & results
11. Admin monitors activity via audit logs and monthly PDF reports
12. Health plan auto-expiry scheduler runs in the background
```

---

## Database Seeding

The project includes an automatic `DataSeeder` that runs on first startup when the database is empty. It creates:

| Entity | Count | Details |
|---|---|---|
| Users | 11 | 1 admin + 10 regular users |
| Patients | 10 | Realistic profiles with medical history |
| Diagnostic Tests | 8 | CBC, Blood Sugar, Lipid Profile, Thyroid, LFT, KFT, Vitamin D, HbA1c |
| Diagnostic Centers | 4 | Delhi, Bangalore, Mumbai, Kolkata (each linked to 5-6 tests) |
| Health Plans | 5 | Basic Care, Family Shield, Senior Care Plus, Wellness Pro, Student Health |
| Products | 6 | Thermometer, Oximeter, Vitamins, BP Monitor, First Aid Kit, Omega-3 |
| Appointments | 15 | 8 approved (with payments), 2 rejected, 5 pending |
| Test Results | 10 | Linked to approved appointments |
| Prescriptions | 10 | With diagnoses and medicines |
| Purchased Health Plans | 6 | 4 active, 1 expired, 1 cancelled |
| Product Orders | 5 | 2 delivered, 1 shipped, 2 processing |
| Notification Logs | 8 | Reminders, test results, emails |
| Audit Logs | 5 | Create/approve/reject actions |
| Reviews | 3 | 4-5 star ratings |

The seeder **only runs when the `users` table is empty** — it will not duplicate data on subsequent restarts.

To re-seed, drop and recreate the database:

```sql
DROP DATABASE healthcare_db;
CREATE DATABASE healthcare_db;
```

Then restart the backend.

---

## Demo Login Credentials

All seeded accounts use the password: `password123`

### Admin
| Username | Email | Password |
|---|---|---|
| `admin` | admin@medibridge.com | `password123` |

### Users
| Username | Email | Password |
|---|---|---|
| `rahul_sharma` | rahul.sharma@gmail.com | `password123` |
| `priya_patel` | priya.patel@gmail.com | `password123` |
| `amit_singh` | amit.singh@yahoo.com | `password123` |
| `sneha_reddy` | sneha.reddy@gmail.com | `password123` |
| `vikram_joshi` | vikram.joshi@outlook.com | `password123` |
| `ananya_gupta` | ananya.gupta@gmail.com | `password123` |
| `rohan_mehta` | rohan.mehta@yahoo.com | `password123` |
| `kavitha_nair` | kavitha.nair@gmail.com | `password123` |
| `arjun_kumar` | arjun.kumar@outlook.com | `password123` |
| `divya_menon` | divya.menon@gmail.com | `password123` |

#please try to upload some photos from image for healthStore folder so that the health store have proper images.

#please try to add one email id with the app password to enable the notification service.
---

## Environment Variables

| Property | Description | Default |
|---|---|---|
| `server.port` | Backend server port | `8081` |
| `spring.datasource.url` | MySQL connection URL | `jdbc:mysql://localhost:3306/healthcare_db` |
| `spring.datasource.username` | DB username | `root` |
| `spring.datasource.password` | DB password | — |
| `spring.mail.username` | Gmail address for notifications | — |
| `spring.mail.password` | Gmail app password | — |
| `spring.servlet.multipart.max-file-size` | Max upload size | `5MB` |

---

## Built With

**Backend:** Spring Boot 4.0.5 · Spring Security · Spring Data JPA · Spring Mail · JWT · OpenPDF · Swagger

**Frontend:** React 19 · Vite 8 · React Router 7 · TanStack React Query · Axios · Recharts · Framer Motion · Lucide Icons

**Database:** MySQL 8 · Hibernate ORM

**Testing:** JUnit 5 · Mockito

