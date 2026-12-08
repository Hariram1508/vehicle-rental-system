import { useState } from 'react';
import { api } from '../api.js';

const initial = {
  name: '', type: 'car', brand: '', model: '', year: '', fuelType: 'petrol',
  transmission: 'manual', seats: 5, pricePerDay: '', location: 'Chennai', image: '', description: '',
};

export default function AddVehicle() {
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setSubmitting(true);
    try {
      const body = {
        ...form,
        year: Number(form.year) || undefined,
        seats: Number(form.seats),
        pricePerDay: Number(form.pricePerDay),
      };
      await api.createVehicle(body);
      setMessage({ type: 'success', text: 'Vehicle added successfully!' });
      setForm(initial);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white px-5 py-6 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Fleet management</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">Add a vehicle</h1>
        <p className="mt-1 text-sm text-slate-500">Add the details customers need to book this ride.</p>
      </div>

      {message.text && (
        <p role={message.type === 'error' ? 'alert' : 'status'} className={`mx-5 mt-5 rounded-xl border p-3 text-sm sm:mx-8 ${message.type === 'success' ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {message.text}
        </p>
      )}

      <form onSubmit={handleSubmit} className="grid gap-4 p-5 sm:grid-cols-2 sm:p-8">
        <label className="block space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
          Vehicle name <span className="text-red-500">*</span>
          <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Honda City" className="input" required />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          Vehicle type
          <select name="type" value={form.type} onChange={handleChange} className="input">
            <option value="car">Car</option>
            <option value="suv">SUV</option>
            <option value="van">Van</option>
            <option value="bike">Bike</option>
            <option value="auto">Auto</option>
          </select>
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          Brand
          <input name="brand" value={form.brand} onChange={handleChange} placeholder="e.g. Honda" className="input" />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          Model
          <input name="model" value={form.model} onChange={handleChange} placeholder="e.g. City" className="input" />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          Year
          <input name="year" type="number" min="1990" max="2100" value={form.year} onChange={handleChange} placeholder="e.g. 2024" className="input" />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          Seats
          <input name="seats" type="number" min="1" value={form.seats} onChange={handleChange} className="input" />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          Fuel type
          <select name="fuelType" value={form.fuelType} onChange={handleChange} className="input">
            <option value="petrol">Petrol</option>
            <option value="diesel">Diesel</option>
            <option value="electric">Electric</option>
            <option value="cng">CNG</option>
          </select>
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          Transmission
          <select name="transmission" value={form.transmission} onChange={handleChange} className="input">
            <option value="manual">Manual</option>
            <option value="automatic">Automatic</option>
          </select>
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          Price per day (₹) <span className="text-red-500">*</span>
          <input name="pricePerDay" type="number" min="0" value={form.pricePerDay} onChange={handleChange} placeholder="e.g. 2500" className="input" required />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700">
          Pickup location
          <input name="location" value={form.location} onChange={handleChange} placeholder="e.g. Chennai" className="input" />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
          Vehicle image URL <span className="font-normal text-slate-400">(optional)</span>
          <input name="image" type="url" value={form.image} onChange={handleChange} placeholder="https://example.com/vehicle.jpg" className="input" />
        </label>
        <label className="block space-y-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
          Description <span className="font-normal text-slate-400">(optional)</span>
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Add a few details about this vehicle..." rows={4} className="input resize-y" />
        </label>
        <button type="submit" disabled={submitting} className="btn-primary sm:col-span-2">
          {submitting ? 'Adding vehicle...' : 'Add vehicle'}
        </button>
      </form>
    </section>
  );
}
