import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { IconAlertCircle, IconCheck, IconHistory } from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import AdminLayout from '../components/AdminLayout';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
};

const AdminLoginHistory = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('adminToken');
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleSignOut = useCallback(() => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  }, [navigate]);

  useEffect(() => {
    if (!token) return;
    let active = true;

    alumniApi
      .adminLoginHistory(token, 100)
      .then((data) => {
        if (active) setItems(data.items || []);
      })
      .catch((err) => {
        if (err?.status === 401 || err?.status === 403) {
          handleSignOut();
          return;
        }
        if (active) setError(err.message || 'Unable to load login history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, handleSignOut]);

  if (!token) return <Navigate to="/admin" replace />;

  const successCount = items.filter((item) => item.success).length;
  const failedCount = items.length - successCount;
  const filteredItems = items.filter((item) => {
    if (filter === 'success') return item.success;
    if (filter === 'failed') return !item.success;
    return true;
  });

  return (
    <AdminLayout
      activeSection="login-history"
      title="Login History"
      subtitle="Recent administrator sign-in attempts and security log."
      onSignOut={handleSignOut}
    >
      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-3 sm:max-w-xl sm:gap-4">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-[#EFF6FF] text-[#1D4ED8]">
            <IconHistory className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11.5px] font-semibold text-slate-500">Total</p>
            <p className="font-display text-[20px] font-extrabold leading-tight text-[#1E3A8A]">
              {loading ? '—' : items.length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-[#ECFDF5] text-[#15803D]">
            <IconCheck className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11.5px] font-semibold text-slate-500">Successful</p>
            <p className="font-display text-[20px] font-extrabold leading-tight text-[#15803D]">
              {loading ? '—' : successCount}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-[#FFF1F2] text-[#E11D48]">
            <IconAlertCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11.5px] font-semibold text-slate-500">Failed</p>
            <p className="font-display text-[20px] font-extrabold leading-tight text-[#E11D48]">
              {loading ? '—' : failedCount}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          ['all', `All (${items.length})`],
          ['success', `Successful (${successCount})`],
          ['failed', `Failed (${failedCount})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-all ${
              filter === key
                ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-[#EFF6FF] hover:text-[#1E3A8A]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft">
        {error && (
          <div role="alert" className="m-5 rounded-2xl border border-rose-200 bg-[#FFF1F2] px-4 py-3 text-[13px] font-medium text-[#E11D48]">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="border-b border-slate-200/80 bg-[#F8FBFF]">
              <tr>
                <th className="px-5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500">Status</th>
                <th className="px-5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500">Email</th>
                <th className="px-5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500">Date &amp; time</th>
                <th className="px-5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500">IP address</th>
                <th className="px-5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500">Browser / device</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-[14px] text-slate-500">
                    Loading login history…
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-[14px] text-slate-500">
                    No matching login attempts found.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item._id} className="transition-colors hover:bg-[#EFF6FF]/45">
                    <td className="px-5 py-4 align-top">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${
                          item.success
                            ? 'border-emerald-200 bg-[#ECFDF5] text-[#15803D]'
                            : 'border-rose-200 bg-[#FFF1F2] text-[#E11D48]'
                        }`}
                      >
                        {item.success ? 'Successful' : 'Failed'}
                      </span>
                    </td>
                    <td className="px-5 py-4 align-top text-[13.5px] font-semibold text-[#1E3A8A]">
                      {item.email || 'Unknown'}
                      {!item.success && item.failureReason && (
                        <p className="mt-1 text-[12px] font-normal text-slate-500">{item.failureReason}</p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 align-top text-[13px] text-slate-600">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-5 py-4 align-top font-mono text-[12.5px] text-slate-500">
                      {item.ipAddress || 'Unknown'}
                    </td>
                    <td
                      className="max-w-[320px] truncate px-5 py-4 align-top text-[12.5px] text-slate-500"
                      title={item.userAgent || 'Unknown'}
                    >
                      {item.userAgent || 'Unknown'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
};

export default AdminLoginHistory;
