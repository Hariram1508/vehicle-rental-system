import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatINR, formatShortDate, getFallbackVehicleImage, getVehicleImage } from '../utils/vehicles.js';

const STATUS_STYLE = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-slate-200 text-slate-700',
};

const PAYMENT_STYLE = {
  paid: 'bg-indigo-50 text-indigo-700',
  pending: 'bg-slate-100 text-slate-600',
  refunded: 'bg-purple-100 text-purple-700',
};

export default function MyBookings() {
  const { user, loading: authLoading } = useAuth();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [cancellingId, setCancellingId] = useState('');
  const [receiptBooking, setReceiptBooking] = useState(null);

  const loadMyBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getMyBookings();
      setBookings(Array.isArray(data) ? data : []);
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      loadMyBookings();
    }
  }, [authLoading, user, loadMyBookings]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!phone.trim() && !code.trim()) {
      setError('Enter a phone number or booking code.');
      return;
    }
    setError('');
    setLoading(true);
    setSearched(false);
    try {
      const data = await api.getBookings(phone.trim(), code.trim());
      setBookings(Array.isArray(data) ? data : []);
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (booking) => {
    if (!window.confirm(`Cancel booking ${booking.bookingCode || ''}?`)) return;
    setCancellingId(booking._id);
    setError('');
    try {
      const updated = await api.cancelBooking(booking._id, phone.trim() || booking.phone);
      setBookings((prev) => prev.map((b) => (b._id === booking._id ? updated : b)));
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId('');
    }
  };

  const filteredBookings =
    statusFilter === 'all' ? bookings : bookings.filter((b) => b.status === statusFilter);

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Your trips</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-500">
            {user
              ? `Showing bookings for ${user.name}, or look up a guest booking below.`
              : 'Sign in for automatic trip history, or look up a booking by phone number or code.'}
          </p>
        </div>
        {user && (
          <button type="button" onClick={loadMyBookings} className="btn-secondary">
            Refresh my trips
          </button>
        )}
      </div>

      <form
        onSubmit={handleSearch}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-5 sm:p-5 print:hidden"
      >
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone number (e.g. 9876543210)"
          type="tel"
          autoComplete="tel"
          aria-label="Phone number used for booking"
          className="input sm:col-span-2"
        />
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Booking code (e.g. RW-26-1001)"
          aria-label="Booking reference code"
          className="input sm:col-span-2"
        />
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Searching...' : 'Find'}
        </button>
      </form>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      {bookings.length > 0 && (
        <div className="flex flex-wrap gap-2 print:hidden">
          {['all', 'confirmed', 'pending', 'completed', 'cancelled'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === status
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      )}

      {loading && bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-14 text-center text-sm font-medium text-slate-500">
          Loading bookings...
        </div>
      ) : searched && filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h2 className="font-bold text-slate-900">No bookings found</h2>
          <p className="mt-1 text-sm text-slate-500">
            Check the phone number or booking code, or browse available rides to book your first trip.
          </p>
          <Link to="/" className="btn-primary mt-5">
            Explore vehicles
          </Link>
        </div>
      ) : (
        <div className="space-y-4 print:hidden">
          {filteredBookings.map((b) => (
            <div
              key={b._id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <img
                  src={getVehicleImage(b.vehicle)}
                  onError={(e) => {
                    e.currentTarget.src = getFallbackVehicleImage(b.vehicle);
                  }}
                  alt={b.vehicle?.name || 'Vehicle'}
                  className="hidden h-20 w-28 shrink-0 rounded-xl border border-slate-100 object-cover sm:block"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {b.bookingCode && (
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                        {b.bookingCode}
                      </span>
                    )}
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        STATUS_STYLE[b.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {b.status}
                    </span>
                    {b.paymentStatus && (
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          PAYMENT_STYLE[b.paymentStatus] || 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Payment: {b.paymentStatus}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 text-lg font-bold text-slate-900">
                    {b.vehicle ? (
                      <Link to={`/vehicles/${b.vehicle._id}`} className="hover:text-indigo-600">
                        {b.vehicle.name}
                      </Link>
                    ) : (
                      'Vehicle removed'
                    )}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {formatShortDate(b.startDate)} → {formatShortDate(b.endDate)} · {b.totalDays} day(s)
                    {b.pickupLocation ? ` · 📍 ${b.pickupLocation}` : ''}
                  </p>
                  <p className="mt-2 text-lg font-extrabold text-slate-900">
                    {formatINR(b.totalPrice)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                <button
                  type="button"
                  onClick={() => setReceiptBooking(b)}
                  className="btn-secondary px-3.5 py-2 text-xs"
                >
                  View receipt
                </button>
                {b.status !== 'cancelled' && b.status !== 'completed' && (
                  <button
                    type="button"
                    onClick={() => handleCancel(b)}
                    disabled={cancellingId === b._id}
                    className="rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {cancellingId === b._id ? 'Cancelling...' : 'Cancel booking'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Printable Receipt Modal */}
      {receiptBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm print:static print:bg-white print:p-0"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl print:shadow-none">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  RentWheels Receipt
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                  {receiptBooking.bookingCode || receiptBooking._id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReceiptBooking(null)}
                className="rounded-lg px-2 py-1 text-sm font-bold text-slate-400 hover:bg-slate-100 hover:text-slate-700 print:hidden"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Customer</span>
                <span className="font-semibold text-slate-900">{receiptBooking.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phone</span>
                <span className="font-semibold text-slate-900">{receiptBooking.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Vehicle</span>
                <span className="font-semibold text-slate-900">
                  {receiptBooking.vehicle?.name || 'Vehicle'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pickup</span>
                <span className="font-semibold text-slate-900">
                  {receiptBooking.pickupLocation || receiptBooking.vehicle?.location || '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Rental Period</span>
                <span className="font-semibold text-slate-900">
                  {formatShortDate(receiptBooking.startDate)} →{' '}
                  {formatShortDate(receiptBooking.endDate)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Duration</span>
                <span className="font-semibold text-slate-900">{receiptBooking.totalDays} day(s)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Booking Status</span>
                <span className="font-semibold capitalize text-slate-900">{receiptBooking.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment</span>
                <span className="font-semibold capitalize text-slate-900">
                  {receiptBooking.paymentMethod} ({receiptBooking.paymentStatus})
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
                <span className="font-bold text-slate-900">Total</span>
                <span className="font-extrabold text-indigo-700">
                  {formatINR(receiptBooking.totalPrice)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 print:hidden">
              <button type="button" onClick={() => setReceiptBooking(null)} className="btn-secondary">
                Close
              </button>
              <button type="button" onClick={() => window.print()} className="btn-primary px-4 py-2.5 text-sm">
                Print receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
