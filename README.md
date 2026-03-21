# user-management-api

REST API for user management with webhook support, built as part of the Annymo Full Stack Technical Evaluation.

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express.js
- **ORM:** TypeORM
- **Database:** SQLite (default) / PostgreSQL
- **Validation:** Zod
- **Security:** bcryptjs (password hashing)
- **Testing:** Jest + Supertest

---

## Project Structure

```
src/
├── config/          # Database DataSource configuration
├── controllers/     # Request/response handling (MVC layer)
├── entities/        # TypeORM entities (DB schema)
├── middlewares/     # Validation, error handling
├── repositories/    # Data access layer
├── routes/          # Express route definitions
├── services/        # Business logic layer
├── types/           # Shared TypeScript types
├── utils/           # AppError classes, response helpers
├── app.ts           # Express app setup
└── index.ts         # Server entry point
tests/
├── setup.ts                  # In-memory DB for tests
├── user.service.test.ts      # Unit tests — UserService
└── api.integration.test.ts   # Integration tests — all endpoints
```

---

## Getting Started

### Prerequisites

- Node.js >= 18
- npm >= 9

### 1. Clone the repository

```bash
git clone https://github.com/YhonJ8a/user-management-api.git
cd user-management-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

The default `.env` uses **SQLite** — no additional setup required. To use MySQL, edit `.env`:

### 4. Run in development mode

```bash
npm run dev
```

Server starts at `http://localhost:3000`.

---

## API Reference

All responses follow this envelope:

```json
{
  "success": true,
  "message": "...",
  "data": {},
  "meta": { "total": 0, "page": 1, "limit": 10, "totalPages": 0 }
}
```

### Health Check

```
GET /health
```

---

### Users — `/api/users`

#### Create a user

```
POST /api/users
Content-Type: application/json
```

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "StrongPass1",
  "phone": "+573001234567"
}
```

Password rules: min 8 characters, at least one uppercase, one lowercase, one number.

**Responses:**

- `201 Created` — user created (password never returned)
- `409 Conflict` — email already registered
- `422 Unprocessable Entity` — validation errors with field details

---

#### List users

```
GET /api/users?page=1&limit=10
```

**Responses:**

- `200 OK` — paginated array + meta

---

#### Get user by ID

```
GET /api/users/:id
```

**Responses:**

- `200 OK` — user object
- `404 Not Found`

---

#### Update user

```
PATCH /api/users/:id
Content-Type: application/json
```

All fields optional:

```json
{
  "firstName": "Jane",
  "email": "jane@example.com",
  "role": "admin",
  "status": "inactive"
}
```

**Roles:** `user` | `admin` | `moderator`  
**Statuses:** `active` | `inactive` | `banned`

**Responses:**

- `200 OK` — updated user
- `404 Not Found`
- `409 Conflict` — email already in use
- `422 Unprocessable Entity`

---

#### Delete user

```
DELETE /api/users/:id
```

**Responses:**

- `204 No Content`
- `404 Not Found`

---

### Webhooks — `/api/webhooks`

#### Receive a webhook event

Simulates an external system (form, CRM, payment gateway) sending a notification.

```
POST /api/webhooks
Content-Type: application/json
```

```json
{
  "event": "contact.form",
  "data": {
    "name": "Carlos Lopez",
    "email": "carlos@company.com",
    "message": "I need a quote"
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

The event is persisted immediately with status `received`, then processed asynchronously.

**Responses:**

- `201 Created` — event stored and queued
- `422 Unprocessable Entity` — missing `event` or `data`

---

#### List webhook events

```
GET /api/webhooks?page=1&limit=10
```

**Event statuses:** `received` | `processed` | `failed`

---

#### Get webhook event by ID

```
GET /api/webhooks/:id
```

---

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage
```

Tests use an in-memory SQLite database — no setup needed, no side effects on your local DB.

**Test coverage includes:**

- `UserService` unit tests (create, read, update, delete, conflict and not-found cases)
- Full API integration tests for all endpoints via HTTP

---

## Error Response Format

All errors follow a consistent shape:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email format" },
    {
      "field": "password",
      "message": "Password must contain at least one number"
    }
  ]
}
```

| Status | Meaning                    |
| ------ | -------------------------- |
| `400`  | Bad request                |
| `404`  | Resource not found         |
| `409`  | Conflict (duplicate email) |
| `422`  | Validation error           |
| `500`  | Internal server error      |

---

## Build for production

```bash
npm run build
npm start
```
