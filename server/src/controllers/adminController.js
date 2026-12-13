import Vehicle from '../models/Vehicle.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// GET /api/admin/stats
export const getAdminStats = asyncHandler(async (req, res) => {
  const [
    totalVehicles,
    availableVehicles,
    totalCustomers,
    bookings,
  ] = await Promise.all([
    Vehicle.countDocuments({}),
    Vehicle.countDocuments({ isAvailable: true }),
    User.countDocuments({ role: 'customer' }),
    Booking.find({})
      .populate('vehicle', 'name type location')
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const statusCounts = {
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  };

  let totalRevenue = 0;
  for (const booking of bookings) {
    if (statusCounts[booking.status] !== undefined) {
      statusCounts[booking.status] += 1;
    }
    if (booking.status !== 'cancelled') {
      totalRevenue += booking.totalPrice || 0;
    }
  }

  res.json({
    totalVehicles,
    availableVehicles,
    unavailableVehicles: Math.max(0, totalVehicles - availableVehicles),
    totalCustomers,
    totalBookings: bookings.length,
    activeBookings: statusCounts.pending + statusCounts.confirmed,
    statusCounts,
    totalRevenue,
    recentBookings: bookings.slice(0, 5),
  });
});
