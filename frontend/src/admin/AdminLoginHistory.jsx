import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { alumniApi } from '../utils/alumniApi';
import AdminLayout from '../components/AdminLayout';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
};

const AdminLoginHistory = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('adminToken');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
          localStorage.removeItem('adminToken');
          navigate('/admin');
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
  }, [token, navigate]);

  if (!token) return <Navigate to="/admin" replace />;

  return (
    <AdminLayout
      activeSection="login-history"
      title="Login history"
      subtitle="Recent administrator sign-in attempts."
    >
      <section className="overflow-hidden rounded-[10px] border border-[#E5EAF0] bg-white">
        {error && (
          <div role="alert" className="m-5 rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead className="border-b border-[#E5EAF0] bg-[#F7F9FC]">
              <tr>
                <th className="px-5 py-3 text-[13px] font-medium text-[#718096]">Status</th>
                <th className="px-5 py-3 text-[13px] font-medium text-[#718096]">Username</th>
                <th className="px-5 py-3 text-[13px] font-medium text-[#718096]">Date &amp; time</th>
                <th className="px-5 py-3 text-[13px] font-medium text-[#718096]">IP address</th>
                <th className="px-5 py-3 text-[13px] font-medium text-[#718096]">Browser / device</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF0]">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-[14px] text-[#718096]">
                    Loading login history…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-[14px] text-[#718096]">
                    No login attempts recorded yet.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="transition-colors hover:bg-[#F7F9FC]/60">
                    <td className="px-5 py-4 align-top">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-semibold ${
                          item.success
                            ? 'bg-green-50 text-green-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {item.success ? 'Successful' : 'Failed'}
                      </span>
                    </td>
                    <td className="px-5 py-4 align-top text-[14px] font-medium text-[#172B45]">
                      {item.username || 'Unknown'}
                      {!item.success && item.failureReason && (
                        <p className="mt-1 text-[12px] font-normal text-[#718096]">{item.failureReason}</p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 align-top text-[14px] text-[#718096]">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-5 py-4 align-top text-[14px] text-[#718096]">
                      {item.ipAddress || 'Unknown'}
                    </td>
                    <td
                      className="max-w-[340px] truncate px-5 py-4 align-top text-[13px] text-[#718096]"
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
