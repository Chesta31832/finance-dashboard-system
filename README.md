# Finance Dashboard Backend (Express + MongoDB)

Backend service for a finance dashboard where users interact with financial records based on role permissions.

## 1. Overview
This backend implements:
- user and role management
- financial record CRUD with filtering
- dashboard summary analytics
- JWT authentication
- role-based authorization
- request validation and structured error handling

Base URL:
- http://localhost:4000/api

## 2. Roles and Authorization
Supported roles:
- viewer
- analyst
- admin

Role access behavior:
- viewer: read records and summaries
- analyst: read records and summaries
- admin: full access to users and records, plus summaries

Authorization format for protected endpoints:
- Header: Authorization: Bearer <token>

## 3. Common Response and Error Format
Successful responses return JSON objects.

Error response format:
{
  "message": "Validation failed",
  "details": [
    {
      "path": "email",
      "message": "Invalid email address"
    }
  ]
}

Possible status codes:
- 200: success
- 201: created
- 204: deleted successfully (empty response)
- 400: validation or invalid input
- 401: missing/invalid token or invalid login
- 403: authenticated but not allowed
- 404: resource not found
- 409: conflict (for example duplicate email)
- 500: unexpected server error

## 4. Authentication Endpoints

### 4.1 Login
- Method: POST
- Path: /auth/login
- Access: Public
- Description: Authenticates user and returns JWT token.

Request body:
{
  "email": "admin@example.com",
  "password": "Admin@123"
}

Validation rules:
- email: required, valid email string
- password: required, minimum 6 characters

Success response (200):
{
  "token": "<jwt>",
  "user": {
    "id": "67ef...",
    "name": "Default Admin",
    "email": "admin@example.com",
    "role": "admin",
    "isActive": true
  }
}

Common errors:
- 401: invalid email or password
- 403: user is inactive

### 4.2 Get Current User
- Method: GET
- Path: /auth/me
- Access: Any authenticated role (viewer, analyst, admin)
- Description: Returns profile information for currently authenticated user.

Headers:
- Authorization: Bearer <token>

Success response (200):
{
  "user": {
    "_id": "67ef...",
    "name": "Default Admin",
    "email": "admin@example.com",
    "role": "admin",
    "isActive": true
  }
}

Common errors:
- 401: missing or invalid token

## 5. User Management Endpoints (Admin Only)

### 5.1 Create User
- Method: POST
- Path: /users
- Access: Admin only
- Description: Creates a new user and assigns role/status.

Request body:
{
  "name": "Aarav Singh",
  "email": "aarav@example.com",
  "password": "StrongPass123",
  "role": "analyst",
  "isActive": true
}

Validation rules:
- name: required, 2 to 120 characters
- email: required, valid email string
- password: required, 6 to 100 characters
- role: optional, one of viewer/analyst/admin
- isActive: optional boolean

Success response (201):
{
  "user": {
    "id": "67ef...",
    "name": "Aarav Singh",
    "email": "aarav@example.com",
    "role": "analyst",
    "isActive": true,
    "createdAt": "2026-04-04T12:00:00.000Z"
  }
}

Common errors:
- 400: validation failed
- 409: email is already in use
- 401/403: unauthorized access

### 5.2 List Users
- Method: GET
- Path: /users
- Access: Admin only
- Description: Returns all users ordered by creation date (latest first).

Success response (200):
{
  "users": [
    {
      "_id": "67ef...",
      "name": "Default Admin",
      "email": "admin@example.com",
      "role": "admin",
      "isActive": true,
      "createdAt": "2026-04-04T10:00:00.000Z",
      "updatedAt": "2026-04-04T10:00:00.000Z"
    }
  ]
}

Common errors:
- 401/403: unauthorized access

### 5.3 Update User
- Method: PATCH
- Path: /users/:id
- Access: Admin only
- Description: Updates user name, role, or active status.

Path params:
- id: MongoDB ObjectId of the user

Request body (any combination):
{
  "name": "Aarav S.",
  "role": "viewer",
  "isActive": false
}

Validation rules:
- name: optional, 2 to 120 characters
- role: optional, one of viewer/analyst/admin
- isActive: optional boolean

Success response (200):
{
  "user": {
    "id": "67ef...",
    "name": "Aarav S.",
    "email": "aarav@example.com",
    "role": "viewer",
    "isActive": false,
    "updatedAt": "2026-04-04T12:10:00.000Z"
  }
}

Common errors:
- 400: validation failed
- 404: user not found
- 401/403: unauthorized access

## 6. Financial Records Endpoints

Financial record fields:
- amount: number
- type: income or expense
- category: string
- date: ISO date
- notes: optional string

### 6.1 Create Record
- Method: POST
- Path: /records
- Access: Admin only
- Description: Creates a financial record.

Request body:
{
  "amount": 2400,
  "type": "income",
  "category": "Salary",
  "date": "2026-04-01T00:00:00.000Z",
  "notes": "April payroll"
}

Validation rules:
- amount: required, positive number
- type: required, income or expense
- category: required, 1 to 100 chars
- date: required, valid date
- notes: optional, max 500 chars

Success response (201):
{
  "record": {
    "_id": "67ef...",
    "amount": 2400,
    "type": "income",
    "category": "Salary",
    "date": "2026-04-01T00:00:00.000Z",
    "notes": "April payroll",
    "createdBy": "67ab...",
    "createdAt": "2026-04-04T12:20:00.000Z",
    "updatedAt": "2026-04-04T12:20:00.000Z"
  }
}

Common errors:
- 400: validation failed
- 401/403: unauthorized access

### 6.2 List Records
- Method: GET
- Path: /records
- Access: viewer, analyst, admin
- Description: Returns records with filter, search, pagination, and sorting.

Query params:
- type: income or expense
- category: exact category filter
- startDate: records from this date
- endDate: records up to this date
- q: case-insensitive search in category and notes
- page: default 1
- limit: default 10, max 100
- sortBy: date, amount, createdAt (default date)
- sortOrder: asc or desc (default desc)

Example:
- /records?type=expense&startDate=2026-04-01&endDate=2026-04-30&page=1&limit=20&sortBy=amount&sortOrder=desc&q=rent

Success response (200):
{
  "data": [
    {
      "_id": "67ef...",
      "amount": 900,
      "type": "expense",
      "category": "Rent",
      "date": "2026-04-02T00:00:00.000Z",
      "notes": "April rent",
      "createdBy": {
        "_id": "67ab...",
        "name": "Default Admin",
        "email": "admin@example.com",
        "role": "admin"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}

Common errors:
- 400: invalid query values
- 401/403: unauthorized access

### 6.3 Get Record By Id
- Method: GET
- Path: /records/:id
- Access: viewer, analyst, admin
- Description: Returns one record by Mongo ObjectId.

Path params:
- id: record ObjectId

Success response (200):
{
  "record": {
    "_id": "67ef...",
    "amount": 900,
    "type": "expense",
    "category": "Rent",
    "date": "2026-04-02T00:00:00.000Z",
    "notes": "April rent",
    "createdBy": {
      "_id": "67ab...",
      "name": "Default Admin",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}

Common errors:
- 400: invalid record id format
- 404: record not found
- 401/403: unauthorized access

### 6.4 Update Record
- Method: PATCH
- Path: /records/:id
- Access: Admin only
- Description: Updates one record partially.

Path params:
- id: record ObjectId

Request body (any combination):
{
  "amount": 950,
  "category": "Housing",
  "notes": "Updated rent category"
}

Validation rules:
- amount: optional positive number
- type: optional income/expense
- category: optional 1 to 100 chars
- date: optional valid date
- notes: optional max 500 chars

Success response (200):
{
  "record": {
    "_id": "67ef...",
    "amount": 950,
    "type": "expense",
    "category": "Housing",
    "date": "2026-04-02T00:00:00.000Z",
    "notes": "Updated rent category"
  }
}

Common errors:
- 400: validation failed or invalid id
- 404: record not found
- 401/403: unauthorized access

### 6.5 Delete Record
- Method: DELETE
- Path: /records/:id
- Access: Admin only
- Description: Permanently deletes one record.

Path params:
- id: record ObjectId

Success response:
- 204 No Content

Common errors:
- 400: invalid id
- 404: record not found
- 401/403: unauthorized access

## 7. Summary Endpoints

### 7.1 Dashboard Overview
- Method: GET
- Path: /summaries/overview
- Access: viewer, analyst, admin
- Description: Aggregates high-level dashboard metrics.

Query params:
- startDate: optional start date filter
- endDate: optional end date filter

Success response (200):
{
  "totalIncome": 2400,
  "totalExpenses": 900,
  "netBalance": 1500,
  "categoryTotals": [
    {
      "category": "Salary",
      "total": 2400
    },
    {
      "category": "Rent",
      "total": 900
    }
  ],
  "recentActivity": [
    {
      "_id": "67ef...",
      "amount": 900,
      "type": "expense",
      "category": "Rent",
      "date": "2026-04-02T00:00:00.000Z"
    }
  ]
}

Common errors:
- 400: invalid date query values
- 401/403: unauthorized access

### 7.2 Dashboard Trends
- Method: GET
- Path: /summaries/trends
- Access: viewer, analyst, admin
- Description: Returns grouped trend totals by month or week, separated by type.

Query params:
- startDate: optional start date filter
- endDate: optional end date filter
- period: monthly or weekly (default monthly)

Success response (200):
{
  "trends": [
    {
      "_id": {
        "year": 2026,
        "month": 4,
        "type": "income"
      },
      "total": 2400
    },
    {
      "_id": {
        "year": 2026,
        "month": 4,
        "type": "expense"
      },
      "total": 900
    }
  ]
}

Common errors:
- 400: invalid query values
- 401/403: unauthorized access

## 8. Health Endpoint

### 8.1 Health Check
- Method: GET
- Path: /health
- Access: Public
- Description: Simple liveness check.

Success response (200):
{
  "status": "ok"
}

## 9. Setup and Run
1. Install dependencies:
- npm install

2. Create env file:
- copy .env.example .env

3. Seed default admin:
- npm run seed:admin

4. Run development server:
- npm run dev

## 10. Environment Variables
- PORT
- MONGODB_URI
- JWT_SECRET
- JWT_EXPIRES_IN
- ADMIN_EMAIL (optional for seed script)
- ADMIN_PASSWORD (optional for seed script)

## 11. Scripts
- npm run dev
- npm start
- npm run seed:admin

## 12. Persistence and Models
Persistence:
- MongoDB document database through Mongoose

Collections:
- User: name, email, passwordHash, role, isActive, timestamps
- FinancialRecord: amount, type, category, date, notes, createdBy, timestamps

Indexes:
- FinancialRecord: date, type/category, createdBy/date
- User: email unique via field-level constraint
