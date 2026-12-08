import { Link, NavLink } from 'react-router-dom';

const linkClass = ({ isActive }) =>
  `whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-indigo-100 ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Navbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:flex-nowrap sm:py-4">
        <Link to="/" className="flex shrink-0 items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-lg text-white shadow-sm" aria-hidden="true">R</span>
          RentWheels
        </Link>
        <div className="flex w-full items-center gap-1 overflow-x-auto pb-0.5 sm:w-auto sm:gap-2">
          <NavLink to="/" end className={linkClass}>Vehicles</NavLink>
          <NavLink to="/my-bookings" className={linkClass}>My Bookings</NavLink>
          <NavLink to="/admin/add-vehicle" className={linkClass}>Admin</NavLink>
        </div>
      </nav>
    </header>
  );
}
