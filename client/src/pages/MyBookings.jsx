import { useState } from 'react';
import { api } from '../api.js';

const STATUS_STYLE = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-slate-200 text-slate-700',
};

export default function MyBookings() {
  const [phone, setPhone] = useState('');
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [cancellingId, setCancellingId] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    setSearching(true);
    setSearched(false);
    setBookings([]);
    try {
      setBookings(await api.getBookings(phone));
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    setCancellingId(id);
    try {
      const updated = await api.cancelBooking(id);
      setBookings((prev) => prev.map((b) => (b._id === id ? { ...b, status: updated.status } : b)));
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId('');
    }
  };

  return (
    <section className="mx-auto max-w-3xl">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Your trips</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">My Bookings</h1>
        <p className="mt-2 text-sm text-slate-500">Enter the phone number used when you made your booking.</p>
      </div>

      <form onSubmit={handleSearch} className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:p-5">
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Enter phone number used for booking"
          type="tel"
          autoComplete="tel"
          aria-label="Phone number used for booking"
          className="input"
          required
        />
        <button type="submit" disabled={searching} className="btn-primary shrink-0">
          {searching ? 'Searching...' : 'Find bookings'}
        </button>
      </form>

      {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">{error}</p>}

      {searched && bookings.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h2 className="font-bold text-slate-900">No bookings found</h2>
          <p className="mt-1 text-sm text-slate-500">Check the phone number and try again.</p>
        </div>
      )}

      <div className="space-y-4">
        {bookings.map((b) => (
          <div key={b._id} className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">{b.vehicle?.name || 'Vehicle removed'}</h3>
              <p className="mt-1 text-sm text-slate-500">
                {new Date(b.startDate).toLocaleDateString()} → {new Date(b.endDate).toLocaleDateString()} · {b.totalDays} day(s)
              </p>
              <p className="mt-2 text-lg font-extrabold text-slate-900">₹{b.totalPrice}</p>
              <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[b.status] || 'bg-slate-100 text-slate-700'}`}>
                {b.status}
              </span>
            </div>
            {b.status !== 'cancelled' && b.status !== 'completed' && (
              <button
                onClick={() => handleCancel(b._id)}
                disabled={cancellingId === b._id}
                className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancellingId === b._id ? 'Cancelling...' : 'Cancel booking'}
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
