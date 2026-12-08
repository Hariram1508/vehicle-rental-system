import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['car', 'bike', 'suv', 'van', 'auto'], required: true },
    brand: { type: String, trim: true },
    model: { type: String, trim: true },
    year: { type: Number, min: 1990, max: 2100 },
    fuelType: { type: String, enum: ['petrol', 'diesel', 'electric', 'cng'], default: 'petrol' },
    transmission: { type: String, enum: ['manual', 'automatic'], default: 'manual' },
    seats: { type: Number, default: 4, min: 1 },
    pricePerDay: { type: Number, required: true, min: 0 },
    location: { type: String, default: 'Chennai' },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Vehicle', vehicleSchema);
