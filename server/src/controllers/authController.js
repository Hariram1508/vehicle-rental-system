import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { hashPassword, verifyPassword, signToken } from '../utils/auth.js';

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  driverLicense: user.driverLicense || '',
  createdAt: user.createdAt,
});

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, driverLicense } = req.body;

  if (!name?.trim() || !email?.trim() || !phone?.trim() || !password) {
    res.status(400);
    throw new Error('Name, email, phone and password are required');
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    passwordHash: hashPassword(password),
    role: 'customer',
    driverLicense: driverLicense?.trim() || '',
  });

  const token = signToken({ id: user._id.toString(), role: user.role });
  res.status(201).json({ user: sanitizeUser(user), token });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  const token = signToken({ id: user._id.toString(), role: user.role });
  res.json({ user: sanitizeUser(user), token });
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// PUT /api/auth/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, driverLicense } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (name !== undefined && name.trim()) user.name = name.trim();
  if (phone !== undefined && phone.trim()) user.phone = phone.trim();
  if (driverLicense !== undefined) user.driverLicense = driverLicense.trim();

  await user.save();
  res.json({ user: sanitizeUser(user) });
});
