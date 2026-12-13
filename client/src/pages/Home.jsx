import { useEffect, useState } from 'react';
import { api } from '../api.js';
import VehicleCard from '../components/VehicleCard.jsx';

const VEHICLE_TYPES = [
  { value: '', label: 'All Rides' },
  { value: 'car', label: 'Cars' },
  { value: 'suv', label: 'SUVs' },
  { value: 'van', label: 'Vans & MPVs' },
  { value: 'bike', label: 'Bikes & Scooters' },
  { value: 'auto', label: 'Autos' },
];

const INITIAL_FILTERS = {
  type: '',
  search: '',
  location: '',
  fuelType: '',
  transmission: '',
  maxPrice: '',
  sort: 'price_asc',
};

export default function Home() {
  const [vehicles, setVehicles] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    api
      .getVehicleLocations()
      .then((data) => setLocations(Array.isArray(data) ? data : []))
      .catch(() => setLocations([]));
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(
      Object.entries(filters).filter(([, value]) => value !== '')
    );
    const query = params.toString() ? `?${params.toString()}` : '';

    setLoading(true);
    setError('');
    api
      .getVehicles(query)
      .then((data) => {
        if (active) setVehicles(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) {
          setVehicles([]);
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters, retryCount]);

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const hasActiveFilters = Boolean(
    filters.type ||
      filters.search ||
      filters.location ||
      filters.fuelType ||
      filters.transmission ||
      filters.maxPrice ||
      filters.sort !== 'price_asc'
  );

  return (
    <section className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 px-6 py-10 text-white shadow-xl shadow-indigo-200/60 sm:px-10 sm:py-14">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-24 right-1/4 h-48 w-48 rounded-full bg-violet-300/20 blur-2xl" />
        <div className="relative grid gap-8 lg:grid-cols-3 lg:items-center">
          <div className="lg:col-span-2">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-100">
              Self-drive &amp; city rentals
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Find the right ride for every road.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
              Compare verified cars, SUVs, vans, and two-wheelers across cities. Transparent daily pricing with instant booking confirmation.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#available-rides"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50 focus:outline-none focus:ring-4 focus:ring-white/40"
              >
                Browse available rides <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md lg:grid-cols-1">
            <div>
              <p className="text-xs font-medium text-indigo-100">Instant confirmation</p>
              <p className="mt-0.5 text-sm font-bold text-white">Real-time date conflict checks</p>
            </div>
            <div>
              <p className="text-xs font-medium text-indigo-100">Flexible payments</p>
              <p className="mt-0.5 text-sm font-bold text-white">Pay online or at pickup</p>
            </div>
            <div>
              <p className="text-xs font-medium text-indigo-100">Zero surprises</p>
              <p className="mt-0.5 text-sm font-bold text-white">Clear daily rates &amp; receipts</p>
            </div>
          </div>
        </div>
      </div>

      {/* Category quick chips */}
      <div className="flex flex-wrap items-center gap-2">
        {VEHICLE_TYPES.map((item) => {
          const active = filters.type === item.value;
          return (
            <button
              key={item.value || 'all'}
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, type: item.value }))}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-slate-900">Filter &amp; sort fleet</h2>
            <p className="mt-0.5 text-xs text-slate-500">Narrow down by city, fuel, transmission, or daily budget.</p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => setFilters(INITIAL_FILTERS)}
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Reset all
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <input
            name="search"
            value={filters.search}
            onChange={handleChange}
            placeholder="Search car, brand, city..."
            aria-label="Search vehicles"
            className="input lg:col-span-2"
          />

          <select
            name="location"
            value={filters.location}
            onChange={handleChange}
            aria-label="Filter by city"
            className="input"
          >
            <option value="">All cities</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            name="fuelType"
            value={filters.fuelType}
            onChange={handleChange}
            aria-label="Filter by fuel type"
            className="input"
          >
            <option value="">All fuel types</option>
            <option value="petrol">Petrol</option>
            <option value="diesel">Diesel</option>
            <option value="electric">Electric</option>
            <option value="cng">CNG</option>
          </select>

          <select
            name="transmission"
            value={filters.transmission}
            onChange={handleChange}
            aria-label="Filter by transmission"
            className="input"
          >
            <option value="">Any gearbox</option>
            <option value="manual">Manual</option>
            <option value="automatic">Automatic</option>
          </select>

          <label className="relative block">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              ₹
            </span>
            <input
              name="maxPrice"
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={handleChange}
              placeholder="Max / day"
              aria-label="Maximum price per day"
              className="input pl-7"
            />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <p className="text-xs font-medium text-slate-500">
            {!loading && !error && (
              <>
                Showing <span className="font-bold text-slate-800">{vehicles.length}</span>{' '}
                {vehicles.length === 1 ? 'vehicle' : 'vehicles'}
              </>
            )}
          </p>
          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs font-semibold text-slate-500">
              Sort by
            </label>
            <select
              id="sort-select"
              name="sort"
              value={filters.sort}
              onChange={handleChange}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest Additions</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="shrink-0 rounded-lg bg-white px-3 py-2 font-semibold text-red-700 shadow-sm transition hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      )}

      <div id="available-rides" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Explore the fleet
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
              Available rides
            </h2>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="h-44 rounded-xl bg-slate-200" />
                <div className="mt-4 h-5 w-2/3 rounded bg-slate-200" />
                <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
                <div className="mt-8 h-10 rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        ) : error ? null : vehicles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <span className="text-4xl" aria-hidden="true">
              🔎
            </span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">No rides match your filters</h3>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing a filter or searching another city.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => setFilters(INITIAL_FILTERS)}
                className="btn-secondary mt-5"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((v) => (
              <VehicleCard key={v._id} vehicle={v} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
