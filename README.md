# 🚗 RentWheels — Vehicle Rental System (MERN + Tailwind)

Full-stack vehicle rental application built with **React (Vite)**, **Tailwind CSS**, **Node.js**, **Express**, and **MongoDB**.

## Features
- **Fleet Discovery & Filtering**: Search by model/brand/city, filter by vehicle category (`car`, `suv`, `van`, `bike`, `auto`), city, fuel type, transmission, and max daily price, plus sorting (`Price Low-High`, `Price High-Low`, `Top Rated`, `Newest`).
- **Vehicle Details & Live Availability**: Displays vehicle specs, included features, upcoming reserved date ranges, customer ratings/reviews, and real-time overlap warnings before booking.
- **Smart Booking & Printable Receipts**: Automatic daily pricing, double-booking date-overlap prevention, past-date validation, unique booking codes (`RW-XX-XXXXXX`), online/pickup payment selection, and printable booking receipts.
- **JWT Authentication & Roles**: Customer & Admin registration/login (`scrypt` password hashing + HMAC-SHA256 JWT tokens), auto-filled checkout for signed-in users, and protected admin APIs.
- **My Bookings**: Auto-loads trips for signed-in users, supports guest lookup by phone number or booking code, status filtering, receipt viewing, and trip cancellation.
- **Admin Dashboard (`/admin`)**: KPI analytics (revenue, fleet readiness, active reservations, customers), full fleet CRUD + one-click availability toggles, and booking status management (`pending` → `confirmed` → `completed` / `cancelled`).

## Folder Structure
```
vehicle-rental-system/
├── server/                     # Express + MongoDB API
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/        # auth, vehicle, booking, admin
│   │   ├── middleware/         # auth (JWT/admin), errorHandler
│   │   ├── models/             # User, Vehicle, Booking, Review
│   │   ├── routes/
│   │   ├── utils/auth.js       # scrypt + HS256 JWT helpers
│   │   └── index.js
│   ├── tests/api.test.js       # Node built-in test suite
│   ├── seed.js
│   └── package.json
└── client/                     # React + Tailwind (Vite)
    ├── public/vehicles/        # Local SVG vehicle illustrations
    ├── src/
    │   ├── components/         # Navbar, VehicleCard
    │   ├── context/            # AuthContext
    │   ├── pages/              # Home, VehicleDetail, MyBookings, AdminDashboard, Login, Register
    │   ├── utils/vehicles.js
    │   ├── api.js
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

## 1. Local Setup

### Prerequisites
- Node.js 18+ (https://nodejs.org)
- MongoDB Atlas (free) OR local MongoDB

### Backend
```bash
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
# Edit .env and set MONGO_URI and JWT_SECRET
npm run seed                # seeds 8 vehicles, demo admin & customer, sample bookings & reviews
npm run dev                 # runs on http://localhost:5000
```

Demo accounts created by `npm run seed`:
- **Admin**: `admin@rentwheels.in` / `Admin@123`
- **Customer**: `customer@rentwheels.in` / `Customer@123`

### Frontend
```bash
cd client
npm install
cp .env.example .env
npm run dev                 # runs on http://localhost:5173
```
Open http://localhost:5173

## 2. Verification Commands
- Backend tests: `npm --prefix server test`
- Frontend production build: `npm --prefix client run build`
