import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  IconAlertCircle,
  IconArrowLeft,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMail,
  IconShieldCheck,
} from '@tabler/icons-react';
import aarogyaLogo from '../assets/aarogya.png';
import nitjLogo from '../assets/nitjlogo.png';
import { alumniApi } from '../utils/alumniApi';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await alumniApi.adminLogin(email.trim().toLowerCase(), password);
      if (!data?.success || !data?.token) {
        throw new Error(data?.error || 'Login failed.');
      }
      localStorage.setItem('adminToken', data.token);
      navigate('/admin/dashboard?tab=dashboard');
    } catch (err) {
      setError(err.message || 'Unable to reach the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#EFF6FF] via-[#F8FBFF] to-[#EEF5FF] px-4 py-10 font-sans text-slate-900">
      {/* Subtle site-matched ambient accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 -top-24 h-80 w-80 rounded-full bg-blue-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-emerald-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1/4 top-10 h-44 w-44 rounded-full bg-amber-200/30 blur-3xl"
      />

      <section className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-lift">
        {/* Signature Aarogya top color bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]" />

        <div className="p-6 sm:p-8">
          {/* Brand header */}
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="flex items-center gap-2.5 rounded-2xl border border-blue-100 bg-[#EFF6FF]/70 px-4 py-2.5">
              <img src={nitjLogo} alt="NIT Jalandhar logo" className="h-9 w-9 object-contain" />
              <div className="h-7 w-px bg-blue-200/80" aria-hidden="true" />
              <img src={aarogyaLogo} alt="Aarogya Club logo" className="h-11 w-11 object-contain" />
            </div>

            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-blue-200/70 bg-[#EFF6FF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
              <IconShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Aarogya Admin Portal
            </span>

            <h1 className="mt-3 font-display text-[26px] font-extrabold leading-tight text-[#1E3A8A]">
              Welcome back
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-500">
              Sign in to manage alumni, team members, gallery, popups &amp; links.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-[#FFF1F2] px-3.5 py-3 text-[13px] font-medium text-[#E11D48]"
            >
              <IconAlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block">
              <span className="block text-[13px] font-semibold text-slate-700">
                Admin Email
              </span>
              <div className="group relative mt-1.5">
                <IconMail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#1D4ED8]"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="aarogyaclub@nitj.ac.in"
                  required
                  autoComplete="email"
                  autoFocus
                  className="h-[46px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 pl-11 pr-4 text-[14px] text-slate-900 placeholder:text-slate-400 transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D4ED8]/10"
                />
              </div>
            </label>

            <label className="block">
              <span className="block text-[13px] font-semibold text-slate-700">
                Password
              </span>
              <div className="group relative mt-1.5">
                <IconLock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#1D4ED8]"
                  aria-hidden="true"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="h-[46px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 pl-11 pr-11 text-[14px] text-slate-900 placeholder:text-slate-400 transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D4ED8]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                >
                  {showPassword ? (
                    <IconEyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                  ) : (
                    <IconEye className="h-[18px] w-[18px]" aria-hidden="true" />
                  )}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-5 py-2.5 text-[14.5px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(29,78,216,0.65)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-10px_rgba(29,78,216,0.72)] active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1D4ED8]/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {submitting ? (
                <>
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    aria-hidden="true"
                  />
                  <span>Signing in…</span>
                </>
              ) : (
                <span>Sign in to Dashboard</span>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 transition-colors hover:text-[#1D4ED8]"
            >
              <IconArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to website
            </Link>
            <span className="text-[12px] text-slate-400">NIT Jalandhar</span>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AdminLogin;
