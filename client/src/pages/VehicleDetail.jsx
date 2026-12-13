import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import {
  addDaysToDate,
  formatDateInput,
  formatINR,
  formatShortDate,
  getFallbackVehicleImage,
  getVehicleImage,
} from '../utils/vehicles.js';

const emptyForm = {
  customerName: '',
  phone: '',
  email: '',
  pickupLocation: '',
  startDate: '',
  endDate: '',
  paymentMethod: 'online',
  notes: '',
};

export default function VehicleDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewNotice, setReviewNotice] = useState('');

  const loadVehicle = useCallback(async () => {
    try {
      const data = await api.getVehicle(id);
      setVehicle(data);
      setForm((prev) => ({
        ...prev,
        pickupLocation: prev.pickupLocation || data.location || '',
      }));
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }, [id]);

  useEffect(() => {
    loadVehicle();
  }, [loadVehicle]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'startDate' && value && prev.endDate && value >= prev.endDate) {
        next.endDate = addDaysToDate(value, 1);
      }
      return next;
    });
  };

  const days =
    form.startDate && form.endDate
      ? Math.max(0, Math.ceil((new Date(form.endDate) - new Date(form.startDate)) / 86400000))
      : 0;
  const estimate = vehicle && days > 0 ? days * vehicle.pricePerDay : 0;

  const hasDateConflict = Boolean(
    form.startDate &&
      form.endDate &&
      days > 0 &&
      vehicle?.bookedRanges?.some((range) => {
        const rangeStart = new Date(range.startDate);
        const rangeEnd = new Date(range.endDate);
        const chosenStart = new Date(form.startDate);
        const chosenEnd = new Date(form.endDate);
        return rangeStart < chosenEnd && rangeEnd > chosenStart;
      })
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });
    setConfirmedBooking(null);
    try {
      const booking = await api.createBooking({ ...form, vehicle: id });
      setConfirmedBooking(booking);
      setMessage({
        type: 'success',
        text: `Booking confirmed (${booking.bookingCode})!`,
      });
      setForm({
        ...emptyForm,
        customerName: user?.name || '',
        phone: user?.phone || '',
        email: user?.email || '',
        pickupLocation: vehicle?.location || '',
      });
      await loadVehicle();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewSaving(true);
    setReviewNotice('');
    try {
      await api.addVehicleReview(id, reviewForm);
      setReviewForm({ rating: 5, comment: '' });
      setReviewNotice('Thanks! Your review has been published.');
      await loadVehicle();
    } catch (err) {
      setReviewNotice(err.message);
    } finally {
      setReviewSaving(false);
    }
  };

  if (!vehicle && message.type === 'error') {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <p role="alert" className="text-sm font-semibold text-red-700">
          {message.text}
        </p>
        <Link to="/" className="btn-secondary mt-4">
          ← Back to vehicles
        </Link>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <p className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm font-medium text-slate-500 shadow-sm">
        Loading vehicle details...
      </p>
    );
  }

  const today = formatDateInput(new Date());
  const earliestEndDate = addDaysToDate(form.startDate || today, 1);
  const imageSrc = imageFailed ? getFallbackVehicleImage(vehicle) : getVehicleImage(vehicle);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 print:hidden">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
        >
          ← Back to fleet
        </Link>
        {!vehicle.isAvailable && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            Currently unavailable for booking
          </span>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-5 lg:gap-8">
        {/* Left column: Showcase + Availability + Reviews */}
        <div className="space-y-6 lg:col-span-3">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="relative flex h-64 items-center justify-center bg-slate-100 sm:h-80">
              <img
                src={imageSrc}
                alt={vehicle.name}
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover"
              />
              {vehicle.averageRating > 0 && (
                <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                  <span className="text-amber-400">★</span>
                  <span>{vehicle.averageRating.toFixed(1)}</span>
                  <span className="text-slate-300">
                    ({vehicle.reviewCount} {vehicle.reviewCount === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-5 p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    {vehicle.type} for rent
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {vehicle.name}
                  </h1>
                  {(vehicle.brand || vehicle.model || vehicle.year) && (
                    <p className="mt-1 text-sm text-slate-500">
                      {[vehicle.brand, vehicle.model, vehicle.year].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>
                <p className="rounded-xl bg-indigo-50 px-4 py-2.5 text-base font-extrabold text-indigo-700">
                  {formatINR(vehicle.pricePerDay)}
                  <span className="ml-1 text-xs font-medium text-indigo-500">/ day</span>
                </p>
              </div>

              {vehicle.description && <p className="leading-6 text-slate-600">{vehicle.description}</p>}

              {vehicle.features?.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Included features
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {vehicle.features.map((feat) => (
                      <span
                        key={feat}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                      >
                        ✓ {feat}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <ul className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-sm text-slate-700 sm:grid-cols-2">
                <li className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                  🏷️ <span className="text-slate-500">Type:</span>{' '}
                  <span className="font-semibold capitalize">{vehicle.type}</span>
                </li>
                <li className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                  ⛽ <span className="text-slate-500">Fuel:</span>{' '}
                  <span className="font-semibold capitalize">{vehicle.fuelType}</span>
                </li>
                <li className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                  ⚙️ <span className="text-slate-500">Transmission:</span>{' '}
                  <span className="font-semibold capitalize">{vehicle.transmission}</span>
                </li>
                <li className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                  💺 <span className="text-slate-500">Capacity:</span>{' '}
                  <span className="font-semibold">{vehicle.seats} seats</span>
                </li>
                <li className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                  📍 <span className="text-slate-500">Pickup city:</span>{' '}
                  <span className="font-semibold">{vehicle.location}</span>
                </li>
                {vehicle.registrationNumber && (
                  <li className="rounded-xl bg-slate-50 px-3.5 py-2.5">
                    🪪 <span className="text-slate-500">Plate:</span>{' '}
                    <span className="font-mono font-semibold">{vehicle.registrationNumber}</span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Upcoming Booked Dates */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-slate-900">Availability schedule</h2>
            <p className="mt-1 text-xs text-slate-500">
              Dates listed below are already reserved and cannot be double-booked.
            </p>
            {vehicle.bookedRanges?.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {vehicle.bookedRanges.map((range, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"
                  >
                    🗓️ {formatShortDate(range.startDate)} → {formatShortDate(range.endDate)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700">
                ✓ Wide open — no upcoming reservations yet.
              </p>
            )}
          </div>

          {/* Reviews Section */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">Customer reviews</h2>
                <p className="text-xs text-slate-500">
                  {vehicle.reviewCount > 0
                    ? `${vehicle.averageRating.toFixed(1)} average from ${vehicle.reviewCount} review(s)`
                    : 'Be the first to review this ride.'}
                </p>
              </div>
            </div>

            {user ? (
              <form onSubmit={handleReviewSubmit} className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Share your experience as {user.name}
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewForm((r) => ({ ...r, rating: star }))}
                        aria-label={`Rate ${star} stars`}
                        className={`text-xl leading-none transition ${
                          star <= reviewForm.rating ? 'text-amber-400' : 'text-slate-300'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((r) => ({ ...r, comment: e.target.value }))}
                  placeholder="How was the vehicle condition and pickup experience?"
                  className="input resize-none bg-white"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">{reviewNotice}</span>
                  <button type="submit" disabled={reviewSaving} className="btn-primary px-4 py-2 text-xs">
                    {reviewSaving ? 'Saving...' : 'Post review'}
                  </button>
                </div>
              </form>
            ) : (
              <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
                  Sign in
                </Link>{' '}
                to leave a rating and review for this vehicle.
              </p>
            )}

            {vehicle.reviews?.length > 0 && (
              <ul className="mt-4 divide-y divide-slate-100">
                {vehicle.reviews.map((rev) => (
                  <li key={rev._id} className="py-3.5 first:pt-1 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">{rev.authorName}</span>
                      <span className="text-xs font-semibold text-amber-500">
                        {'★'.repeat(rev.rating)}
                        <span className="text-slate-200">{'★'.repeat(5 - rev.rating)}</span>
                      </span>
                    </div>
                    {rev.comment && <p className="mt-1 text-sm text-slate-600">{rev.comment}</p>}
                    <p className="mt-1 text-[11px] text-slate-400">
                      {formatShortDate(rev.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right column: Booking Card or Confirmation Receipt */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7 lg:sticky lg:top-24 lg:col-span-2">
          {confirmedBooking ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-lg text-emerald-700">
                  ✓
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                    Reservation confirmed
                  </p>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {confirmedBooking.bookingCode}
                  </h2>
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Vehicle</span>
                  <span className="font-semibold text-slate-900">{vehicle.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Dates</span>
                  <span className="font-semibold text-slate-900">
                    {formatShortDate(confirmedBooking.startDate)} →{' '}
                    {formatShortDate(confirmedBooking.endDate)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Duration</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedBooking.totalDays} day(s)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Pickup</span>
                  <span className="font-semibold text-slate-900">
                    {confirmedBooking.pickupLocation || vehicle.location}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment</span>
                  <span className="font-semibold capitalize text-slate-900">
                    {confirmedBooking.paymentMethod} ({confirmedBooking.paymentStatus})
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base">
                  <span className="font-bold text-slate-800">Total amount</span>
                  <span className="font-extrabold text-indigo-700">
                    {formatINR(confirmedBooking.totalPrice)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 print:hidden">
                <button type="button" onClick={() => window.print()} className="btn-secondary">
                  Print receipt
                </button>
                <Link to="/my-bookings" className="btn-primary px-4 py-2.5 text-sm">
                  My Bookings
                </Link>
              </div>
              <button
                type="button"
                onClick={() => setConfirmedBooking(null)}
                className="w-full text-center text-xs font-semibold text-indigo-600 hover:underline print:hidden"
              >
                Book another trip for this vehicle
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Reserve online
              </p>
              <h2 className="mb-5 mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
                Book this vehicle
              </h2>

              {message.text && message.type === 'error' && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700"
                >
                  {message.text}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                  Full name <span className="text-red-500">*</span>
                  <input
                    name="customerName"
                    autoComplete="name"
                    value={form.customerName}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className="input"
                    required
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                    Phone <span className="text-red-500">*</span>
                    <input
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="9876543210"
                      className="input"
                      required
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                    Email
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="input"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                  Pickup spot / hub
                  <input
                    name="pickupLocation"
                    value={form.pickupLocation}
                    onChange={handleChange}
                    placeholder={vehicle.location}
                    className="input"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="start-date" className="mb-1 block text-sm font-medium text-slate-700">
                      Start date <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="start-date"
                      name="startDate"
                      type="date"
                      min={today}
                      value={form.startDate}
                      onChange={handleChange}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="end-date" className="mb-1 block text-sm font-medium text-slate-700">
                      End date <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="end-date"
                      name="endDate"
                      type="date"
                      min={earliestEndDate}
                      value={form.endDate}
                      onChange={handleChange}
                      className="input"
                      required
                    />
                  </div>
                </div>

                {hasDateConflict && (
                  <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                    Selected dates overlap with an existing reservation. Please choose different dates.
                  </p>
                )}

                <div>
                  <span className="mb-1.5 block text-sm font-medium text-slate-700">
                    Payment option
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, paymentMethod: 'online' }))}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        form.paymentMethod === 'online'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Pay now (Instant)
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, paymentMethod: 'pickup' }))}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        form.paymentMethod === 'pickup'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Pay at pickup
                    </button>
                  </div>
                </div>

                <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                  Trip notes <span className="font-normal text-slate-400">(optional)</span>
                  <input
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="e.g. Need child seat / 9 AM pickup"
                    className="input"
                  />
                </label>

                <div className="space-y-1.5 rounded-xl bg-indigo-50 p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                    <span>
                      {formatINR(vehicle.pricePerDay)} × {days} {days === 1 ? 'day' : 'days'}
                    </span>
                    <span>{formatINR(estimate)}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-indigo-100 pt-2">
                    <span className="text-sm font-semibold text-slate-800">Estimated total</span>
                    <span className="text-lg font-extrabold text-indigo-700">
                      {formatINR(estimate)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !vehicle.isAvailable || hasDateConflict}
                  className="btn-primary w-full"
                >
                  {!vehicle.isAvailable
                    ? 'Currently unavailable'
                    : submitting
                      ? 'Confirming booking...'
                      : 'Confirm booking'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
