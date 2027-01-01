import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { IconEye, IconEyeOff, IconLock } from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import AdminLayout from '../components/AdminLayout';

const AdminPassword = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('adminToken');
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [visible, setVisible] = useState({ oldPassword: false, newPassword: false, confirmPassword: false });
  const [status, setStatus] = useState({ error: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSignOut = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ error: '', message: '' });
    if (form.newPassword !== form.confirmPassword) {
      setStatus({ error: 'New passwords do not match.', message: '' });
      return;
    }

    setSubmitting(true);
    try {
      const result = await alumniApi.adminChangePassword(token, form.oldPassword, form.newPassword);
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setStatus({ error: '', message: result.message || 'Password changed successfully.' });
    } catch (error) {
      if (error.status === 401 || error.status === 403) {
        handleSignOut();
        return;
      }
      setStatus({ error: error.message || 'Unable to change password.', message: '' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) return <Navigate to="/admin" replace />;

  const passwordFields = [
    ['oldPassword', 'Old password', 'current-password'],
    ['newPassword', 'New password', 'new-password'],
    ['confirmPassword', 'Confirm new password', 'new-password'],
  ];

  return (
    <AdminLayout
      activeSection="security"
      title="Change password"
      subtitle="Use your current password to set a new one."
      onSignOut={handleSignOut}
    >
      <section className="max-w-lg rounded-[10px] border border-[#E5EAF0] bg-white p-5 sm:p-6">
        {status.error && (
          <div role="alert" className="mb-5 rounded-[6px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700">
            {status.error}
          </div>
        )}
        {status.message && (
          <div role="status" className="mb-5 rounded-[6px] border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[13px] font-medium text-emerald-800">
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {passwordFields.map(([name, label, autoComplete]) => (
            <label key={name} className="block">
              <span className="block text-[13px] font-medium text-[#172B45]">{label}</span>
              <div className="group relative mt-1.5">
                <IconLock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096] group-focus-within:text-[#12345A]" aria-hidden="true" />
                <input
                  type={visible[name] ? 'text' : 'password'}
                  value={form[name]}
                  onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}
                  minLength={name !== 'oldPassword' ? 8 : undefined}
                  required
                  autoComplete={autoComplete}
                  className="h-[42px] w-full rounded-[6px] border border-[#E5EAF0] bg-white pl-10 pr-10 text-[14px] text-[#172B45] transition-colors hover:border-[#1D456D]/50 focus:border-[#12345A] focus:outline-none focus:ring-2 focus:ring-[#12345A]/15"
                />
                <button
                  type="button"
                  onClick={() => setVisible((current) => ({ ...current, [name]: !current[name] }))}
                  aria-label={visible[name] ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
                  className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-[#718096] transition-colors hover:text-[#12345A]"
                >
                  {visible[name] ? <IconEyeOff className="h-4 w-4" aria-hidden="true" /> : <IconEye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </label>
          ))}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex min-h-[42px] w-full items-center justify-center rounded-[6px] bg-[#12345A] px-5 py-2.5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#1D456D] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {submitting ? 'Saving…' : 'Change password'}
          </button>
        </form>
      </section>
    </AdminLayout>
  );
};

export default AdminPassword;
