import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatINR, formatShortDate, getFallbackVehicleImage, getVehicleImage } from '../utils/vehicles.js';

const EMPTY_VEHICLE = {
  name: '',
  type: 'car',
  brand: '',
  model: '',
  year: '',
  fuelType: 'petrol',
  transmission: 'manual',
  seats: 5,
  pricePerDay: '',
  location: 'Chennai',
  registrationNumber: '',
  featuresText: '',
  image: '',
  description: '',
  isAvailable: true,
};

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-slate-200 text-slate-700',
};

export default function AdminDashboard({ defaultTab = 'fleet' }) {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [tab, setTab] = useState(defaultTab);
  const [stats, setStats] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: '', text: '' });

  // Filters
  const [fleetSearch, setFleetSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('');
  const [bookingSearch, setBookingSearch] = useState('');

  // Add / Edit vehicle form
  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState(EMPTY_VEHICLE);
  const [savingVehicle, setSavingVehicle] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, vehiclesData, bookingsData] = await Promise.all([
        api.getAdminStats(),
        api.getAllVehiclesAdmin(),
        api.getAllBookingsAdmin(),
      ]);
      setStats(statsData && typeof statsData === 'object' ? statsData : null);
      setVehicles(Array.isArray(vehiclesData) ? vehiclesData : []);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadDashboard();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, isAdmin, loadDashboard]);

  if (authLoading) {
    return (
      <p className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm font-medium text-slate-500">
        Checking permissions...
      </p>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Protected area</p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">Admin Sign-In Required</h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in with an administrator account to manage the vehicle fleet, pricing, and customer bookings.
        </p>
        <Link to="/login" state={{ from: '/admin' }} className="btn-primary mt-6">
          Sign in as Admin
        </Link>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
        <h1 className="text-xl font-extrabold text-amber-900">Admin access required</h1>
        <p className="mt-2 text-sm text-amber-800">
          You are currently signed in as <span className="font-semibold">{user.email}</span> ({user.role}).
        </p>
        <Link to="/" className="btn-secondary mt-5">
          Return to fleet
        </Link>
      </div>
    );
  }

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const startEdit = (vehicle) => {
    setEditingId(vehicle._id);
    setForm({
      name: vehicle.name || '',
      type: vehicle.type || 'car',
      brand: vehicle.brand || '',
      model: vehicle.model || '',
      year: vehicle.year || '',
      fuelType: vehicle.fuelType || 'petrol',
      transmission: vehicle.transmission || 'manual',
      seats: vehicle.seats || 5,
      pricePerDay: vehicle.pricePerDay ?? '',
      location: vehicle.location || 'Chennai',
      registrationNumber: vehicle.registrationNumber || '',
      featuresText: (vehicle.features || []).join(', '),
      image: vehicle.image || '',
      description: vehicle.description || '',
      isAvailable: vehicle.isAvailable !== false,
    });
    setNotice({ type: '', text: '' });
    setTab('form');
  };

  const startAdd = () => {
    setEditingId('');
    setForm(EMPTY_VEHICLE);
    setNotice({ type: '', text: '' });
    setTab('form');
  };

  const handleVehicleSubmit = async (e) => {
    e.preventDefault();
    setSavingVehicle(true);
    setNotice({ type: '', text: '' });

    const payload = {
      name: form.name.trim(),
      type: form.type,
      brand: form.brand.trim(),
      model: form.model.trim(),
      year: Number(form.year) || undefined,
      fuelType: form.fuelType,
      transmission: form.transmission,
      seats: Number(form.seats),
      pricePerDay: Number(form.pricePerDay),
      location: form.location.trim() || 'Chennai',
      registrationNumber: form.registrationNumber.trim().toUpperCase(),
      features: form.featuresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      image: form.image.trim(),
      description: form.description.trim(),
      isAvailable: Boolean(form.isAvailable),
    };

    try {
      if (editingId) {
        await api.updateVehicle(editingId, payload);
        setNotice({ type: 'success', text: `Updated "${payload.name}" successfully.` });
      } else {
        await api.createVehicle(payload);
        setNotice({ type: 'success', text: `Added "${payload.name}" to the fleet.` });
      }
      setEditingId('');
      setForm(EMPTY_VEHICLE);
      setTab('fleet');
      await loadDashboard();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSavingVehicle(false);
    }
  };

  const handleToggleAvailability = async (vehicle) => {
    setNotice({ type: '', text: '' });
    try {
      const updated = await api.toggleVehicleAvailability(vehicle._id, !vehicle.isAvailable);
      setVehicles((prev) => prev.map((v) => (v._id === vehicle._id ? updated : v)));
      const refreshedStats = await api.getAdminStats();
      setStats(refreshedStats);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleDeleteVehicle = async (vehicle) => {
    if (!window.confirm(`Delete "${vehicle.name}" permanently?`)) return;
    setNotice({ type: '', text: '' });
    try {
      await api.deleteVehicle(vehicle._id);
      setNotice({ type: 'success', text: `Deleted "${vehicle.name}".` });
      await loadDashboard();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    setNotice({ type: '', text: '' });
    try {
      const updated = await api.updateBookingStatus(bookingId, { status });
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? updated : b)));
      const refreshedStats = await api.getAdminStats();
      setStats(refreshedStats);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const filteredVehicles = vehicles.filter((v) => {
    if (!fleetSearch.trim()) return true;
    const q = fleetSearch.toLowerCase();
    return (
      v.name?.toLowerCase().includes(q) ||
      v.brand?.toLowerCase().includes(q) ||
      v.location?.toLowerCase().includes(q) ||
      v.type?.toLowerCase().includes(q)
    );
  });

  const filteredBookings = bookings.filter((b) => {
    if (bookingStatusFilter && b.status !== bookingStatusFilter) return false;
    if (!bookingSearch.trim()) return true;
    const q = bookingSearch.toLowerCase();
    return (
      b.customerName?.toLowerCase().includes(q) ||
      b.phone?.toLowerCase().includes(q) ||
      b.bookingCode?.toLowerCase().includes(q) ||
      b.vehicle?.name?.toLowerCase().includes(q)
    );
  });

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Operations center
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={loadDashboard} className="btn-secondary">
            Refresh data
          </button>
          <button type="button" onClick={startAdd} className="btn-primary px-4 py-2.5 text-sm">
            + Add vehicle
          </button>
        </div>
      </div>

      {notice.text && (
        <p
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border p-3.5 text-sm font-medium ${
            notice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {notice.text}
        </p>
      )}

      {/* KPI Cards */}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Revenue
            </p>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {formatINR(stats.totalRevenue)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              From {stats.totalBookings - stats.statusCounts.cancelled} active/completed trips
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Fleet Readiness
            </p>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              {stats.availableVehicles} / {stats.totalVehicles}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats.unavailableVehicles} marked unavailable
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Reservations
            </p>
            <p className="mt-2 text-2xl font-extrabold text-indigo-600">{stats.activeBookings}</p>
            <p className="mt-1 text-xs text-slate-500">
              {stats.statusCounts.completed} completed · {stats.statusCounts.cancelled} cancelled
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Registered Customers
            </p>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.totalCustomers}</p>
            <p className="mt-1 text-xs text-slate-500">Customer accounts</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab('fleet')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'fleet'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          Fleet ({vehicles.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('bookings')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'bookings'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          Bookings ({bookings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('form')}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
            tab === 'form'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-100'
          }`}
        >
          {editingId ? 'Edit Vehicle' : 'Add Vehicle'}
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-14 text-center text-sm font-medium text-slate-500">
          Loading dashboard data...
        </div>
      ) : tab === 'fleet' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              value={fleetSearch}
              onChange={(e) => setFleetSearch(e.target.value)}
              placeholder="Filter fleet by name, brand, city, type..."
              className="input max-w-md"
            />
            <span className="text-xs font-medium text-slate-500">
              {filteredVehicles.length} vehicle(s)
            </span>
          </div>

          <div className="space-y-3">
            {filteredVehicles.map((v) => (
              <div
                key={v._id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={getVehicleImage(v)}
                    onError={(e) => {
                      e.currentTarget.src = getFallbackVehicleImage(v);
                    }}
                    alt={v.name}
                    className="h-16 w-24 shrink-0 rounded-xl border border-slate-100 object-cover"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900">{v.name}</h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          v.isAvailable
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {v.isAvailable ? 'Available' : 'Maintenance / Hidden'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs capitalize text-slate-500">
                      {v.type} · {v.fuelType} · {v.transmission} · {v.seats} seats · 📍 {v.location}
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-indigo-700">
                      {formatINR(v.pricePerDay)} / day
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(v)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    {v.isAvailable ? 'Set unavailable' : 'Make available'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(v)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteVehicle(v)}
                    className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : tab === 'bookings' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={bookingSearch}
              onChange={(e) => setBookingSearch(e.target.value)}
              placeholder="Search booking code, customer, phone, vehicle..."
              className="input max-w-md"
            />
            <select
              value={bookingStatusFilter}
              onChange={(e) => setBookingStatusFilter(e.target.value)}
              className="input max-w-[180px]"
            >
              <option value="">All statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
              No matching bookings found.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((b) => (
                <div
                  key={b._id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {b.bookingCode && (
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                          {b.bookingCode}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          STATUS_BADGE[b.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {b.status}
                      </span>
                      <span className="text-xs font-medium capitalize text-slate-500">
                        · {b.paymentMethod} ({b.paymentStatus})
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {b.vehicle?.name || 'Vehicle removed'} —{' '}
                      <span className="font-semibold text-indigo-700">
                        {formatINR(b.totalPrice)}
                      </span>
                    </h3>
                    <p className="text-sm text-slate-600">
                      Customer: <span className="font-semibold">{b.customerName}</span> ({b.phone})
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatShortDate(b.startDate)} → {formatShortDate(b.endDate)} ({b.totalDays} days)
                      {b.pickupLocation ? ` · Pickup: ${b.pickupLocation}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {b.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleBookingStatus(b._id, 'confirmed')}
                        className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Confirm
                      </button>
                    )}
                    {(b.status === 'confirmed' || b.status === 'pending') && (
                      <button
                        type="button"
                        onClick={() => handleBookingStatus(b._id, 'completed')}
                        className="btn-primary px-3 py-1.5 text-xs"
                      >
                        Mark completed
                      </button>
                    )}
                    {b.status !== 'cancelled' && b.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => handleBookingStatus(b._id, 'cancelled')}
                        className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white px-6 py-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Fleet catalog
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                {editingId ? 'Edit vehicle' : 'Add a new vehicle'}
              </h2>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId('');
                  setForm(EMPTY_VEHICLE);
                  setTab('fleet');
                }}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Cancel edit
              </button>
            )}
          </div>

          <form onSubmit={handleVehicleSubmit} className="grid gap-4 p-6 sm:grid-cols-2">
            <label className="block space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
              Vehicle name <span className="text-red-500">*</span>
              <input
                name="name"
                value={form.name}
                onChange={handleFormChange}
                placeholder="e.g. Honda City ZX"
                className="input"
                required
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Type
              <select name="type" value={form.type} onChange={handleFormChange} className="input">
                <option value="car">Car</option>
                <option value="suv">SUV</option>
                <option value="van">Van</option>
                <option value="bike">Bike</option>
                <option value="auto">Auto</option>
              </select>
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Brand
              <input
                name="brand"
                value={form.brand}
                onChange={handleFormChange}
                placeholder="e.g. Honda"
                className="input"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Model
              <input
                name="model"
                value={form.model}
                onChange={handleFormChange}
                placeholder="e.g. City"
                className="input"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Year
              <input
                name="year"
                type="number"
                min="1990"
                max="2100"
                value={form.year}
                onChange={handleFormChange}
                placeholder="2024"
                className="input"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Seats
              <input
                name="seats"
                type="number"
                min="1"
                value={form.seats}
                onChange={handleFormChange}
                className="input"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Fuel type
              <select
                name="fuelType"
                value={form.fuelType}
                onChange={handleFormChange}
                className="input"
              >
                <option value="petrol">Petrol</option>
                <option value="diesel">Diesel</option>
                <option value="electric">Electric</option>
                <option value="cng">CNG</option>
              </select>
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Transmission
              <select
                name="transmission"
                value={form.transmission}
                onChange={handleFormChange}
                className="input"
              >
                <option value="manual">Manual</option>
                <option value="automatic">Automatic</option>
              </select>
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Price per day (₹) <span className="text-red-500">*</span>
              <input
                name="pricePerDay"
                type="number"
                min="0"
                value={form.pricePerDay}
                onChange={handleFormChange}
                placeholder="2500"
                className="input"
                required
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Pickup city
              <input
                name="location"
                value={form.location}
                onChange={handleFormChange}
                placeholder="Chennai"
                className="input"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Registration number
              <input
                name="registrationNumber"
                value={form.registrationNumber}
                onChange={handleFormChange}
                placeholder="e.g. TN09AB1234"
                className="input"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
              Features <span className="font-normal text-slate-400">(comma-separated)</span>
              <input
                name="featuresText"
                value={form.featuresText}
                onChange={handleFormChange}
                placeholder="AC, Apple CarPlay, Rear Camera, ABS"
                className="input"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
              Image URL <span className="font-normal text-slate-400">(optional — uses built-in vector art if blank)</span>
              <input
                name="image"
                value={form.image}
                onChange={handleFormChange}
                placeholder="https://example.com/car.jpg or /vehicles/car-hatchback.svg"
                className="input"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleFormChange}
                rows={3}
                placeholder="Describe comfort, mileage, or ideal trip type..."
                className="input resize-y"
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
              <input
                type="checkbox"
                name="isAvailable"
                checked={form.isAvailable}
                onChange={handleFormChange}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Available for immediate customer booking
            </label>
            <button type="submit" disabled={savingVehicle} className="btn-primary sm:col-span-2">
              {savingVehicle
                ? 'Saving...'
                : editingId
                  ? 'Save changes'
                  : 'Add vehicle to fleet'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
