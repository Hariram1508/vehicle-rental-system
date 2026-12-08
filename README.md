# 🚗 Vehicle Rental System (MERN + Tailwind)

React (Vite) + Tailwind CSS + Node.js + Express + MongoDB

## Features
- Vehicle listing with search, type filter and max price filter
- Vehicle details + booking with date range and automatic price calculation
- Double-booking prevention (date overlap check)
- My Bookings page (find bookings by phone number, cancel booking)
- Admin page to add vehicles and delete vehicles

## Folder Structure
```
vehicle-rental-system/
├── server/            # Express + MongoDB API
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/Vehicle.js, Booking.js
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/errorHandler.js
│   │   └── index.js
│   ├── seed.js
│   └── package.json
└── client/            # React + Tailwind (Vite)
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── api.js
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

## 1. Local Setup

### Prerequisites
- Node.js 18+ (https://nodejs.org)
- MongoDB Atlas account (free) OR local MongoDB

### Backend
```bash
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
# Edit .env and put your MONGO_URI
npm run seed                # inserts sample vehicles
npm run dev                 # runs on http://localhost:5000
```

### Frontend
```bash
cd client
npm install
cp .env.example .env
npm run dev                 # runs on http://localhost:5173
```
Open http://localhost:5173

## 2. Deployment

### Step A: MongoDB Atlas (database)
1. Go to https://cloud.mongodb.com → create free cluster (M0).
2. Database Access → add user with username + password.
3. Network Access → Add IP → "Allow access from anywhere" (0.0.0.0/0).
4. Connect → Drivers → copy the connection string, replace `<password>`.
   Example: `mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/vehicle-rental`

### Step B: Backend on Render
1. Push the project to GitHub.
2. https://render.com → New → Web Service → connect repo.
3. Settings:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Environment Variables:
   - `MONGO_URI` = your Atlas connection string
   - `CLIENT_URL` = your frontend URL (add after Step C; e.g. https://vehicle-rental.vercel.app)
5. Deploy. Note your backend URL, e.g. `https://vehicle-api.onrender.com`.
6. Run seed once (optional): on your PC set MONGO_URI in server/.env and run `npm run seed`.

### Step C: Frontend on Vercel
1. https://vercel.com → Add New Project → import repo.
2. Root Directory: `client`
3. Framework preset: Vite (auto detected).
4. Environment Variable:
   - `VITE_API_URL` = `https://vehicle-api.onrender.com/api`
5. Deploy. Then go back to Render and set `CLIENT_URL` to your Vercel URL.

## 3. Next Steps (after you are comfortable)
- Add JWT login/register for real customers and admin role
- Image upload with Cloudinary
- Payment gateway (Razorpay / Stripe)
- Email/SMS confirmation
