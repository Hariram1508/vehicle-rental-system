import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api.js';

const ICONS = { car: '🚗', bike: '🏍️', suv: '🚙', van: '🚐', auto: '🛺' };
const emptyForm = { customerName: '', phone: '', email: '', startDate: '', endDate: '' };
const formatDateInput = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
const addDaysToDate = (dateString, days) => {
  const [year, month, day] = dateString.split('-').map(Number);
  return formatDateInput(new Date(year, month - 1, day + days));
};

export default function VehicleDetail() {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    api.getVehicle(id).then(setVehicle).catch((err) => setMessage({ type: 'error', text: err.message }));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Live price estimate
  const days =
    form.startDate && form.endDate
      ? Math.max(0, Math.ceil((new Date(form.endDate) - new Date(form.startDate)) / 86400000))
      : 0;
  const estimate = vehicle && days > 0 ? days * vehicle.pricePerDay : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });
    try {
      const booking = await api.createBooking({ ...form, vehicle: id });
      setMessage({
        type: 'success',
        text: `Booking confirmed! Total ₹${booking.totalPrice} for ${booking.totalDays} day(s).`,
      });
      setForm(emptyForm);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (!vehicle && message.type === 'error') {
    return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-center text-sm font-medium text-red-700">{message.text}</p>;
  }
  if (!vehicle) return <p className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm font-medium text-slate-500 shadow-sm">Loading vehicle...</p>;

  const today = formatDateInput(new Date());
  const earliestEndDate = addDaysToDate(form.startDate || today, 1);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-5 lg:gap-8">
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:col-span-3">
        <div className="flex h-64 items-center justify-center bg-gradient-to-br from-indigo-100 via-violet-50 to-sky-100 sm:h-80">
          {vehicle.image && !imageFailed ? (
            <img src={vehicle.image} alt={vehicle.name} onError={() => setImageFailed(true)} className="h-full w-full object-cover" />
          ) : (
            <span className="text-8xl">{ICONS[vehicle.type] || '🚗'}</span>
          )}
        </div>
        <div className="space-y-4 p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">{vehicle.type} for rent</p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{vehicle.name}</h1>
            </div>
            <p className="rounded-xl bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700">
              ₹{vehicle.pricePerDay}<span className="ml-1 font-medium text-indigo-500">/ day</span>
            </p>
          </div>
          {vehicle.description && <p className="leading-6 text-slate-600">{vehicle.description}</p>}
          <ul className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-sm text-slate-700 sm:grid-cols-2">
            <li className="rounded-xl bg-slate-50 px-3 py-2.5">🏷️ <span className="text-slate-500">Type</span><span className="ml-2 font-semibold capitalize">{vehicle.type}</span></li>
            <li className="rounded-xl bg-slate-50 px-3 py-2.5">⛽ <span className="text-slate-500">Fuel</span><span className="ml-2 font-semibold capitalize">{vehicle.fuelType}</span></li>
            <li className="rounded-xl bg-slate-50 px-3 py-2.5">⚙️ <span className="text-slate-500">Gear</span><span className="ml-2 font-semibold capitalize">{vehicle.transmission}</span></li>
            <li className="rounded-xl bg-slate-50 px-3 py-2.5">💺 <span className="text-slate-500">Seats</span><span className="ml-2 font-semibold">{vehicle.seats}</span></li>
            <li className="rounded-xl bg-slate-50 px-3 py-2.5 sm:col-span-2">📍 <span className="ml-1 font-semibold">{vehicle.location}</span></li>
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7 lg:sticky lg:top-24 lg:col-span-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Reserve online</p>
        <h2 className="mb-5 mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Book this vehicle</h2>

        {message.text && (
          <div
            role={message.type === 'error' ? 'alert' : 'status'}
            className={`mb-4 rounded p-3 text-sm ${
              message.type === 'success' ? 'rounded-xl border border-green-200 bg-green-50 text-green-700' : 'rounded-xl border border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {message.text}{' '}
            {message.type === 'success' && (
              <Link to="/my-bookings" className="font-semibold underline">View my bookings</Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            Full name <span className="text-red-500">*</span>
            <input name="customerName" autoComplete="name" value={form.customerName} onChange={handleChange} placeholder="Your full name" className="input" required />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            Phone number <span className="text-red-500">*</span>
            <input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} placeholder="Your phone number" className="input" required />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            Email <span className="font-normal text-slate-400">(optional)</span>
            <input name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className="input" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="start-date" className="mb-1 block text-sm text-slate-600">Start date *</label>
              <input id="start-date" name="startDate" type="date" min={today} value={form.startDate} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label htmlFor="end-date" className="mb-1 block text-sm text-slate-600">End date *</label>
              <input id="end-date" name="endDate" type="date" min={earliestEndDate} value={form.endDate} onChange={handleChange} className="input" required />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-indigo-50 p-4">
            <span className="text-sm font-medium text-slate-600">{days} {days === 1 ? 'day' : 'days'}</span>
            <span className="text-right font-bold text-indigo-700">Estimated total: ₹{estimate}</span>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Confirming booking...' : 'Confirm booking'}
          </button>
          <p className="text-center text-xs text-slate-500">Your booking is subject to vehicle availability.</p>
        </form>
      </div>
    </div>
  );
}
