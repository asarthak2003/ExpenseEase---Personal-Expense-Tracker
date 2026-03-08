# 🧪 API Testing Guide — ExpenseEase

> Complete guide for testing all ExpenseEase REST API endpoints using **Postman**.

---

## 📋 Table of Contents

- [Setup Postman](#-setup-postman)
- [Test 1 — Health Check](#test-1--health-check)
- [Test 2 — Register User](#test-2--register-a-new-user)
- [Test 3 — Login](#test-3--login)
- [Test 4 — Create Expense](#test-4--create-expense-🔒-jwt-required)
- [Test 5 — Get All Expenses](#test-5--get-all-expenses-🔒)
- [Test 6 — Get Expense by ID](#test-6--get-expense-by-id-🔒)
- [Test 7 — Filter Expenses](#test-7--filter-expenses-🔒)
- [Test 8 — Get Summary](#test-8--get-expense-summary-🔒)
- [Test 9 — Update Expense](#test-9--update-expense-🔒)
- [Test 10 — Delete Expense](#test-10--delete-expense-🔒)
- [Error Response Examples](#-error-response-examples)

---

## ⚙️ Setup Postman

1. Download Postman from [postman.com/downloads](https://www.postman.com/downloads/)
2. Open Postman and click **New → HTTP Request**
3. Make sure your **Spring Boot app is running** on `http://localhost:8080`

### 📸 Postman Interface
![Postman Setup](images/postman-setup.png)

---

## Test 1 — Health Check

Verify your server is running.

| Field | Value |
|---|---|
| Method | `GET` |
| URL | `http://localhost:8080/api/health` |
| Auth | None |

**Expected Response (200 OK):**
```json
{
  "status": "UP",
  "application": "ExpenseEase",
  "version": "1.0.0"
}
```

### 📸 Health Check Screenshot
![Health Check](images/api-health.png)

---

## Test 2 — Register a New User

| Field | Value |
|---|---|
| Method | `POST` |
| URL | `http://localhost:8080/api/auth/register` |
| Auth | None |
| Body Type | raw → JSON |

**Request Body:**
```json
{
  "name": "Sarthak Agrawal",
  "email": "sarthak@example.com",
  "password": "password123"
}
```

**Expected Response (201 Created):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzYXJ0aGFrMkBleGFtcGxlLmNvbSIsImlhdCI6MTc3Mjk2Nzg4NiwiZXhwIjoxNzczMDU0Mjg2fQ.cxHV9JHzNIucg69l4JbXbLtmYqup6X0VZr9kZRIcRWU",
  "tokenType": "Bearer",
  "userId": 1,
  "name": "Sarthak Agrawal",
  "email": "sarthak2@example.com",
  "message": "User registered successfully!"
}
```

> ⚠️ **Copy the `token` value** — you will need it for all protected endpoints.

### 📸 Register Screenshot
![Register User](images/api-register.png)

---

## Test 3 — Login

| Field | Value |
|---|---|
| Method | `POST` |
| URL | `http://localhost:8080/api/auth/login` |
| Auth | None |
| Body Type | raw → JSON |

**Request Body:**
```json
{
  "email": "sarthak@example.com",
  "password": "password123"
}
```

**Expected Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "userId": 1,
  "name": "Sarthak Agrawal",
  "email": "sarthak@example.com",
  "message": "Login successful!"
}
```

### 📸 Login Screenshot
![Login](images/api-login.png)

---

## 🔒 How to Add JWT Token in Postman

For all endpoints below, you must add the JWT token:

1. In Postman, click the **Authorization** tab
2. Set **Type = Bearer Token**
3. Paste your token in the **Token** field

### 📸 Bearer Token Setup
![Bearer Token](images/postman-bearer-token.png)

---

## Test 4 — Create Expense 🔒 (JWT Required)

| Field | Value |
|---|---|
| Method | `POST` |
| URL | `http://localhost:8080/api/expenses` |
| Auth | Bearer Token |
| Body Type | raw → JSON |

**Request Body:**
```json
{
  "title": "Lunch at office",
  "amount": 150.00,
  "category": "Food",
  "date": "2024-12-15",
  "description": "Sandwich and coffee"
}
```

**Valid Categories:**
`Food` `Travel` `Shopping` `Bills` `Entertainment` `Health` `Education` `Other`

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "Expense created successfully",
  "data": {
    "id": 1,
    "title": "Lunch at office",
    "amount": 150.00,
    "category": "Food",
    "date": "2024-12-15",
    "description": "Sandwich and coffee",
    "userId": 1,
    "createdAt": "2026-03-08T16:39:04",
    "updatedAt": "2026-03-08T16:39:04"
  }
}
```

### 📸 Create Expense Screenshot
![Create Expense](images/api-create-expense.png)

---

## Test 5 — Get All Expenses 🔒

| Field | Value |
|---|---|
| Method | `GET` |
| URL | `http://localhost:8080/api/expenses` |
| Auth | Bearer Token |

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Expenses retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Lunch at office",
      "amount": 150.00,
      "category": "Food",
      "date": "2024-12-15",
      "description": "Sandwich and coffee",
      "userId": 1
    },
    {
      "id": 2,
      "title": "Metro card recharge",
      "amount": 500.00,
      "category": "Travel",
      "date": "2024-12-14",
      "description": null,
      "userId": 1
    }
  ]
}
```

### 📸 Get All Expenses Screenshot
![Get All Expenses](images/api-get-all.png)

---

## Test 6 — Get Expense by ID 🔒

| Field | Value |
|---|---|
| Method | `GET` |
| URL | `http://localhost:8080/api/expenses/12` |
| Auth | Bearer Token |

Replace `1` with the actual expense ID from Test 5.

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Expense retrieved successfully",
  "data": {
    "id": 1,
    "title": "Lunch at office",
    "amount": 150.00,
    "category": "Food",
    "date": "2024-12-15"
  }
}
```

### 📸 Get By ID Screenshot
![Get By ID](images/api-get-by-id.png)

---

## Test 7 — Filter Expenses 🔒

### Filter by Category

| Field | Value |
|---|---|
| Method | `GET` |
| URL | `http://localhost:8080/api/expenses?category=Food` |
| Auth | Bearer Token |

### Filter by Date Range

```
GET http://localhost:8080/api/expenses?startDate=2024-12-01&endDate=2024-12-31
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Expenses retrieved successfully",
  "data": [ ... filtered expenses ... ]
}
```

### 📸 Filter Screenshot
![Filter Expenses](images/api-filter.png)

---

## Test 8 — Get Expense Summary 🔒

| Field | Value |
|---|---|
| Method | `GET` |
| URL | `http://localhost:8080/api/expenses/summary` |
| Auth | Bearer Token |

**Expected Response (200 OK):**
```json
{
    "success": true,
    "message": "Summary retrieved successfully",
    "data": {
        "totalAmount": 650.00,
        "totalExpenses": 2,
        "categoryBreakdown": {
            "Travel": 500.00,
            "Food": 150.00
        },
        "userName": "Sarthak Agrawal"
    }
}
```

### 📸 Summary Screenshot
![Summary](images/api-summary.png)

---

## Test 9 — Update Expense 🔒

| Field | Value |
|---|---|
| Method | `PUT` |
| URL | `http://localhost:8080/api/expenses/11` |
| Auth | Bearer Token |
| Body Type | raw → JSON |

Replace `1` with the actual expense ID.

**Request Body:**
```json
{
  "title": "Team lunch",
  "amount": 220.00,
  "category": "Food",
  "date": "2024-12-15",
  "description": "Updated — team lunch with 3 people"
}
```

**Expected Response (200 OK):**
```json
{
    "success": true,
    "message": "Expense updated successfully",
    "data": {
        "id": 11,
        "title": "Team lunch",
        "amount": 220.00,
        "category": "Food",
        "date": "2026-12-15",
        "description": "Updated — team lunch with 3 people",
        "userId": 4,
        "createdAt": "2026-03-08T16:39:04",
        "updatedAt": "2026-03-08T16:39:04"
    }
}
```

### 📸 Update Expense Screenshot
![Update Expense](images/api-update.png)

---

## Test 10 — Delete Expense 🔒

| Field | Value |
|---|---|
| Method | `DELETE` |
| URL | `http://localhost:8080/api/expenses/12` |
| Auth | Bearer Token |

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Expense deleted successfully"
}
```

### 📸 Delete Expense Screenshot
![Delete Expense](images/api-delete.png)

---

## ❌ Error Response Examples

### 400 — Validation Error (missing fields)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "amount": "Amount must be greater than 0",
    "category": "Category is required"
  }
}
```

### 400 — Email already registered
```json
{
  "success": false,
  "message": "Email is already registered: sarthak@example.com"
}
```

### 401 — Wrong password
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

### 401 — Missing or expired token
```json
{
  "status": 401,
  "error": "Unauthorized"
}
```

### 404 — Expense not found
```json
{
  "success": false,
  "message": "Expense not found with id: 99"
}
```

---

## 📝 Quick Reference — All Endpoints

| # | Method | Endpoint | Auth | Purpose |
|---|---|---|---|---|
| 1 | GET | `/api/health` | ❌ | Server health check |
| 2 | POST | `/api/auth/register` | ❌ | Register new user |
| 3 | POST | `/api/auth/login` | ❌ | Login, get JWT |
| 4 | POST | `/api/expenses` | ✅ | Create expense |
| 5 | GET | `/api/expenses` | ✅ | Get all expenses |
| 6 | GET | `/api/expenses/summary` | ✅ | Spending summary |
| 7 | GET | `/api/expenses/{id}` | ✅ | Get one expense |
| 8 | PUT | `/api/expenses/{id}` | ✅ | Update expense |
| 9 | DELETE | `/api/expenses/{id}` | ✅ | Delete expense |

---

*Tested with Postman v11 | Spring Boot 3.3.5 | Java 21*
