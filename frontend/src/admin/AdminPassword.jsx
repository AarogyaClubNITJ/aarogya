import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  IconCheck,
  IconEye,
  IconEyeOff,
  IconLock,
  IconShieldCheck,
} from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import { useToast } from '../context/ToastContext';
import AdminLayout from '../components/AdminLayout';

const AdminPassword = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const token = localStorage.getItem('adminToken');
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [visible, setVisible] = useState({ oldPassword: false, newPassword: false, confirmPassword: false });
  const [submitting, setSubmitting] = useState(false);

  const handleSignOut = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await alumniApi.adminChangePassword(token, form.oldPassword, form.newPassword);
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      toast.success(result.message || 'Password changed successfully.');
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        handleSignOut();
        return;
      }
      toast.error(error.message || 'Unable to change password.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) return <Navigate to="/admin" replace />;

  const passwordFields = [
    ['oldPassword', 'Current Password', 'current-password', 'Enter your current password'],
    ['newPassword', 'New Password', 'new-password', 'At least 8 characters'],
    ['confirmPassword', 'Confirm New Password', 'new-password', 'Re-enter your new password'],
  ];

  const isLongEnough = form.newPassword.length >= 8;
  const passwordsMatch = Boolean(form.confirmPassword) && form.newPassword === form.confirmPassword;

  return (
    <AdminLayout
      activeSection="security"
      title="Change Password"
      subtitle="Keep your admin account secure with a strong password."
      onSignOut={handleSignOut}
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft lg:col-span-7">
          <div className="h-1 w-full bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]" />
          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            {passwordFields.map(([name, label, autoComplete, placeholder]) => (
              <label key={name} className="block">
                <span className="block text-[13px] font-semibold text-slate-700">{label}</span>
                <div className="group relative mt-1.5">
                  <IconLock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#1D4ED8]"
                    aria-hidden="true"
                  />
                  <input
                    type={visible[name] ? 'text' : 'password'}
                    value={form[name]}
                    placeholder={placeholder}
                    onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}
                    minLength={name !== 'oldPassword' ? 8 : undefined}
                    required
                    autoComplete={autoComplete}
                    className="h-[44px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 pl-11 pr-11 text-[14px] text-slate-900 placeholder:text-slate-400 transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D4ED8]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setVisible((current) => ({ ...current, [name]: !current[name] }))}
                    aria-label={visible[name] ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
                    className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                  >
                    {visible[name] ? <IconEyeOff className="h-4 w-4" aria-hidden="true" /> : <IconEye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </label>
            ))}

            {/* Inline live password checks */}
            <div className="flex flex-wrap gap-3 pt-1 text-[12.5px]">
              <span className={`inline-flex items-center gap-1.5 font-medium ${isLongEnough ? 'text-[#15803D]' : 'text-slate-400'}`}>
                <IconCheck className="h-3.5 w-3.5" aria-hidden="true" />
                At least 8 characters
              </span>
              <span className={`inline-flex items-center gap-1.5 font-medium ${passwordsMatch ? 'text-[#15803D]' : 'text-slate-400'}`}>
                <IconCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Passwords match
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-5 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(29,78,216,0.6)] transition-all hover:opacity-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {submitting ? 'Saving…' : 'Update Password'}
            </button>
          </form>
        </section>

        <aside className="flex flex-col gap-3 rounded-3xl border border-blue-200/70 bg-[#EFF6FF]/75 p-5 shadow-soft lg:col-span-5 lg:self-start">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#1D4ED8] shadow-sm">
              <IconShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-[16px] font-bold text-[#1E3A8A]">
              Security Tips
            </h2>
          </div>
          <ul className="space-y-2 text-[13px] leading-relaxed text-slate-600">
            <li>• Use a unique password with letters, numbers, and a symbol.</li>
            <li>• Update your password whenever a club coordinator transitions out.</li>
            <li>• After changing it, you&apos;ll use the new password next time you sign in.</li>
          </ul>
        </aside>
      </div>
    </AdminLayout>
  );
};

export default AdminPassword;
