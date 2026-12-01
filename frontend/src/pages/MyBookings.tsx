import { CalendarDays, Clock3, LoaderCircle, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { bookingsApi, getErrorMessage } from '../api';
import type { Booking } from '../types';

export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    try { setBookings(await bookingsApi.list()); }
    catch (failure) { setError(getErrorMessage(failure)); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);

  async function cancel(booking: Booking) {
    if (!window.confirm(`Cancel your ${booking.serviceName} booking?`)) return;
    setError('');
    try {
      const updated = await bookingsApi.update(booking.id, {
        serviceId: booking.serviceId,
        bookingDate: booking.bookingDate,
        startTime: booking.startTime,
        status: 'Cancelled',
        notes: booking.notes ?? '',
      });
      setBookings((current) => current.map((item) => item.id === updated.id ? updated : item));
    }
    catch (failure) { setError(getErrorMessage(failure)); }
  }

  return <div className="space-y-7">
    <header><p className="eyebrow">YOUR SCHEDULE</p><h1 className="page-title">My bookings</h1><p className="mt-2 text-slate-500">Keep track of your appointments and plans.</p></header>
    {error && <p className="alert-error">{error}</p>}
    {loading ? <div className="panel flex items-center gap-3 text-slate-500"><LoaderCircle className="animate-spin" size={18} />Loading bookings…</div> :
      bookings.length === 0 ? <div className="panel py-12 text-center"><CalendarDays className="mx-auto text-brand" size={30} /><h2 className="mt-4 font-bold text-ink">No bookings yet</h2><p className="mt-1 text-sm text-slate-500">Your upcoming appointments will show here.</p></div> :
        <div className="space-y-3">{bookings.map((booking) => <article key={booking.id} className="panel flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div><div className="flex flex-wrap items-center gap-3"><h2 className="font-bold text-ink">{booking.serviceName}</h2><span className={`status-pill status-${booking.status.toLowerCase()}`}>{booking.status}</span></div>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500"><span className="flex items-center gap-1.5"><CalendarDays size={15} />{booking.bookingDate}</span><span className="flex items-center gap-1.5"><Clock3 size={15} />{booking.startTime.slice(0, 5)}</span><span>${booking.price.toFixed(2)}</span></p>
            {booking.notes && <p className="mt-2 text-sm text-slate-500">{booking.notes}</p>}
          </div>
          {booking.status !== 'Cancelled' && <button className="btn-quiet self-start text-rose-600 hover:bg-rose-50 sm:self-auto" onClick={() => void cancel(booking)}><Trash2 size={16} />Cancel</button>}
        </article>)}</div>}
  </div>;
}
