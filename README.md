# 📒 Contact Book System

A full-stack Contact Book web application built with **Node.js**, **Express.js**, **JSON Server**, **bcryptjs**, and **JWT**. Strictly follows **MVC architecture**.

---

## 🛠 Tech Stack

| Layer            | Technology                        |
|------------------|-----------------------------------|
| Runtime          | Node.js                           |
| Framework        | Express.js                        |
| Database         | JSON Server (`db.json`)           |
| Auth             | bcryptjs + jsonwebtoken           |
| HTTP Client (server) | axios                         |
| Frontend         | Vanilla JavaScript (ES6+)         |
| Styling          | Pure CSS (custom, no frameworks)  |
| Fonts            | Google Fonts — Inter              |
| Process Manager  | concurrently                      |

---

## 📁 Project Structure

```
contact-book/
├── controllers/
│   ├── AuthController.js      # Register, login, /me logic
│   ├── ContactController.js   # Full CRUD + ownership checks
│   └── UserController.js      # Profile view & update
├── middleware/
│   └── auth.js                # JWT verification middleware
├── models/
│   ├── UserModel.js           # JSON Server user data requests
│   └── ContactModel.js        # JSON Server contact data requests
├── routes/
│   ├── authRoutes.js          # POST /register, /login — GET /me
│   ├── contactRoutes.js       # GET/POST/PUT/DELETE /api/contacts
│   └── userRoutes.js          # GET/PATCH /api/users/profile
├── public/
│   ├── index.html             # Single-page frontend
│   ├── css/
│   │   └── style.css          # Pure CSS styling
│   └── js/
│       ├── api.js             # All fetch() calls to backend
│       └── app.js             # UI logic & event handlers
├── db.json                    # JSON Server database
├── package.json
├── server.js                  # Express app entry point
└── README.md
```

---

## ⚙️ Setup & Run Instructions

### Prerequisites
- Node.js v18+ installed
- npm installed

### 1. Install dependencies

```bash
npm install
```

### 2. Run the app (both servers together)

```bash
npm run dev
```

This starts:
- **JSON Server** on `http://localhost:3001` (data layer)
- **Express server** on `http://localhost:3000` (API + frontend)

Then open your browser at: **http://localhost:3000**

### 3. Run servers separately (optional)

```bash
# Terminal 1 — JSON Server
npm run db

# Terminal 2 — Express server
npm run server
```

---

## 🔐 Authentication

- **POST** `/api/auth/register` — Create account (name, email, password)
- **POST** `/api/auth/login` — Login (email, password) → returns JWT
- **GET**  `/api/auth/me` *(protected)* — Get current user info

Passwords are hashed with **bcryptjs** (salt rounds: 10).  
JWT tokens expire in **7 days**.

---

## 📋 Contact API Endpoints

All contact routes require `Authorization: Bearer <token>` header.

| Method | Endpoint               | Description                        |
|--------|------------------------|------------------------------------|
| GET    | `/api/contacts`        | List all contacts (supports `?search=`) |
| GET    | `/api/contacts/:id`    | Get a single contact               |
| POST   | `/api/contacts`        | Create a new contact               |
| PUT    | `/api/contacts/:id`    | Update a contact                   |
| DELETE | `/api/contacts/:id`    | Delete a contact                   |

### Contact fields
```json
{
  "name": "John Doe",
  "phone": "+1 234 567 8900",
  "email": "john@example.com",
  "address": "123 Main St, City",
  "notes": "Met at conference"
}
```

---

## 👤 User Profile Endpoints

| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| GET    | `/api/users/profile`  | View own profile         |
| PATCH  | `/api/users/profile`  | Update name or password  |

---

## ✅ Features

- User registration & login with hashed passwords
- JWT-protected routes
- Full CRUD for contacts (Create, Read, Update, Delete)
- Contact ownership — users only see their own contacts
- Live search by name, phone, or email
- Responsive UI (mobile-friendly)
- Toast notifications & loading states
- Profile management (update name & password)

---

## 📦 Deliverables

- ✅ Complete source code
- ✅ `README.md` with setup and run instructions
- ✅ `db.json` file used with JSON Server
- ✅ All CRUD operations and authentication working
