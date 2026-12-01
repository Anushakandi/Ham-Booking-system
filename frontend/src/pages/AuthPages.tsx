import { ArrowRight, LoaderCircle, Scissors } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api';
import { useAuth } from '../auth';

function AuthFrame({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle: string }) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_.95fr]">
      <section className="hidden flex-col justify-between bg-ink p-12 text-white lg:flex">
        <Link to="/login" className="flex items-center gap-2 text-lg font-bold"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10"><Scissors size={20} /></span>Hamilton Services</Link>
        <div className="max-w-lg pb-10">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[.22em] text-emerald-300">Local, trusted, simple</p>
          <h1 className="text-5xl font-semibold leading-tight">A little more time for what matters.</h1>
          <p className="mt-5 text-lg leading-8 text-slate-300">Find the right local service, choose a time that works, and leave the rest to us.</p>
        </div>
        <p className="text-sm text-slate-400">Made for Hamilton, New Zealand.</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <Link to="/login" className="mb-12 flex items-center gap-2 font-bold text-ink lg:hidden"><Scissors className="text-brand" size={20} />Hamilton Services</Link>
          <h2 className="text-3xl font-bold tracking-tight text-ink">{title}</h2>
          <p className="mt-2 text-slate-500">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError('');
    try { await login(email, password); navigate('/dashboard'); }
    catch (failure) { setError(getErrorMessage(failure)); }
    finally { setBusy(false); }
  }

  return <AuthFrame title="Welcome back" subtitle="Sign in to manage your service bookings.">
    <form onSubmit={submit} className="mt-8 space-y-5">
      {error && <p className="alert-error">{error}</p>}
      <label className="field-label">Email address<input required type="email" autoComplete="email" className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="field-label">Password<input required type="password" autoComplete="current-password" className="field-input" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      <button disabled={busy} className="btn-primary w-full">{busy ? <LoaderCircle className="animate-spin" size={18} /> : <>Sign in <ArrowRight size={17} /></>}</button>
    </form>
    <p className="mt-7 text-center text-sm text-slate-500">New to Hamilton Services? <Link to="/register" className="font-semibold text-brand hover:underline">Create an account</Link></p>
  </AuthFrame>;
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError('');
    try { await register(name, email, password); navigate('/dashboard'); }
    catch (failure) { setError(getErrorMessage(failure)); }
    finally { setBusy(false); }
  }

  return <AuthFrame title="Create your account" subtitle="Join us and book a trusted local service.">
    <form onSubmit={submit} className="mt-8 space-y-5">
      {error && <p className="alert-error">{error}</p>}
      <label className="field-label">Full name<input required minLength={2} maxLength={120} autoComplete="name" className="field-input" value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="field-label">Email address<input required type="email" autoComplete="email" className="field-input" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="field-label">Password<input required type="password" minLength={10} autoComplete="new-password" className="field-input" value={password} onChange={(e) => setPassword(e.target.value)} /><span className="mt-1 block font-normal text-slate-400">Use at least 10 characters.</span></label>
      <button disabled={busy} className="btn-primary w-full">{busy ? <LoaderCircle className="animate-spin" size={18} /> : <>Create account <ArrowRight size={17} /></>}</button>
    </form>
    <p className="mt-7 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-brand hover:underline">Sign in</Link></p>
  </AuthFrame>;
}
