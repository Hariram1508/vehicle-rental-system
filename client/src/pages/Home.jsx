import { useEffect, useState } from 'react';
import { api } from '../api.js';
import VehicleCard from '../components/VehicleCard.jsx';

export default function Home() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ type: '', search: '', maxPrice: '' });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    const query = params.toString() ? `?${params.toString()}` : '';

    setLoading(true);
    setError('');
    api
      .getVehicles(query)
      .then((data) => {
        if (active) setVehicles(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters, retryCount]);

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <section className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 px-6 py-10 text-white shadow-xl shadow-indigo-200/60 sm:px-10 sm:py-14">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-24 right-1/4 h-48 w-48 rounded-full bg-violet-300/20 blur-2xl" />
        <div className="relative max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-100">Your journey starts here</p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Find the right ride for every road.</h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
            Explore cars, bikes and more. Choose your ride and book by the day.
          </p>
          <a
            href="#available-rides"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50 focus:outline-none focus:ring-4 focus:ring-white/40"
          >
            Browse available rides <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-slate-900">Find your vehicle</h2>
            <p className="mt-0.5 text-xs text-slate-500">Filter by vehicle type or daily budget.</p>
          </div>
          {(filters.search || filters.type || filters.maxPrice) && (
            <button
              type="button"
              onClick={() => setFilters({ type: '', search: '', maxPrice: '' })}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            >
              Clear filters
            </button>
          )}
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          <input
            name="search"
            value={filters.search}
            onChange={handleChange}
            placeholder="Search by name or brand..."
            aria-label="Search vehicles by name or brand"
            className="input md:col-span-2"
          />
          <select name="type" value={filters.type} onChange={handleChange} aria-label="Filter by vehicle type" className="input">
            <option value="">All vehicle types</option>
            <option value="car">Car</option>
            <option value="suv">SUV</option>
            <option value="van">Van</option>
            <option value="bike">Bike</option>
            <option value="auto">Auto</option>
          </select>
          <label className="relative block">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">₹</span>
            <input
              name="maxPrice"
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={handleChange}
              placeholder="Max price / day"
              aria-label="Maximum price per day"
              className="input pl-8"
            />
          </label>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="shrink-0 rounded-lg bg-white px-3 py-2 font-semibold text-red-700 shadow-sm transition hover:bg-red-100 focus:outline-none focus:ring-4 focus:ring-red-100"
          >
            Try again
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Explore the fleet</p>
          <h2 id="available-rides" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Available rides</h2>
        </div>
        {!loading && !error && (
          <p className="text-sm font-medium text-slate-500">{vehicles.length} {vehicles.length === 1 ? 'vehicle' : 'vehicles'}</p>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-16 text-sm font-medium text-slate-500 shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" aria-hidden="true" />
          Loading vehicles...
        </div>
      ) : error ? null : vehicles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <span className="text-4xl" aria-hidden="true">🔎</span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">No rides found</h2>
          <p className="mt-1 text-sm text-slate-500">Try changing your search or filters to see more options.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <VehicleCard key={v._id} vehicle={v} />
          ))}
        </div>
      )}
    </section>
  );
}
