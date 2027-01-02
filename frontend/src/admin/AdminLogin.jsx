import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconArrowLeft, IconEye, IconEyeOff, IconLock, IconMail } from '@tabler/icons-react';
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
    <main className="flex min-h-screen items-center justify-center bg-[#F7F9FC] px-4 py-8 font-Registan text-[#19378C]">
      <section className="w-full max-w-sm rounded-3xl border border-[#E5EAF0] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#17399D]">
            Aarogya Admin
          </p>
          <h1 className="mt-2 text-[26px] font-semibold leading-tight tracking-tight text-[#19378C]">
            Sign in
          </h1>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <label className="block">
            <span className="block text-[13px] font-medium text-[#19378C]">Email</span>
            <div className="group relative mt-1.5">
              <IconMail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096] transition-colors group-focus-within:text-[#19378C]"
                aria-hidden="true"
              />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter email"
                required
                autoComplete="email"
                className="h-[44px] w-full rounded-2xl border border-[#E5EAF0] bg-white pl-10 pr-4 text-[14px] text-[#19378C] placeholder:text-[#718096] transition-colors hover:border-[#17399D]/50 focus:border-[#19378C] focus:outline-none focus:ring-2 focus:ring-[#19378C]/15"
              />
            </div>
          </label>

          <label className="block">
            <span className="block text-[13px] font-medium text-[#19378C]">Password</span>
            <div className="group relative mt-1.5">
              <IconLock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096] transition-colors group-focus-within:text-[#19378C]"
                aria-hidden="true"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                required
                autoComplete="current-password"
                className="h-[44px] w-full rounded-2xl border border-[#E5EAF0] bg-white pl-10 pr-10 text-[18px] font-normal tracking-[0.08em] text-[#19378C] placeholder:text-[14px] placeholder:tracking-normal placeholder:text-[#718096] transition-colors hover:border-[#17399D]/50 focus:border-[#19378C] focus:outline-none focus:ring-2 focus:ring-[#19378C]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#718096] transition-colors hover:text-[#19378C]"
              >
                {showPassword ? (
                  <IconEyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <IconEye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#19378C] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#17399D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19378C]/30 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#718096] transition-colors hover:text-[#19378C]"
        >
          <IconArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to website
        </Link>
      </section>
    </main>
  );
};

export default AdminLogin;
