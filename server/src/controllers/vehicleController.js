import Vehicle from '../models/Vehicle.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORT_MAP = {
  price_asc: { pricePerDay: 1 },
  price_desc: { pricePerDay: -1 },
  rating: { averageRating: -1, reviewCount: -1, pricePerDay: 1 },
  newest: { createdAt: -1 },
};

// GET /api/vehicles?type=car&search=swift&maxPrice=1500&location=Chennai&fuelType=petrol&transmission=automatic&seats=5&sort=price_asc
export const getVehicles = asyncHandler(async (req, res) => {
  const { type, search, maxPrice, minPrice, location, fuelType, transmission, seats, sort } = req.query;
  const filter = { isAvailable: true };

  if (type) filter.type = type;
  if (location) filter.location = new RegExp(`^${escapeRegex(location)}$`, 'i');
  if (fuelType) filter.fuelType = fuelType;
  if (transmission) filter.transmission = transmission;
  if (seats) filter.seats = { $gte: Number(seats) };

  if (minPrice || maxPrice) {
    filter.pricePerDay = {};
    if (minPrice) filter.pricePerDay.$gte = Number(minPrice);
    if (maxPrice) filter.pricePerDay.$lte = Number(maxPrice);
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { brand: regex }, { model: regex }, { location: regex }];
  }

  const sortOrder = SORT_MAP[sort] || SORT_MAP.price_asc;
  const vehicles = await Vehicle.find(filter).sort(sortOrder);
  res.json(vehicles);
});

// GET /api/vehicles/meta/locations
export const getVehicleLocations = asyncHandler(async (req, res) => {
  const locations = await Vehicle.distinct('location', { isAvailable: true });
  res.json(locations.filter(Boolean).sort());
});

// GET /api/vehicles/admin/all (admin)
export const getAllVehiclesAdmin = asyncHandler(async (req, res) => {
  const vehicles = await Vehicle.find({}).sort({ createdAt: -1 });
  res.json(vehicles);
});

// GET /api/vehicles/:id
export const getVehicleById = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const [bookedRanges, reviews] = await Promise.all([
    Booking.find({
      vehicle: vehicle._id,
      status: { $in: ['pending', 'confirmed'] },
      endDate: { $gte: today },
    })
      .select('startDate endDate status')
      .sort({ startDate: 1 })
      .lean(),
    Review.find({ vehicle: vehicle._id }).sort({ createdAt: -1 }).lean(),
  ]);

  res.json({
    ...vehicle.toObject(),
    bookedRanges,
    reviews,
  });
});

// POST /api/vehicles (admin)
export const createVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.create(req.body);
  res.status(201).json(vehicle);
});

// PUT /api/vehicles/:id (admin)
export const updateVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }
  res.json(vehicle);
});

// PATCH /api/vehicles/:id/availability (admin)
export const toggleVehicleAvailability = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }
  vehicle.isAvailable =
    typeof req.body?.isAvailable === 'boolean' ? req.body.isAvailable : !vehicle.isAvailable;
  await vehicle.save();
  res.json(vehicle);
});

// DELETE /api/vehicles/:id (admin)
export const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }
  await Review.deleteMany({ vehicle: vehicle._id });
  res.json({ message: 'Vehicle deleted' });
});

// POST /api/vehicles/:id/reviews (authenticated)
export const addVehicleReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const numericRating = Number(rating);

  if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
    res.status(400);
    throw new Error('Rating must be between 1 and 5');
  }

  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }

  const review = await Review.findOneAndUpdate(
    { vehicle: vehicle._id, user: req.user._id },
    {
      vehicle: vehicle._id,
      user: req.user._id,
      authorName: req.user.name,
      rating: numericRating,
      comment: comment?.trim() || '',
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  const allReviews = await Review.find({ vehicle: vehicle._id }).select('rating').lean();
  const reviewCount = allReviews.length;
  const averageRating =
    reviewCount > 0
      ? Math.round((allReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 10) / 10
      : 0;

  vehicle.reviewCount = reviewCount;
  vehicle.averageRating = averageRating;
  await vehicle.save();

  res.status(201).json({ review, averageRating, reviewCount });
});
