import crypto from 'node:crypto';
import Booking from '../models/Booking.js';
import Vehicle from '../models/Vehicle.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const DAY_MS = 1000 * 60 * 60 * 24;
const ALLOWED_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'];
const ALLOWED_PAYMENT_STATUSES = ['pending', 'paid', 'refunded'];

const generateBookingCode = () => {
  const year = new Date().getFullYear().toString().slice(-2);
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `RW-${year}-${suffix}`;
};

const normalizePhoneDigits = (phone = '') => phone.replace(/\D/g, '');

// POST /api/bookings
export const createBooking = asyncHandler(async (req, res) => {
  const {
    vehicle: vehicleId,
    customerName,
    phone,
    email,
    startDate,
    endDate,
    pickupLocation,
    paymentMethod,
    notes,
  } = req.body;

  if (!vehicleId || !customerName?.trim() || !phone?.trim() || !startDate || !endDate) {
    res.status(400);
    throw new Error('Please fill all required fields');
  }

  if (normalizePhoneDigits(phone).length < 7) {
    res.status(400);
    throw new Error('Please enter a valid phone number');
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start) || isNaN(end) || end <= start) {
    res.status(400);
    throw new Error('End date must be after start date');
  }

  // Reject bookings that start before today (local date string comparison avoids UTC offset issues)
  const todayLocalStr = new Date().toLocaleDateString('en-CA');
  const startDateStr =
    typeof startDate === 'string' && /^\d{4}-\d{2}-\d{2}/.test(startDate)
      ? startDate.slice(0, 10)
      : start.toISOString().slice(0, 10);
  if (startDateStr < todayLocalStr) {
    res.status(400);
    throw new Error('Start date cannot be in the past');
  }

  const vehicle = await Vehicle.findById(vehicleId);
  if (!vehicle || !vehicle.isAvailable) {
    res.status(404);
    throw new Error('Vehicle not available');
  }

  // Overlap check: existing booking starts before new end AND ends after new start
  const clash = await Booking.findOne({
    vehicle: vehicleId,
    status: { $in: ['pending', 'confirmed'] },
    startDate: { $lt: end },
    endDate: { $gt: start },
  });
  if (clash) {
    res.status(409);
    throw new Error('Vehicle is already booked for these dates');
  }

  const totalDays = Math.max(1, Math.ceil((end - start) / DAY_MS));
  const method = paymentMethod === 'online' ? 'online' : 'pickup';

  const booking = await Booking.create({
    bookingCode: generateBookingCode(),
    vehicle: vehicle._id,
    user: req.user?._id,
    customerName: customerName.trim(),
    phone: phone.trim(),
    email: email?.trim() || req.user?.email || '',
    pickupLocation: pickupLocation?.trim() || vehicle.location,
    startDate: start,
    endDate: end,
    totalDays,
    pricePerDaySnapshot: vehicle.pricePerDay,
    totalPrice: totalDays * vehicle.pricePerDay,
    paymentMethod: method,
    paymentStatus: method === 'online' ? 'paid' : 'pending',
    notes: notes?.trim() || '',
    status: 'confirmed',
  });

  await booking.populate('vehicle', 'name type brand model image pricePerDay location');
  res.status(201).json(booking);
});

// GET /api/bookings/my (authenticated user's bookings)
export const getMyBookings = asyncHandler(async (req, res) => {
  const orConditions = [{ user: req.user._id }];
  if (req.user.phone) {
    orConditions.push({ phone: req.user.phone });
  }

  const bookings = await Booking.find({ $or: orConditions })
    .populate('vehicle', 'name type brand model image pricePerDay location')
    .sort({ createdAt: -1 });
  res.json(bookings);
});

// GET /api/bookings?phone=9876543210  OR  ?all=true (admin)
export const getBookings = asyncHandler(async (req, res) => {
  const { phone, code, all, status, search } = req.query;

  if (all === 'true') {
    if (!req.user || req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Admin access required to view all bookings');
    }

    const filter = {};
    if (status && ALLOWED_STATUSES.includes(status)) filter.status = status;
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ customerName: regex }, { phone: regex }, { bookingCode: regex }];
    }

    const bookings = await Booking.find(filter)
      .populate('vehicle', 'name type brand model image pricePerDay location')
      .sort({ createdAt: -1 });
    return res.json(bookings);
  }

  if (!phone?.trim() && !code?.trim()) {
    res.status(400);
    throw new Error('Please provide a phone number or booking code');
  }

  const filter = {};
  if (phone?.trim()) filter.phone = phone.trim();
  if (code?.trim()) filter.bookingCode = code.trim().toUpperCase();

  const bookings = await Booking.find(filter)
    .populate('vehicle', 'name type brand model image pricePerDay location')
    .sort({ createdAt: -1 });
  res.json(bookings);
});

// PATCH /api/bookings/:id/cancel
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate(
    'vehicle',
    'name type brand model image pricePerDay location'
  );
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  const isAdmin = req.user?.role === 'admin';
  const isOwnerById = req.user && booking.user && booking.user.toString() === req.user._id.toString();
  const isOwnerByPhone =
    (req.user?.phone && req.user.phone === booking.phone) ||
    (req.body?.phone && req.body.phone.trim() === booking.phone);

  if (!isAdmin && !isOwnerById && !isOwnerByPhone) {
    res.status(403);
    throw new Error('Not authorized to cancel this booking');
  }

  if (booking.status === 'cancelled') {
    res.status(400);
    throw new Error('Booking is already cancelled');
  }
  if (booking.status === 'completed') {
    res.status(400);
    throw new Error('Completed bookings cannot be cancelled');
  }

  booking.status = 'cancelled';
  if (booking.paymentStatus === 'paid') {
    booking.paymentStatus = 'refunded';
  }
  await booking.save();
  res.json(booking);
});

// PATCH /api/bookings/:id/status (admin)
export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status, paymentStatus } = req.body;
  const booking = await Booking.findById(req.params.id).populate(
    'vehicle',
    'name type brand model image pricePerDay location'
  );

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  if (status) {
    if (!ALLOWED_STATUSES.includes(status)) {
      res.status(400);
      throw new Error('Invalid booking status');
    }
    booking.status = status;
    if (status === 'completed' && booking.paymentStatus === 'pending') {
      booking.paymentStatus = 'paid';
    }
    if (status === 'cancelled' && booking.paymentStatus === 'paid') {
      booking.paymentStatus = 'refunded';
    }
  }

  if (paymentStatus) {
    if (!ALLOWED_PAYMENT_STATUSES.includes(paymentStatus)) {
      res.status(400);
      throw new Error('Invalid payment status');
    }
    booking.paymentStatus = paymentStatus;
  }

  await booking.save();
  res.json(booking);
});
