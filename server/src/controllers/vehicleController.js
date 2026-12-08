import Vehicle from '../models/Vehicle.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/vehicles?type=car&search=swift&maxPrice=1500&location=Chennai
export const getVehicles = asyncHandler(async (req, res) => {
  const { type, search, maxPrice, location } = req.query;
  const filter = { isAvailable: true };

  if (type) filter.type = type;
  if (location) filter.location = location;
  if (maxPrice) filter.pricePerDay = { $lte: Number(maxPrice) };
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: regex }, { brand: regex }, { model: regex }];
  }

  const vehicles = await Vehicle.find(filter).sort({ pricePerDay: 1 });
  res.json(vehicles);
});

// GET /api/vehicles/:id
export const getVehicleById = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }
  res.json(vehicle);
});

// POST /api/vehicles  (admin)
export const createVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.create(req.body);
  res.status(201).json(vehicle);
});

// PUT /api/vehicles/:id  (admin)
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

// DELETE /api/vehicles/:id  (admin)
export const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
  if (!vehicle) {
    res.status(404);
    throw new Error('Vehicle not found');
  }
  res.json({ message: 'Vehicle deleted' });
});
