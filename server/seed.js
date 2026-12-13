import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './src/config/db.js';
import Vehicle from './src/models/Vehicle.js';
import Booking from './src/models/Booking.js';
import User from './src/models/User.js';
import Review from './src/models/Review.js';
import { hashPassword } from './src/utils/auth.js';

dotenv.config();

const vehicles = [
  {
    name: 'Maruti Swift ZXi',
    type: 'car',
    brand: 'Maruti',
    model: 'Swift',
    year: 2023,
    fuelType: 'petrol',
    transmission: 'manual',
    seats: 5,
    pricePerDay: 1200,
    location: 'Chennai',
    registrationNumber: 'TN09CD4521',
    features: ['AC', 'Apple CarPlay', 'Dual Airbags', 'ABS'],
    image: '/vehicles/car-hatchback.svg',
    description: 'Compact, nimble, and fuel-efficient city hatchback ideal for daily commutes and weekend getaways.',
    averageRating: 4.7,
    reviewCount: 1,
  },
  {
    name: 'Hyundai Creta SX',
    type: 'suv',
    brand: 'Hyundai',
    model: 'Creta',
    year: 2024,
    fuelType: 'diesel',
    transmission: 'automatic',
    seats: 5,
    pricePerDay: 2500,
    location: 'Chennai',
    registrationNumber: 'TN01AB7832',
    features: ['Panoramic Sunroof', 'Cruise Control', 'Rear Camera', 'AC'],
    image: '/vehicles/suv.svg',
    description: 'Refined automatic SUV with generous boot space and highway comfort for family road trips.',
    averageRating: 4.9,
    reviewCount: 1,
  },
  {
    name: 'Toyota Innova Crysta',
    type: 'van',
    brand: 'Toyota',
    model: 'Innova Crysta',
    year: 2022,
    fuelType: 'diesel',
    transmission: 'manual',
    seats: 7,
    pricePerDay: 3200,
    location: 'Bengaluru',
    registrationNumber: 'KA03MN9012',
    features: ['7 Captain Seats', 'Dual Zone AC', 'Roof Carrier', 'USB Fast Charge'],
    image: '/vehicles/van.svg',
    description: 'Spacious 7-seater MPV trusted for long-distance outstation travel and group airport transfers.',
    averageRating: 4.8,
    reviewCount: 1,
  },
  {
    name: 'Honda Activa 6G',
    type: 'bike',
    brand: 'Honda',
    model: 'Activa 6G',
    year: 2024,
    fuelType: 'petrol',
    transmission: 'automatic',
    seats: 2,
    pricePerDay: 450,
    location: 'Chennai',
    registrationNumber: 'TN10XY2204',
    features: ['Helmet Included', 'Under-seat Storage', 'Silent Start'],
    image: '/vehicles/scooter.svg',
    description: 'Easy-to-ride gearless scooter built for traffic-free city errands and coastal rides.',
    averageRating: 4.5,
    reviewCount: 1,
  },
  {
    name: 'Royal Enfield Classic 350',
    type: 'bike',
    brand: 'Royal Enfield',
    model: 'Classic 350',
    year: 2023,
    fuelType: 'petrol',
    transmission: 'manual',
    seats: 2,
    pricePerDay: 950,
    location: 'Coimbatore',
    registrationNumber: 'TN38RE3501',
    features: ['Dual Channel ABS', 'Phone Mount', '2 Helmets Included'],
    image: '/vehicles/cruiser.svg',
    description: 'Iconic thumper cruiser tuned for hill-station curves and scenic highway touring.',
    averageRating: 4.9,
    reviewCount: 1,
  },
  {
    name: 'Tata Nexon EV Max',
    type: 'car',
    brand: 'Tata',
    model: 'Nexon EV',
    year: 2025,
    fuelType: 'electric',
    transmission: 'automatic',
    seats: 5,
    pricePerDay: 2100,
    location: 'Bengaluru',
    registrationNumber: 'KA05EV8844',
    features: ['350km Range', 'Fast Charging', 'Connected Car', 'Ventilated Seats'],
    image: '/vehicles/ev-car.svg',
    description: 'Zero-emission electric compact SUV with regenerative braking and instant torque.',
    averageRating: 4.8,
    reviewCount: 1,
  },
  {
    name: 'Mahindra Thar 4x4',
    type: 'suv',
    brand: 'Mahindra',
    model: 'Thar',
    year: 2024,
    fuelType: 'diesel',
    transmission: 'automatic',
    seats: 4,
    pricePerDay: 3500,
    location: 'Coimbatore',
    registrationNumber: 'TN37TH4400',
    features: ['4x4 Drive', 'Convertible Top', 'All-Terrain Tires', 'Touchscreen'],
    image: '/vehicles/suv.svg',
    description: 'Rugged 4x4 adventure SUV ready for mountain trails, beaches, and off-beat escapes.',
  },
  {
    name: 'Bajaj RE Compact Auto',
    type: 'auto',
    brand: 'Bajaj',
    model: 'RE Compact',
    year: 2023,
    fuelType: 'cng',
    transmission: 'manual',
    seats: 4,
    pricePerDay: 650,
    location: 'Hyderabad',
    registrationNumber: 'TS09AU1123',
    features: ['Eco CNG', 'Weather Canopy', 'First Aid Kit'],
    image: '/vehicles/auto.svg',
    description: 'Economical CNG auto-rickshaw ideal for short local delivery runs and neighborhood travel.',
  },
];

const addDays = (days) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
};

const run = async () => {
  await connectDB();

  await Promise.all([
    Vehicle.deleteMany({}),
    Booking.deleteMany({}),
    User.deleteMany({}),
    Review.deleteMany({}),
  ]);

  await Promise.all([
    Vehicle.syncIndexes(),
    Booking.syncIndexes(),
    User.syncIndexes(),
    Review.syncIndexes(),
  ]);

  const [adminUser, customerUser] = await User.insertMany([
    {
      name: 'Fleet Admin',
      email: 'admin@rentwheels.in',
      phone: '9876500001',
      passwordHash: hashPassword('Admin@123'),
      role: 'admin',
    },
    {
      name: 'Arjun Kumar',
      email: 'customer@rentwheels.in',
      phone: '9876543210',
      passwordHash: hashPassword('Customer@123'),
      role: 'customer',
      driverLicense: 'TN09-2021-0048219',
    },
  ]);

  const createdVehicles = await Vehicle.insertMany(vehicles);

  const sampleBookings = [
    {
      bookingCode: 'RW-26-1001',
      vehicle: createdVehicles[1]._id,
      user: customerUser._id,
      customerName: customerUser.name,
      phone: customerUser.phone,
      email: customerUser.email,
      pickupLocation: createdVehicles[1].location,
      startDate: addDays(3),
      endDate: addDays(6),
      totalDays: 3,
      pricePerDaySnapshot: createdVehicles[1].pricePerDay,
      totalPrice: 3 * createdVehicles[1].pricePerDay,
      paymentMethod: 'online',
      paymentStatus: 'paid',
      status: 'confirmed',
      notes: 'Morning pickup at 9:00 AM',
    },
    {
      bookingCode: 'RW-26-1002',
      vehicle: createdVehicles[0]._id,
      user: customerUser._id,
      customerName: customerUser.name,
      phone: customerUser.phone,
      email: customerUser.email,
      pickupLocation: createdVehicles[0].location,
      startDate: addDays(-10),
      endDate: addDays(-8),
      totalDays: 2,
      pricePerDaySnapshot: createdVehicles[0].pricePerDay,
      totalPrice: 2 * createdVehicles[0].pricePerDay,
      paymentMethod: 'online',
      paymentStatus: 'paid',
      status: 'completed',
    },
    {
      bookingCode: 'RW-26-1003',
      vehicle: createdVehicles[4]._id,
      customerName: 'Priya Nair',
      phone: '9123456789',
      email: 'priya@example.com',
      pickupLocation: createdVehicles[4].location,
      startDate: addDays(5),
      endDate: addDays(7),
      totalDays: 2,
      pricePerDaySnapshot: createdVehicles[4].pricePerDay,
      totalPrice: 2 * createdVehicles[4].pricePerDay,
      paymentMethod: 'pickup',
      paymentStatus: 'pending',
      status: 'pending',
    },
  ];

  await Booking.insertMany(sampleBookings);

  const sampleReviews = [
    { vehicle: createdVehicles[0]._id, user: customerUser._id, authorName: customerUser.name, rating: 5, comment: 'Super clean car and very smooth pickup!' },
    { vehicle: createdVehicles[1]._id, user: customerUser._id, authorName: customerUser.name, rating: 5, comment: 'Creta automatic made our highway drive effortless.' },
    { vehicle: createdVehicles[2]._id, user: customerUser._id, authorName: customerUser.name, rating: 5, comment: 'Spacious 7-seater, great for family trips.' },
    { vehicle: createdVehicles[3]._id, user: customerUser._id, authorName: customerUser.name, rating: 4, comment: 'Easy to zip through Chennai traffic.' },
    { vehicle: createdVehicles[4]._id, user: customerUser._id, authorName: customerUser.name, rating: 5, comment: 'Well maintained Classic 350, loved the ride.' },
    { vehicle: createdVehicles[5]._id, user: customerUser._id, authorName: customerUser.name, rating: 5, comment: 'Silent EV drive and great battery range.' },
  ];

  await Review.insertMany(sampleReviews);

  console.log(`🌱 Seeded ${createdVehicles.length} vehicles, 2 users, ${sampleBookings.length} bookings, and ${sampleReviews.length} reviews`);
  console.log(`   Admin login:    admin@rentwheels.in / Admin@123`);
  console.log(`   Customer login: customer@rentwheels.in / Customer@123`);

  await mongoose.disconnect();
  process.exit(0);
};

run();
