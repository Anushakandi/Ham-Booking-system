import { ArrowRight, CalendarCheck, Clock3, MapPin, Scissors, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi, getErrorMessage, servicesApi } from '../api';
import { useAuth } from '../auth';
import { localDateString } from '../date';
import type { Booking, Service } from '../types';

export default function Dashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([bookingsApi.list(), servicesApi.list()])
      .then(([nextBookings, nextServices]) => { setBookings(nextBookings); setServices(nextServices); })
      .catch((failure: unknown) => setError(getErrorMessage(failure)));
  }, []);

  const upcoming = bookings.filter((booking) => booking.status !== 'Cancelled' && booking.bookingDate >= localDateString())
    .sort((a, b) => a.bookingDate.localeCompare(b.bookingDate) || a.startTime.localeCompare(b.startTime));

  return <div className="space-y-8">
    <section className="relative overflow-hidden rounded-3xl bg-ink px-7 py-9 text-white sm:px-10 sm:py-12">
      <div className="relative z-10 max-w-2xl">
        <p className="mb-3 flex items-center gap-2 text-sm font-medium text-emerald-300"><Sparkles size={16} /> YOUR LOCAL SERVICE DESK</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Good to see you, {user?.name.split(' ')[0]}.</h1>
        <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">Make time for the things that matter. Find a service and book a time that suits you.</p>
        <Link to="/services" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-emerald-50">Explore services <ArrowRight size={17} /></Link>
      </div>
      <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full border-[42px] border-white/[.04]" />
      <div className="absolute -bottom-28 right-28 h-56 w-56 rounded-full bg-brand/40 blur-3xl" />
    </section>
    {error && <p className="alert-error">{error}</p>}
    <section>
      <div className="mb-4 flex items-end justify-between"><div><p className="eyebrow">YOUR ACCOUNT</p><h2 className="section-title">At a glance</h2></div></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={CalendarCheck} label="Upcoming bookings" value={upcoming.length} />
        <Stat icon={Scissors} label="Services available" value={services.length} />
        <Stat icon={MapPin} label="Your location" value="Hamilton" />
      </div>
    </section>
    <section className="grid gap-6 lg:grid-cols-[1.4fr_.8fr]">
      <div className="panel">
        <div className="mb-5 flex items-center justify-between"><div><p className="eyebrow">ON YOUR CALENDAR</p><h2 className="section-title">Next booking</h2></div><Link to="/bookings" className="text-sm font-semibold text-brand hover:underline">View all</Link></div>
        {upcoming[0] ? <div className="flex flex-col justify-between gap-5 rounded-2xl bg-mist p-5 sm:flex-row sm:items-center">
          <div><p className="font-semibold text-ink">{upcoming[0].serviceName}</p><p className="mt-1 flex items-center gap-2 text-sm text-slate-500"><Clock3 size={15} />{upcoming[0].bookingDate} · {upcoming[0].startTime.slice(0, 5)}</p></div>
          <span className={`status-pill status-${upcoming[0].status.toLowerCase()}`}>{upcoming[0].status}</span>
        </div> : <div className="rounded-2xl bg-mist p-6 text-center"><p className="font-medium text-ink">Nothing booked just yet</p><p className="mt-1 text-sm text-slate-500">Your next great local service is a few clicks away.</p><Link to="/services" className="mt-4 inline-block text-sm font-semibold text-brand">Browse services <span aria-hidden>→</span></Link></div>}
      </div>
      <div className="panel flex flex-col justify-between bg-emerald-50/60">
        <div><p className="eyebrow">HERE TO HELP</p><h2 className="section-title">Local care, made simple.</h2><p className="mt-3 text-sm leading-6 text-slate-600">Browse services, choose your preferred time, and keep track of every booking in one place.</p></div>
        <Link to="/services" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand">Find your service <ArrowRight size={16} /></Link>
      </div>
    </section>
  </div>;
}

function Stat({ icon: Icon, label, value }: { icon: typeof CalendarCheck; label: string; value: string | number }) {
  return <div className="panel flex items-center gap-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-brand"><Icon size={20} /></span><div><p className="text-2xl font-bold text-ink">{value}</p><p className="text-xs font-medium text-slate-500">{label}</p></div></div>;
}
