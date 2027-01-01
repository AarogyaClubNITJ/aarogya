import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconArrowLeft, IconEye, IconEyeOff, IconLock, IconUser } from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';

const AdminLogin = () => {
  const [username, setUsername] = useState('');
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
      const data = await alumniApi.adminLogin(username.trim(), password);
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
    <main className="flex min-h-screen items-center justify-center bg-[#F7F9FC] px-4 py-8 font-Registan text-[#172B45]">
      <section className="w-full max-w-sm rounded-[10px] border border-[#E5EAF0] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#1D456D]">
            Aarogya Admin
          </p>
          <h1 className="mt-2 text-[26px] font-semibold leading-tight tracking-tight text-[#12345A]">
            Sign in
          </h1>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-[6px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <label className="block">
            <span className="block text-[13px] font-medium text-[#172B45]">Username</span>
            <div className="group relative mt-1.5">
              <IconUser
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096] transition-colors group-focus-within:text-[#12345A]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter username"
                required
                autoComplete="username"
                className="h-[42px] w-full rounded-[6px] border border-[#E5EAF0] bg-white pl-10 pr-3.5 text-[15px] font-normal text-[#172B45] placeholder:text-[14px] placeholder:text-[#718096] transition-colors hover:border-[#1D456D]/50 focus:border-[#12345A] focus:outline-none focus:ring-2 focus:ring-[#12345A]/15"
              />
            </div>
          </label>

          <label className="block">
            <span className="block text-[13px] font-medium text-[#172B45]">Password</span>
            <div className="group relative mt-1.5">
              <IconLock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096] transition-colors group-focus-within:text-[#12345A]"
                aria-hidden="true"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                required
                autoComplete="current-password"
                className="h-[42px] w-full rounded-[6px] border border-[#E5EAF0] bg-white pl-10 pr-10 text-[18px] font-normal tracking-[0.08em] text-[#172B45] placeholder:text-[14px] placeholder:tracking-normal placeholder:text-[#718096] transition-colors hover:border-[#1D456D]/50 focus:border-[#12345A] focus:outline-none focus:ring-2 focus:ring-[#12345A]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-[#718096] transition-colors hover:text-[#12345A]"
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
            className="inline-flex min-h-[42px] w-full items-center justify-center rounded-[6px] bg-[#12345A] px-5 py-2.5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#1D456D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12345A]/30 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#718096] transition-colors hover:text-[#12345A]"
          >
            <IconArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to website
          </Link>
      </section>
    </main>
  );
};

export default AdminLogin;
