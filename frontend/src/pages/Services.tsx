import { ArrowRight, Clock3, LoaderCircle, Scissors } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { bookingsApi, getErrorMessage, servicesApi } from '../api';
import { localDateString } from '../date';
import type { Service } from '../types';

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [selected, setSelected] = useState<Service | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    servicesApi.list()
      .then(setServices)
      .catch((failure: unknown) => setError(getErrorMessage(failure)))
      .finally(() => setLoading(false));
  }, []);

  async function book(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    setBusy(true); setError(''); setSuccess('');
    try {
      await bookingsApi.create({
        serviceId: selected.id,
        bookingDate: date,
        startTime: time.length === 5 ? `${time}:00` : time,
        notes,
      });
      setSuccess(`${selected.name} booked for ${date} at ${time}.`);
      setSelected(null); setDate(''); setTime(''); setNotes('');
    } catch (failure) { setError(getErrorMessage(failure)); }
    finally { setBusy(false); }
  }

  return <div className="space-y-7">
    <header><p className="eyebrow">MADE FOR HAMILTON</p><h1 className="page-title">Explore services</h1><p className="mt-2 text-slate-500">Find a trusted service and reserve a time that works for you.</p></header>
    {error && <p className="alert-error">{error}</p>}{success && <p className="alert-success">{success}</p>}
    {loading ? <div className="panel text-center text-slate-500">Loading available services…</div> : services.length === 0 ? <div className="panel text-center text-slate-500">No services are available right now.</div> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service) => <article key={service.id} className="panel flex flex-col transition hover:-translate-y-1 hover:shadow-card">
        <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-brand"><Scissors size={22} /></span>
        <h2 className="text-lg font-bold text-ink">{service.name}</h2>
        <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">{service.description}</p>
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <div><p className="text-lg font-bold text-ink">${service.price.toFixed(2)}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Clock3 size={13} />{service.durationMinutes} min</p></div>
          <button className="btn-secondary" onClick={() => setSelected(service)}>Book <ArrowRight size={15} /></button>
        </div>
      </article>)}
    </div>}
    {selected && <div className="fixed inset-0 z-30 grid place-items-center bg-ink/40 p-4" onClick={() => setSelected(null)}>
      <form className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8" onSubmit={book} onClick={(event) => event.stopPropagation()}>
        <p className="eyebrow">NEW APPOINTMENT</p><h2 className="mt-1 text-2xl font-bold text-ink">{selected.name}</h2>
        <p className="mt-1 text-sm text-slate-500">${selected.price.toFixed(2)} · {selected.durationMinutes} minutes</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="field-label">Date<input required type="date" min={localDateString()} className="field-input" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="field-label">Start time<input required type="time" className="field-input" value={time} onChange={(e) => setTime(e.target.value)} /></label>
        </div>
        <label className="field-label mt-4">Notes <span className="font-normal text-slate-400">(optional)</span><textarea maxLength={1000} rows={3} className="field-input resize-none" value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        {error && <p className="alert-error mt-4">{error}</p>}
        <div className="mt-6 flex justify-end gap-3"><button type="button" className="btn-quiet" onClick={() => setSelected(null)}>Cancel</button><button disabled={busy} className="btn-primary">{busy ? <LoaderCircle size={17} className="animate-spin" /> : 'Confirm booking'}</button></div>
      </form>
    </div>}
  </div>;
}
