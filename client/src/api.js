const rawBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const BASE = rawBase ? (rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`) : '/api';
const TOKEN_KEY = 'rentwheels_token';

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setStoredToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
      throw new Error(
        'Backend API URL is not configured. Set VITE_API_URL in Vercel Environment Variables and redeploy.'
      );
    }
    throw new Error(`Server returned an unexpected response (${res.status}). Check your backend API connection.`);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

export const api = {
  // Auth
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),
  updateProfile: (body) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),

  // Vehicles
  getVehicles: (query = '') => request(`/vehicles${query}`),
  getVehicleLocations: () => request('/vehicles/meta/locations'),
  getVehicle: (id) => request(`/vehicles/${id}`),
  getAllVehiclesAdmin: () => request('/vehicles/admin/all'),
  createVehicle: (body) => request('/vehicles', { method: 'POST', body: JSON.stringify(body) }),
  updateVehicle: (id, body) => request(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  toggleVehicleAvailability: (id, isAvailable) =>
    request(`/vehicles/${id}/availability`, {
      method: 'PATCH',
      body: JSON.stringify({ isAvailable }),
    }),
  deleteVehicle: (id) => request(`/vehicles/${id}`, { method: 'DELETE' }),
  addVehicleReview: (id, body) =>
    request(`/vehicles/${id}/reviews`, { method: 'POST', body: JSON.stringify(body) }),

  // Bookings
  createBooking: (body) => request('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  getMyBookings: () => request('/bookings/my'),
  getBookings: (phone, code = '') => {
    const params = new URLSearchParams();
    if (phone) params.set('phone', phone);
    if (code) params.set('code', code);
    return request(`/bookings?${params.toString()}`);
  },
  getAllBookingsAdmin: (params = {}) => {
    const clean = Object.fromEntries(
      Object.entries({ all: 'true', ...params }).filter(([, v]) => v !== undefined && v !== '')
    );
    const search = new URLSearchParams(clean);
    return request(`/bookings?${search.toString()}`);
  },
  cancelBooking: (id, phone = '') =>
    request(`/bookings/${id}/cancel`, {
      method: 'PATCH',
      body: JSON.stringify(phone ? { phone } : {}),
    }),
  updateBookingStatus: (id, body) =>
    request(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }),

  // Admin
  getAdminStats: () => request('/admin/stats'),
};
