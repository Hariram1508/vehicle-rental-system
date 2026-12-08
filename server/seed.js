import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './src/config/db.js';
import Vehicle from './src/models/Vehicle.js';

dotenv.config();

const vehicles = [
  { name: 'Maruti Swift', type: 'car', brand: 'Maruti', model: 'Swift', year: 2022, fuelType: 'petrol', transmission: 'manual', seats: 5, pricePerDay: 1200, location: 'Chennai', description: 'Compact and fuel efficient city car.' },
  { name: 'Hyundai Creta', type: 'suv', brand: 'Hyundai', model: 'Creta', year: 2023, fuelType: 'diesel', transmission: 'automatic', seats: 5, pricePerDay: 2500, location: 'Chennai', description: 'Comfortable SUV for family trips.' },
  { name: 'Toyota Innova', type: 'van', brand: 'Toyota', model: 'Innova Crysta', year: 2021, fuelType: 'diesel', transmission: 'manual', seats: 7, pricePerDay: 3000, location: 'Chennai', description: 'Spacious 7-seater for group travel.' },
  { name: 'Honda Activa', type: 'bike', brand: 'Honda', model: 'Activa 6G', year: 2023, fuelType: 'petrol', transmission: 'automatic', seats: 2, pricePerDay: 400, location: 'Chennai', description: 'Easy to ride scooter.' },
  { name: 'Royal Enfield Classic 350', type: 'bike', brand: 'Royal Enfield', model: 'Classic 350', year: 2022, fuelType: 'petrol', transmission: 'manual', seats: 2, pricePerDay: 900, location: 'Chennai', description: 'Classic cruiser bike.' },
  { name: 'Tata Nexon EV', type: 'car', brand: 'Tata', model: 'Nexon EV', year: 2024, fuelType: 'electric', transmission: 'automatic', seats: 5, pricePerDay: 2000, location: 'Chennai', description: 'Electric car with zero emissions.' },
];

const run = async () => {
  await connectDB();
  await Vehicle.deleteMany({});
  await Vehicle.insertMany(vehicles);
  console.log(`🌱 Seeded ${vehicles.length} vehicles`);
  await mongoose.disconnect();
  process.exit(0);
};

run();
