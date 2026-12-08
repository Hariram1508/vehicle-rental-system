import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import VehicleDetail from './pages/VehicleDetail.jsx';
import MyBookings from './pages/MyBookings.jsx';
import AddVehicle from './pages/AddVehicle.jsx';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/vehicles/:id" element={<VehicleDetail />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/admin/add-vehicle" element={<AddVehicle />} />
          <Route path="*" element={<p className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center font-medium text-slate-500 shadow-sm">Page not found</p>} />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} RentWheels <span className="px-1 text-slate-300">·</span> Find your next ride
      </footer>
    </div>
  );
}
