import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatINR, getFallbackVehicleImage, getVehicleImage } from '../utils/vehicles.js';

export default function VehicleCard({ vehicle }) {
  const [imageFailed, setImageFailed] = useState(false);
  const src = imageFailed ? getFallbackVehicleImage(vehicle) : getVehicleImage(vehicle);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative flex h-48 items-center justify-center overflow-hidden bg-slate-100">
        <img
          src={src}
          alt={vehicle.name}
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full border border-white/70 bg-white/95 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-700 shadow-sm backdrop-blur">
          {vehicle.type}
        </span>
        {vehicle.averageRating > 0 && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
            <span className="text-amber-400" aria-hidden="true">★</span>
            {vehicle.averageRating.toFixed(1)}
            {vehicle.reviewCount > 0 && (
              <span className="text-slate-300">({vehicle.reviewCount})</span>
            )}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold leading-snug text-slate-900 group-hover:text-indigo-700 transition">
              {vehicle.name}
            </h3>
            {(vehicle.brand || vehicle.year) && (
              <p className="mt-0.5 text-xs font-medium text-slate-400">
                {[vehicle.brand, vehicle.model, vehicle.year].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
        </div>

        <p className="mt-2.5 text-sm capitalize text-slate-500">
          {vehicle.fuelType} <span className="px-1 text-slate-300">·</span> {vehicle.transmission}{' '}
          <span className="px-1 text-slate-300">·</span> {vehicle.seats} seats
        </p>

        {vehicle.features?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {vehicle.features.slice(0, 3).map((feature) => (
              <span
                key={feature}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600"
              >
                {feature}
              </span>
            ))}
          </div>
        )}

        <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-slate-500">
          <span aria-hidden="true">📍</span>
          {vehicle.location}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-xl font-extrabold tracking-tight text-slate-900">
            {formatINR(vehicle.pricePerDay)}
            <span className="ml-1 text-xs font-medium tracking-normal text-slate-500">/ day</span>
          </p>
          <Link to={`/vehicles/${vehicle._id}`} className="btn-primary px-4 py-2.5 text-sm">
            View &amp; book
          </Link>
        </div>
      </div>
    </article>
  );
}
