import { Router } from 'express';
import {
  getVehicles,
  getVehicleLocations,
  getAllVehiclesAdmin,
  getVehicleById,
  createVehicle,
  updateVehicle,
  toggleVehicleAvailability,
  deleteVehicle,
  addVehicleReview,
} from '../controllers/vehicleController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = Router();

router.get('/meta/locations', getVehicleLocations);
router.get('/admin/all', protect, adminOnly, getAllVehiclesAdmin);

router.route('/').get(getVehicles).post(protect, adminOnly, createVehicle);
router
  .route('/:id')
  .get(getVehicleById)
  .put(protect, adminOnly, updateVehicle)
  .delete(protect, adminOnly, deleteVehicle);

router.patch('/:id/availability', protect, adminOnly, toggleVehicleAvailability);
router.post('/:id/reviews', protect, addVehicleReview);

export default router;
