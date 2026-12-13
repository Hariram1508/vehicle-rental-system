import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    driverLicense: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md">
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white px-6 py-6 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Join RentWheels</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Create your account</h1>
          <p className="mt-1 text-sm text-slate-500">Book faster with saved details and instant trip tracking.</p>
        </div>

        <div className="p-6 sm:p-8">
          {error && (
            <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Full name <span className="text-red-500">*</span>
              <input
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Arjun Kumar"
                className="input"
                required
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Email address <span className="text-red-500">*</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="input"
                required
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Phone number <span className="text-red-500">*</span>
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="9876543210"
                className="input"
                required
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Driver&apos;s license <span className="font-normal text-slate-400">(optional)</span>
              <input
                name="driverLicense"
                value={form.driverLicense}
                onChange={handleChange}
                placeholder="e.g. TN09-2021-0048219"
                className="input"
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium text-slate-700">
              Password <span className="text-red-500">*</span>
              <input
                name="password"
                type="password"
                minLength={6}
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                className="input"
                required
              />
            </label>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
