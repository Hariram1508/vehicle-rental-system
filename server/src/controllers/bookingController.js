import Booking from '../models/Booking.js';
import Vehicle from '../models/Vehicle.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const DAY_MS = 1000 * 60 * 60 * 24;

// POST /api/bookings
export const createBooking = asyncHandler(async (req, res) => {
  const { vehicle: vehicleId, customerName, phone, email, startDate, endDate } = req.body;

  if (!vehicleId || !customerName || !phone || !startDate || !endDate) {
    res.status(400);
    throw new Error('Please fill all required fields');
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start) || isNaN(end) || end <= start) {
    res.status(400);
    throw new Error('End date must be after start date');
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

  const booking = await Booking.create({
    vehicle: vehicle._id,
    customerName,
    phone,
    email,
    startDate: start,
    endDate: end,
    totalDays,
    totalPrice: totalDays * vehicle.pricePerDay,
  });

  res.status(201).json(booking);
});

// GET /api/bookings?phone=9876543210
export const getBookings = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.phone) filter.phone = req.query.phone;

  const bookings = await Booking.find(filter)
    .populate('vehicle', 'name type image pricePerDay')
    .sort({ createdAt: -1 });
  res.json(bookings);
});

// PATCH /api/bookings/:id/cancel
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }
  if (booking.status === 'cancelled') {
    res.status(400);
    throw new Error('Booking is already cancelled');
  }
  booking.status = 'cancelled';
  await booking.save();
  res.json(booking);
});
