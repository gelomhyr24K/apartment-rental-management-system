# Apartment Rental Management System (ARMS) — Backend REST API

**Course:** ITEC 116 — Systems Integration and Architecture 2  
**Instructor:** John Vincent A. Dallego, MIT  
**Student:** Angelo Mhyr E. Lagsac (BSIT-4A)  

ARMS is a backend REST API for managing residential apartment units, tenant records, and rental lease agreements. It uses NestJS, TypeORM, MySQL, DTO validation, bcrypt password hashing, and JWT authentication.

---

## Technology Stack

| Component | Technology |
|---|---|
| Backend Framework | NestJS + TypeScript |
| ORM | TypeORM |
| Database | MySQL 8.4 |
| Authentication | JWT + Passport + bcrypt |
| Validation | `class-validator` + `class-transformer` |
| API Testing | Postman |

---

## Project Structure

```text
apartment-rental-management-system/
├── database/
│   └── schema.sql                           # MySQL schema export
├── postman/
│   ├── ARMS-API.postman_collection.json     # Exported Postman API collection
│   └── ARMS-Local.postman_environment.json  # Local Postman environment template
├── src/
│   ├── auth/                                # Login endpoint, JWT strategy, guard, admin seed
│   ├── apartments/                          # Apartments CRUD module
│   ├── tenants/                             # Tenants CRUD module
│   ├── rentals/                             # Rentals CRUD & relationship module
│   ├── users/                               # Admin user service
│   ├── entities/                            # TypeORM entities (User, Apartment, Tenant, Rental)
│   ├── config/                              # MySQL TypeORM configuration
│   ├── app.module.ts                        # Root NestJS module
│   └── main.ts                              # App bootstrap & global ValidationPipe
├── .env.example                             # Environment variables template
├── .gitignore
├── nest-cli.json
├── package.json
├── tsconfig.json
└── README.md
```

---

## How to Run Locally

1. **Create the MySQL Database & Import Schema**
   ```sql
   CREATE DATABASE IF NOT EXISTS arms_db;
   ```
   Optionally import the SQL schema directly:
   ```bash
   mysql -u root -p arms_db < database/schema.sql
   ```

2. **Configure Environment Variables**
   Copy `.env.example` to `.env` and set your local MySQL credentials, JWT secret, and admin seed credentials:
   ```bash
   copy .env.example .env
   ```

3. **Install Dependencies**
   ```bash
   npm install
   ```

4. **Start the Server**
   ```bash
   npm run start:dev
   ```
   The API listens on `http://127.0.0.1:3000` (or the `PORT` set in `.env`) and seeds the administrator account automatically on startup.

---

## REST API Endpoints

All endpoints except `GET /health` and `POST /auth/login` require `Authorization: Bearer <token>`.

- **System & Auth (3):** `GET /health`, `POST /auth/login`, `GET /auth/me`
- **Apartments (7):** `POST /apartments`, `GET /apartments`, `GET /apartments/available`, `GET /apartments/:id`, `PATCH /apartments/:id`, `DELETE /apartments/:id`, `GET /apartments/:id/rentals`
- **Tenants (7):** `POST /tenants`, `GET /tenants`, `GET /tenants/:id`, `PATCH /tenants/:id`, `DELETE /tenants/:id`, `GET /tenants/:id/rentals`, `GET /tenants/:id/rentals/active`
- **Rentals (13):** `POST /rentals`, `GET /rentals`, `GET /rentals/active`, `GET /rentals/conflicts`, `GET /rentals/by-apartment/:apartmentId`, `GET /rentals/by-tenant/:tenantId`, `GET /rentals/:id`, `GET /rentals/:id/tenant`, `GET /rentals/:id/apartment`, `PATCH /rentals/:id`, `PATCH /rentals/:id/end`, `PATCH /rentals/:id/cancel`, `DELETE /rentals/:id`

---

## Testing with Postman

1. Import `postman/ARMS-API.postman_collection.json` and `postman/ARMS-Local.postman_environment.json` into Postman.
2. Select **ARMS — Local Environment** and enter your `adminPassword` from `.env`.
3. Run `02.1 Admin Login (Valid Credentials)` to obtain and auto-save the JWT token, then run any request or the full collection via Collection Runner.
