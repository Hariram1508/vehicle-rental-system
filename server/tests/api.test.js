import { describe, it, before, after, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/index.js';
import User from '../src/models/User.js';
import Vehicle from '../src/models/Vehicle.js';
import Booking from '../src/models/Booking.js';
import { hashPassword, verifyPassword, signToken, verifyToken } from '../src/utils/auth.js';

let server;
let baseUrl;

before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

afterEach(() => {
  mock.restoreAll();
});

describe('Auth utilities', () => {
  it('hashes and verifies passwords accurately', () => {
    const hash = hashPassword('Secret@123');
    assert.ok(hash.includes(':'));
    assert.equal(verifyPassword('Secret@123', hash), true);
    assert.equal(verifyPassword('WrongPass', hash), false);
  });

  it('signs and verifies JWT tokens and rejects tampered tokens', () => {
    const token = signToken({ id: 'user-1', role: 'admin' }, 60);
    const decoded = verifyToken(token);
    assert.equal(decoded.id, 'user-1');
    assert.equal(decoded.role, 'admin');

    const tampered = `${token.slice(0, -4)}aaaa`;
    assert.throws(() => verifyToken(tampered));
  });
});

describe('API routes & authorization', () => {
  it('GET /api/health returns ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
  });

  it('POST /api/vehicles rejects unauthenticated requests with 401', async () => {
    const res = await fetch(`${baseUrl}/api/vehicles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test Car', type: 'car', pricePerDay: 1000 }),
    });
    assert.equal(res.status, 401);
  });

  it('POST /api/vehicles rejects non-admin users with 403', async () => {
    const customerToken = signToken({ id: 'cust-1', role: 'customer' });
    mock.method(User, 'findById', async () => ({
      _id: 'cust-1',
      name: 'Customer',
      role: 'customer',
    }));

    const res = await fetch(`${baseUrl}/api/vehicles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({ name: 'Test Car', type: 'car', pricePerDay: 1000 }),
    });
    assert.equal(res.status, 403);
  });

  it('POST /api/vehicles allows admin users to create a vehicle', async () => {
    const adminToken = signToken({ id: 'admin-1', role: 'admin' });
    mock.method(User, 'findById', async () => ({
      _id: 'admin-1',
      name: 'Admin',
      role: 'admin',
    }));
    mock.method(Vehicle, 'create', async (payload) => ({
      _id: 'veh-123',
      ...payload,
    }));

    const res = await fetch(`${baseUrl}/api/vehicles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ name: 'Honda City', type: 'car', pricePerDay: 2200 }),
    });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body._id, 'veh-123');
    assert.equal(body.name, 'Honda City');
  });

  it('GET /api/bookings requires phone or code unless admin', async () => {
    const res = await fetch(`${baseUrl}/api/bookings`);
    assert.equal(res.status, 400);
  });

  it('POST /api/bookings rejects overlapping dates with 409', async () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const afterTomorrow = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

    mock.method(Vehicle, 'findById', async () => ({
      _id: 'veh-1',
      name: 'Swift',
      pricePerDay: 1200,
      location: 'Chennai',
      isAvailable: true,
    }));
    mock.method(Booking, 'findOne', async () => ({ _id: 'existing-booking' }));

    const res = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        vehicle: 'veh-1',
        customerName: 'Test User',
        phone: '9876543210',
        startDate: tomorrow,
        endDate: afterTomorrow,
      }),
    });
    assert.equal(res.status, 409);
  });

  it('POST /api/bookings creates booking and calculates totalPrice', async () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const threeDaysLater = new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10);

    mock.method(Vehicle, 'findById', async () => ({
      _id: 'veh-1',
      name: 'Swift',
      pricePerDay: 1200,
      location: 'Chennai',
      isAvailable: true,
    }));
    mock.method(Booking, 'findOne', async () => null);
    mock.method(Booking, 'create', async (doc) => ({
      ...doc,
      _id: 'book-1',
      populate: async function () {
        return this;
      },
    }));

    const res = await fetch(`${baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        vehicle: 'veh-1',
        customerName: 'Arjun',
        phone: '9876543210',
        startDate: tomorrow,
        endDate: threeDaysLater,
        paymentMethod: 'online',
      }),
    });

    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.totalDays, 3);
    assert.equal(body.totalPrice, 3600);
    assert.equal(body.paymentStatus, 'paid');
    assert.match(body.bookingCode, /^RW-\d{2}-[A-F0-9]{6}$/);
  });
});
