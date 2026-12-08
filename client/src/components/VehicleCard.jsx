import { useState } from 'react';
import { Link } from 'react-router-dom';

const ICONS = { car: '🚗', bike: '🏍️', suv: '🚙', van: '🚐', auto: '🛺' };

export default function VehicleCard({ vehicle }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-100 via-violet-50 to-sky-100">
        {vehicle.image && !imageFailed ? (
          <img
            src={vehicle.image}
            alt={vehicle.name}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="text-7xl transition duration-300 group-hover:scale-110">{ICONS[vehicle.type] || '🚗'}</span>
        )}
        <span className="absolute bottom-3 left-3 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-xs font-semibold capitalize text-slate-700 shadow-sm backdrop-blur">
          {vehicle.type}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold leading-snug text-slate-900">{vehicle.name}</h3>
        </div>
        <p className="mt-2 text-sm capitalize text-slate-500">
          {vehicle.fuelType} <span className="px-1 text-slate-300">·</span> {vehicle.transmission} <span className="px-1 text-slate-300">·</span> {vehicle.seats} seats
        </p>
        <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
          <span aria-hidden="true">📍</span>{vehicle.location}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-5">
          <p className="text-xl font-extrabold tracking-tight text-slate-900">
            ₹{vehicle.pricePerDay}
            <span className="ml-1 text-xs font-medium tracking-normal text-slate-500">/ day</span>
          </p>
          <Link to={`/vehicles/${vehicle._id}`} className="btn-primary px-4 py-2.5 text-sm">
            View & book
          </Link>
        </div>
      </div>
    </article>
  );
}
