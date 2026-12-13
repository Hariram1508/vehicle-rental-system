import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import VehicleDetail from './pages/VehicleDetail.jsx';
import MyBookings from './pages/MyBookings.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/vehicles/:id" element={<VehicleDetail />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<AdminDashboard defaultTab="fleet" />} />
          <Route path="/admin/add-vehicle" element={<AdminDashboard defaultTab="form" />} />
          <Route
            path="*"
            element={
              <p className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center font-medium text-slate-500 shadow-sm">
                Page not found
              </p>
            }
          />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500 print:hidden">
        © {new Date().getFullYear()} RentWheels <span className="px-1 text-slate-300">·</span> Self-drive &amp; city vehicle rentals
      </footer>
    </div>
  );
}
