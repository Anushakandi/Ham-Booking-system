import { CalendarDays, Check, LoaderCircle, Plus, Scissors, Trash2, Users } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { bookingsApi, getErrorMessage, servicesApi, usersApi } from '../api';
import type { Booking, Service, ServicePayload, User } from '../types';

const emptyService: ServicePayload = { name: '', description: '', price: 0, durationMinutes: 30 };

export default function AdminDashboard() {
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<ServicePayload>(emptyService);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const [nextServices, nextBookings, nextUsers] = await Promise.all([servicesApi.list(), bookingsApi.list(), usersApi.list()]);
      setServices(nextServices); setBookings(nextBookings); setUsers(nextUsers);
    } catch (failure) { setError(getErrorMessage(failure)); }
  }
  useEffect(() => { void load(); }, []);

  async function addService(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try { await servicesApi.create(form); setForm(emptyService); await load(); }
    catch (failure) { setError(getErrorMessage(failure)); }
    finally { setBusy(false); }
  }

  async function removeService(service: Service) {
    setError('');
    try { await servicesApi.remove(service.id); await load(); }
    catch (failure) { setError(getErrorMessage(failure)); }
  }

  async function confirmBooking(booking: Booking) {
    setError('');
    try {
      await bookingsApi.update(booking.id, {
        serviceId: booking.serviceId,
        bookingDate: booking.bookingDate,
        startTime: booking.startTime,
        status: 'Confirmed',
        notes: booking.notes ?? '',
      });
      await load();
    } catch (failure) { setError(getErrorMessage(failure)); }
  }

  return <div className="space-y-8">
    <header><p className="eyebrow">SYSTEM OVERVIEW</p><h1 className="page-title">Admin dashboard</h1><p className="mt-2 text-slate-500">Manage your service catalogue and customer appointments.</p></header>
    {error && <p className="alert-error">{error}</p>}
    <div className="grid gap-4 sm:grid-cols-3">
      <Summary icon={Scissors} label="Active services" value={services.length} />
      <Summary icon={CalendarDays} label="Total bookings" value={bookings.length} />
      <Summary icon={Users} label="Registered customers" value={users.filter((user) => user.role === 'Customer').length} />
    </div>
    <section className="grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
      <div className="panel">
        <p className="eyebrow">CATALOGUE</p><h2 className="section-title">Add a service</h2>
        <form className="mt-5 space-y-4" onSubmit={addService}>
          <label className="field-label">Service name<input required minLength={2} maxLength={120} className="field-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="field-label">Description<textarea required minLength={3} maxLength={2000} rows={3} className="field-input resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="field-label">Price ($)<input required type="number" min="0" step="0.01" className="field-input" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></label>
            <label className="field-label">Minutes<input required type="number" min="1" max="1440" className="field-input" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} /></label>
          </div>
          <button disabled={busy} className="btn-primary w-full">{busy ? <LoaderCircle size={17} className="animate-spin" /> : <><Plus size={17} /> Add service</>}</button>
        </form>
      </div>
      <div className="panel">
        <p className="eyebrow">SERVICE MENU</p><h2 className="section-title">Current services</h2>
        {services.length === 0 ? <p className="mt-5 text-sm text-slate-500">No services created yet.</p> : <div className="mt-4 divide-y divide-slate-100">
          {services.map((service) => <div key={service.id} className="flex items-center justify-between gap-3 py-3">
            <div><p className="font-semibold text-ink">{service.name}</p><p className="text-xs text-slate-500">${service.price.toFixed(2)} · {service.durationMinutes} min</p></div>
            <button aria-label={`Delete ${service.name}`} className="icon-button text-rose-500" onClick={() => void removeService(service)}><Trash2 size={16} /></button>
          </div>)}
        </div>}
      </div>
    </section>
    <section className="panel">
      <div className="mb-4"><p className="eyebrow">APPOINTMENTS</p><h2 className="section-title">Recent bookings</h2></div>
      {bookings.length === 0 ? <p className="text-sm text-slate-500">No bookings have been made yet.</p> : <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-slate-400"><tr><th className="py-3 pr-4">Customer</th><th className="py-3 pr-4">Service</th><th className="py-3 pr-4">Date / time</th><th className="py-3 pr-4">Status</th><th className="py-3">Action</th></tr></thead>
          <tbody className="divide-y divide-slate-100">{bookings.map((booking) => <tr key={booking.id}>
            <td className="py-3 pr-4 font-medium text-ink">{booking.customerName}</td><td className="py-3 pr-4 text-slate-600">{booking.serviceName}</td><td className="py-3 pr-4 text-slate-600">{booking.bookingDate} · {booking.startTime.slice(0, 5)}</td><td className="py-3 pr-4"><span className={`status-pill status-${booking.status.toLowerCase()}`}>{booking.status}</span></td>
            <td className="py-3">{booking.status === 'Pending' && <button className="btn-quiet text-brand" onClick={() => void confirmBooking(booking)}><Check size={15} />Confirm</button>}</td>
          </tr>)}</tbody>
        </table>
      </div>}
    </section>
  </div>;
}

function Summary({ icon: Icon, label, value }: { icon: typeof Scissors; label: string; value: number }) {
  return <div className="panel flex items-center gap-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-brand"><Icon size={20} /></span><div><p className="text-2xl font-bold text-ink">{value}</p><p className="text-xs font-medium text-slate-500">{label}</p></div></div>;
}
