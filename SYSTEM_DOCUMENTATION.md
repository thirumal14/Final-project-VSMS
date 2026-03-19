# Centralized Vehicle Management System (CVMS)
## Full System Documentation

> **Status:** In Development — Last updated: 24 February 2026  
> **Purpose:** This document captures the complete state of the system for safe project closure and future resumption.

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Structure](#3-project-structure)
4. [How to Start the System](#4-how-to-start-the-system)
5. [User Roles & Access](#5-user-roles--access)
6. [Database Models (Schemas)](#6-database-models-schemas)
7. [Backend API Routes](#7-backend-api-routes)
8. [Frontend Pages & Components](#8-frontend-pages--components)
9. [Authentication System](#9-authentication-system)
10. [Feature Details](#10-feature-details)
11. [Environment Configuration](#11-environment-configuration)
12. [Known Issues & Notes](#12-known-issues--notes)

---

## 1. Project Overview

**CVMS** (Centralized Vehicle Management System) is a role-based web application that manages:
- Vehicle registration and ownership
- Service center management and job recording
- Customer service booking with confirmation notifications
- Vehicle ownership transfers
- Internal messaging (complaints/inbox)
- Admin calendar with reminders

### Key Actors
| Role | Description |
|------|-------------|
| **Admin** | Full system control — registers users, views all data, transfers ownership, reads messages |
| **Customer** | Views own vehicles and service history, books service centers, sends complaints |
| **Service Center** | Records jobs, views vehicle history, manages booking requests |

---

## 2. Technology Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19.x | UI framework |
| Vite | 7.x | Build tool & dev server |
| React Router DOM | 7.x | Client-side routing |
| Lucide React | 0.563.x | Icon library |
| Vanilla CSS | — | Custom styling (no Tailwind) |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | Current | JavaScript runtime |
| Express | 5.x | HTTP server & REST API |
| Mongoose | 9.x | MongoDB ODM |
| dotenv | 17.x | Environment variable loading |
| cors | 2.x | Cross-origin resource sharing |

### Database
| Technology | Details |
|-----------|---------|
| MongoDB Atlas | Cloud-hosted MongoDB |
| Cluster | `cluster0.uskwfov.mongodb.net` |
| Database User | `gnanarubanthirumal14_db_user` |

---

## 3. Project Structure

```
Final/
├── server/                        # Backend (Node.js / Express)
│   ├── .env                       # Environment variables (MONGO_URI, PORT)
│   ├── server.js                  # Main Express server entry point
│   ├── config/
│   │   └── db.js                  # MongoDB connection logic
│   ├── models/                    # Mongoose data models
│   │   ├── Customer.js
│   │   ├── ServiceCenter.js
│   │   ├── Vehicle.js
│   │   ├── Job.js
│   │   ├── Booking.js             # ← New: Service booking requests
│   │   ├── Complaint.js
│   │   └── Reminder.js
│   └── routes/                    # Express route handlers
│       ├── customers.js
│       ├── serviceCenters.js
│       ├── vehicles.js
│       ├── jobs.js
│       ├── bookings.js            # ← New: Booking API routes
│       ├── complaints.js
│       └── reminders.js
│
├── src/                           # Frontend (React / Vite)
│   ├── main.jsx                   # React entry point
│   ├── App.jsx                    # Router, layouts, protected routes
│   ├── index.css                  # Global styles, CSS variables, themes
│   ├── context/
│   │   └── AuthContext.jsx        # Auth state, login/logout logic
│   ├── utils/
│   │   └── storage.js             # All API fetch functions (centralized)
│   ├── components/
│   │   ├── AdminLayout.jsx        # Sidebar layout for admin pages
│   │   ├── AdminCalendar.jsx      # Calendar with reminder management
│   │   └── AdminInbox.jsx         # Complaint inbox component
│   └── pages/
│       ├── Login.jsx              # Admin login page
│       ├── Dashboard.jsx          # Admin dashboard (stats + nav cards)
│       ├── RegisterOption.jsx     # Admin: choose what to register
│       ├── ViewOption.jsx         # Admin: choose what to view
│       ├── AdminInboxPage.jsx     # Admin: inbox page wrapper
│       ├── admin/
│       │   └── OwnershipTransfer.jsx  # Vehicle ownership transfer
│       ├── customer/
│       │   ├── CustomerLogin.jsx      # Customer login page
│       │   └── CustomerDashboard.jsx  # Customer portal (vehicles, history, bookings)
│       ├── servicecenter/
│       │   ├── ServiceCenterLogin.jsx     # Service center login page
│       │   └── ServiceCenterDashboard.jsx # SC portal (stats, vehicle search, bookings)
│       ├── forms/
│       │   ├── CustomerForm.jsx       # Register new customer + vehicle
│       │   ├── ServiceCenterForm.jsx  # Register new service center
│       │   └── JobForm.jsx            # Record a service job
│       └── views/
│           ├── CustomerList.jsx       # Admin: view/delete customers
│           ├── ServiceCenterList.jsx  # Admin: view/delete service centers
│           └── VehicleHistory.jsx     # Full vehicle history page
│
├── public/                        # Static assets
├── index.html                     # HTML entry point
├── vite.config.js                 # Vite config (port: 8080)
├── package.json                   # Dependencies & scripts
└── SYSTEM_DOCUMENTATION.md       # This file
```

---

## 4. How to Start the System

> Both servers must be running simultaneously.

### Step 1 — Start the Backend (Express API)
```powershell
# In project root
node server/server.js
```
- Runs on: **http://localhost:5000**
- Connects to MongoDB Atlas on startup
- Must show: `Server running in development mode on port 5000` + `MongoDB Connected: ...`

### Step 2 — Start the Frontend (Vite Dev Server)
```powershell
# In project root (new terminal)
npm run dev
```
- Runs on: **http://localhost:8080**
- Hot-reloads automatically on file saves

### Verify Both are Running
```
Frontend → http://localhost:8080/   (React App)
Backend  → http://localhost:5000/api/bookings/centers  (should return JSON)
```

---

## 5. User Roles & Access

### Admin
- **Login URL:** `/login`
- **Credentials:** Username: `Admin` | Password: `Admin123`
- **Dashboard:** `/` (after login)
- **Capabilities:**
  - Register customers and service centers
  - View all customers and service centers
  - Delete customers (also deletes their vehicles)
  - Transfer vehicle ownership between customers
  - View and mark complaints/messages as read
  - Manage calendar reminders

### Customer
- **Login URL:** `/customer/login`
- **Credentials:** Set during registration by Admin
- **Dashboard:** `/customer/dashboard`
- **Capabilities:**
  - View all personal vehicles and their details
  - View full service history per vehicle
  - View invoice details for each service job
  - **Book a service center** (only their own vehicles)
  - View booking request statuses (Pending / Confirmed / Declined)
  - Receive service center notes on booking responses
  - Send complaints to Admin

### Service Center
- **Login URL:** `/service-center/login`
- **Credentials:** Auto-generated during registration:
  - Username = BR Number
  - Password = `{centernameinlowercase}123` (e.g. `raksservice123`)
- **Dashboard:** `/service-center/dashboard`
- **Capabilities:**
  - View job statistics (today / month / year)
  - Search any vehicle by plate number
  - View vehicle details and full service history
  - Record new service jobs (with parts, labor, amounts)
  - **View booking requests** from customers
  - Confirm or decline bookings with an optional note
  - Send complaints to Admin

---

## 6. Database Models (Schemas)

### Customer
```js
{
  fullName:   String (required),
  nicNumber:  String (required, unique),
  dob:        String (required),
  phone:      String (required),
  tinNumber:  String,
  address:    String (required),
  username:   String (required, unique),
  password:   String (required),
  role:       String (default: 'customer')
}
```

### ServiceCenter
```js
{
  name:          String (required),
  ownerName:     String (required),
  brNumber:      String (required, unique),
  tin:           String,
  isPartnership: Boolean (default: false),
  username:      String (required, unique),
  password:      String (required),
  role:          String (default: 'service-center')
}
```

### Vehicle
```js
{
  customerId:       ObjectId → Customer (required),
  make:             String (required),          // Brand/Make
  model:            String (required),
  plateNumber:      String (required, unique),
  frameNumber:      String (required),
  engineNumber:     String (required),
  manufactureYear:  Number,
  registeredYear:   Number,
  ownershipHistory: [{
    customerId:   ObjectId → Customer,
    transferDate: Date (default: now),
    notes:        String
  }]
}
```

### Job (Service Record)
```js
{
  customerId:     ObjectId → Customer (required),
  vehicleId:      ObjectId → Vehicle (required),
  centerId:       ObjectId → ServiceCenter (required),
  jobDescription: String,
  parts: [{
    qty:         Number (required),
    partNumber:  String (required),
    description: String (required),
    amount:      Number (required)
  }],
  labors: [{
    description: String (required),
    amount:      Number (required)
  }],
  amount: Number (required),   // Total invoice amount
  date:   String (required)    // YYYY-MM-DD format
}
```

### Booking ← New Feature
```js
{
  customerId:    ObjectId → Customer (required),
  centerId:      ObjectId → ServiceCenter (required),
  vehiclePlate:  String (required),    // Customer's own vehicle plate
  jobType:       String (required),    // e.g. "General Service", "Electrical Repair"
  description:   String (required),   // Detailed description from customer
  preferredDate: String (required),   // YYYY-MM-DD
  status:        String enum ['pending', 'confirmed', 'declined'] (default: 'pending'),
  centerNote:    String (default: '') // Optional note from service center
}
```

### Complaint (Message to Admin)
```js
{
  senderId:   String (required),              // Customer or ServiceCenter _id
  senderRole: String enum ['customer', 'service-center'],
  senderName: String (required),
  subject:    String (required),
  message:    String (required),
  date:       Date (default: now),
  read:       Boolean (default: false)
}
```

### Reminder (Admin Calendar)
```js
{
  title:       String (required),
  description: String,
  date:        Date (required),
  createdAt:   Date (default: now)
}
```

---

## 7. Backend API Routes

**Base URL:** `http://localhost:5000/api`

### Customers — `/api/customers`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all customers |
| GET | `/:id` | Get customer by ID |
| GET | `/by-nic/:nic` | Get customer by NIC number |
| POST | `/` | Create new customer |
| POST | `/login` | Customer login (returns customer data) |
| PUT | `/:id` | Update customer details |
| DELETE | `/:id` | Delete customer + associated vehicles |

### Service Centers — `/api/service-centers`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all service centers |
| POST | `/` | Create new service center |
| POST | `/login` | Service center login |

### Vehicles — `/api/vehicles`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all vehicles (populated) |
| GET | `/customer/:customerId` | Get vehicles by customer ID |
| GET | `/plate/:plateNumber` | Get vehicle by plate (case-insensitive) |
| POST | `/` | Add new vehicle |
| PUT | `/:id` | Update vehicle details |
| PUT | `/transfer/:id` | Transfer vehicle ownership (moves current owner to history) |

### Jobs — `/api/jobs`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all jobs (full populated) |
| GET | `/vehicle/:vehicleId` | Get job history by vehicle ID |
| GET | `/vehicle-plate/:plateNumber` | Get job history by plate number |
| GET | `/center/:centerId` | Get jobs by service center ID |
| POST | `/` | Record new job |
| PUT | `/:id` | Update existing job |

### Bookings — `/api/bookings` ← New
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/centers` | Get all service centers (name + ID for dropdowns) |
| GET | `/customer/:customerId` | Get all bookings for a customer |
| GET | `/center/:centerId` | Get all bookings for a service center |
| POST | `/` | Create a new booking request |
| PATCH | `/:id/status` | Update booking status (confirmed/declined) + optional note |

### Complaints — `/api/complaints`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all complaints (Admin) |
| POST | `/` | Create new complaint |
| PUT | `/:id/read` | Mark complaint as read |
| DELETE | `/:id` | Delete complaint |

### Reminders — `/api/reminders`
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all reminders (sorted by date) |
| POST | `/` | Create new reminder |
| PUT | `/:id` | Update reminder |
| DELETE | `/:id` | Delete reminder |

---

## 8. Frontend Pages & Components

### App.jsx (Router)
- Handles all route definitions
- `ProtectedRoute` component enforces role-based access
- `MainLayout` wraps all pages with the app header and theme class
- Theme classes: `theme-admin`, `theme-customer`, `theme-service-center`, `theme-guest`

### AuthContext.jsx
- Manages global user state (role, id, username, vehicles)
- Persists login to `localStorage` key: `vss_user`
- Provides: `user`, `login()`, `serviceCenterLogin()`, `logout()`, `loading`
- On customer login: fetches and stores their vehicles in the user object

### storage.js (API Utility Layer)
Central file for all API calls. Key exports:
```js
getCustomers()          // All customers with vehicle counts
saveCustomer(data)      // Create customer + optional first vehicle
deleteCustomer(id)
updateCustomer(id, data)
getServiceCenters()
saveServiceCenter(data) // Auto-generates username/password
getJobs()
getJobsByCenter(id)
saveJob(data)
updateJob(id, data)
deleteJob(id)
addVehicle(data)
updateVehicle(id, data)
transferVehicle(vehicleId, newCustomerId, notes)
getComplaints()
sendComplaint(data)
markComplaintAsRead(id)
```

### Admin Pages
| Page | Route | Description |
|------|-------|-------------|
| `Login.jsx` | `/login` | Admin login form |
| `Dashboard.jsx` | `/` | Stats cards + nav cards + calendar |
| `RegisterOption.jsx` | `/register` | Buttons to go to customer or SC registration |
| `ViewOption.jsx` | `/view` | Buttons to view customer or SC list |
| `AdminInboxPage.jsx` | `/inbox` | Wrapper for AdminInbox complaint viewer |
| `OwnershipTransfer.jsx` | `/transfer` | Search vehicle → search/register new owner → transfer |

### Customer Pages
| Page | Route | Description |
|------|-------|-------------|
| `CustomerLogin.jsx` | `/customer/login` | Customer login form |
| `CustomerDashboard.jsx` | `/customer/dashboard` | All customer features |

**CustomerDashboard sections:**
- Vehicle selector tabs (one per registered vehicle)
- Vehicle information card (make, model, plate, frame, engine, years, ownership history)
- Service history table with "View Detail" invoice modal
- **"Book Service Center" button** → Booking form modal
- **"My Bookings" side panel** → Shows all booking requests with statuses
- Notification badge on "My Bookings" button (counts confirmed/declined)
- FAB button → Complaint form to Admin

### Service Center Pages
| Page | Route | Description |
|------|-------|-------------|
| `ServiceCenterLogin.jsx` | `/service-center/login` | Service center login form |
| `ServiceCenterDashboard.jsx` | `/service-center/dashboard` | All SC features |

**ServiceCenterDashboard tabs:**
- **Dashboard tab:** Stats cards (today / month / year / pending bookings), vehicle search
- **Booking Requests tab:** All bookings with expand-to-action panel, confirm/decline with optional note

### Form Pages
| Page | Route | Access | Description |
|------|-------|--------|-------------|
| `CustomerForm.jsx` | `/register/customer` | Admin | Multi-step: customer details + vehicle details |
| `ServiceCenterForm.jsx` | `/register/service-center` | Admin | Service center registration |
| `JobForm.jsx` | `/register/job` | Admin, Service Center | Record a job with parts and labor line items |

### View Pages
| Page | Route | Access | Description |
|------|-------|--------|-------------|
| `CustomerList.jsx` | `/view/customers` | Admin | Table of all customers with vehicle count, delete |
| `ServiceCenterList.jsx` | `/view/service-centers` | Admin | Table of all service centers |
| `VehicleHistory.jsx` | `/history/:id` | Admin, Customer | Full history page for a vehicle |

### Components
| Component | Description |
|-----------|-------------|
| `AdminLayout.jsx` | Sidebar navigation layout for admin area (links: Dashboard, Register, View, Transfer, Inbox, Logout) |
| `AdminCalendar.jsx` | Interactive monthly calendar for admin — view/add/delete reminders |
| `AdminInbox.jsx` | Displays all complaints sent by customers and service centers, mark as read |

---

## 9. Authentication System

### How it works
1. User submits credentials on their respective login page
2. `AuthContext` calls the relevant API endpoint:
   - Admin: hardcoded check (`Admin` / `Admin123`) — **no DB call**
   - Customer: `POST /api/customers/login`
   - Service Center: `POST /api/service-centers/login`
3. On success, user object is stored in React state AND `localStorage` (`vss_user`)
4. On page refresh, `AuthContext` restores user from `localStorage`
5. `ProtectedRoute` in `App.jsx` checks `user.role` before rendering any page
6. Logout clears both React state and `localStorage`

### User Object Structure (stored in localStorage)
```js
// Admin
{ username: "Admin", role: "admin" }

// Customer
{ username: "John Doe", role: "customer", id: "mongo_id", vehicles: [...] }

// Service Center
{ username: "Raks Service", role: "service-center", id: "mongo_id" }
```

### Password Policy
- **Admin:** Hardcoded (`Admin` / `Admin123`)
- **Customer:** Manually set by Admin during registration
- **Service Center:** Auto-generated: `{lowercasename_no_spaces}123`
  - Example: "Raks Auto Service" → password: `raksautoservice123`
- ⚠️ **Note:** Passwords are stored as plain text in MongoDB — not hashed. This is a known limitation for future improvement.

---

## 10. Feature Details

### A. Customer Registration (Admin)
- **Route:** `/register/customer`
- Admin fills: Full Name, NIC, DOB, Phone, TIN, Address, Username, Password
- Optionally add first vehicle: Make, Model, Plate, Frame No, Engine No, Manufacture Year, Registered Year
- On save: creates Customer document, then Vehicle document linked to that customer

### B. Service Center Registration (Admin)
- **Route:** `/register/service-center`
- Admin fills: Center Name, Owner Name, BR Number, TIN, Partnership status
- System auto-generates: Username = BR Number, Password = `{name}123`
- Credentials are shown to admin after successful registration

### C. Job Recording (Service Center / Admin)
- **Route:** `/register/job`
- Search vehicle by plate number → auto-populates customer info
- Fill: date, job description, parts (qty, part#, description, amount), labor items
- Total auto-calculated from parts + labor
- Saved as Job document linked to vehicle, customer, and service center

### D. Vehicle Ownership Transfer (Admin)
- **Route:** `/transfer`
- Step 1: Search vehicle by plate number
- Step 2: Search existing customers by name or NIC — OR — register a new customer inline
- New customer registration auto-generates credentials
- Transfer: current owner is added to `ownershipHistory[]` array, `customerId` field updated to new owner

### E. Service Booking System (Customer → Service Center) ← New
**Customer side (`/customer/dashboard`):**
1. Click **"Book Service Center"** button (top-right of dashboard)
2. Fill booking form:
   - **Service Center:** Dropdown of all registered service centers
   - **Vehicle:** Dropdown shows **only the customer's own registered vehicles** (plate + make + model)
   - **Preferred Date:** Date picker (min = today)
   - **Job Type:** Select from: General Service, Oil Change, Electrical Repair, Body Work, Tyre & Wheel, Brake Service, Engine Repair, AC Service, Transmission Service, Other
   - **Description:** Free text for detailed description
3. On submit: `POST /api/bookings` → booking saved with status `pending`
4. **"My Bookings"** side panel shows all booking requests:
   - Status badge: 🟡 Pending / 🟢 Confirmed / 🔴 Declined
   - Service center note (if any)
   - Count badge on button notifies when bookings are responded to

**Service Center side (`/service-center/dashboard`):**
1. **"Booking Requests"** tab with pending count badge
2. Each booking card shows: customer name, phone, vehicle plate, date, job type, description
3. Click expand (▼) on any **pending** booking to reveal action panel
4. Enter optional note → click **Confirm** or **Decline**
5. Status updates in real-time; customer can see the response in their "My Bookings" panel
6. Stats card on Dashboard tab shows pending count; click to navigate to Bookings tab

### F. Complaint / Messaging System
- **Customer & Service Center:** FAB (floating red button) → opens complaint modal
- Fields: Subject, Message
- Sent to: `POST /api/complaints`
- **Admin:** `/inbox` page with `AdminInbox` component — lists all messages, mark as read

### G. Admin Calendar & Reminders
- Located at the bottom of the Admin Dashboard
- Monthly calendar view with navigation
- Click any date → create a reminder (title + optional description)
- Reminders appear as dots on calendar days
- Click reminder dot → view details and delete

---

## 11. Environment Configuration

### `server/.env`
```env
MONGO_URI=mongodb+srv://gnanarubanthirumal14_db_user:GWjwr0Vhx1w7fDVt@cluster0.uskwfov.mongodb.net/?appName=Cluster0
PORT=5000
NODE_ENV=development
```

### `vite.config.js`
```js
export default defineConfig({
  plugins: [react()],
  server: {
    port: 8080,
    host: true
  }
})
```

### `src/utils/storage.js`
```js
const API_BASE_URL = 'http://127.0.0.1:5000/api';
```
> ⚠️ If you change the backend port, update this file too.

---

## 12. Known Issues & Notes

### ⚠️ Security Concerns (For Future Fix)
- [ ] Passwords stored as **plain text** in MongoDB — should use `bcrypt` hashing
- [ ] No JWT tokens — API routes have **no authentication middleware**; any request can access any endpoint
- [ ] Admin credentials are **hardcoded** in `AuthContext.jsx`

### 🔧 Technical Notes
- **dotenv v17+** returns `{ parsed: null }` on repeated `config()` calls — fixed in `server.js` by calling `dotenv.config()` only once
- **Vehicle plate search** uses case-insensitive regex to handle uppercase/lowercase variations
- **Booking vehicle restriction** — enforced entirely on the frontend (dropdown limited to `user.vehicles`); the backend does not validate ownership — a future improvement would be to add server-side validation
- **Session persistence** uses `localStorage` only — no JWT or session tokens

### 📋 Features Not Yet Implemented
- [ ] Password hashing
- [ ] JWT authentication middleware
- [ ] Forgot password / reset password flow
- [ ] Email notifications for bookings
- [ ] Admin response to complaints (currently admin can only read and delete)
- [ ] Search/filter in customer and service center lists
- [ ] Pagination for large datasets
- [ ] Vehicle photo upload
- [ ] PDF invoice generation / download
- [ ] Service center working hours / availability schedule

### 🗂️ Dependencies (package.json)
```json
"dependencies": {
  "cors": "^2.8.6",
  "dotenv": "^17.2.3",
  "express": "^5.2.1",
  "lucide-react": "^0.563.0",
  "mongoose": "^9.1.5",
  "react": "^19.2.0",
  "react-dom": "^19.2.0",
  "react-router-dom": "^7.12.0"
},
"devDependencies": {
  "@vitejs/plugin-react": "^5.1.1",
  "vite": "^7.2.4"
}
```

---

## Quick Reference — Resuming Development

```powershell
# 1. Navigate to project
cd "C:\Users\User\Desktop\Final"

# 2. Install dependencies (if needed)
npm install

# 3. Start backend (Terminal 1)
node server/server.js

# 4. Start frontend (Terminal 2)
npm run dev

# 5. Open browser
# → http://localhost:8080/
```

**Test logins:**
| Role | URL | Username | Password |
|------|-----|----------|----------|
| Admin | `/login` | `Admin` | `Admin123` |
| Customer | `/customer/login` | *(set during registration)* | *(set during registration)* |
| Service Center | `/service-center/login` | *(BR Number)* | `{centername}123` |

---

*Documentation generated: 24 February 2026*  
*Project: Centralized Vehicle Management System (CVMS)*
