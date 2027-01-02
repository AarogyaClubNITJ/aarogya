import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { IconArrowRight } from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import AdminLayout from '../components/AdminLayout';

const AdminPanel = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('adminToken');
  const [summary, setSummary] = useState({ total: 0, pending: 0, approved: 0, hidden: 0 });
  const [teamSummary, setTeamSummary] = useState({ total: 0, public: 0, hidden: 0 });
  const [activePopupTitle, setActivePopupTitle] = useState('');
  const [loaded, setLoaded] = useState(false);

  const handleSignOut = useCallback(() => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  }, [navigate]);

  useEffect(() => {
    if (!token) return;
    let active = true;

    Promise.allSettled([
      alumniApi.adminList(token, { limit: 1 }),
      alumniApi.adminListPopups(token),
      alumniApi.adminListTeam(token),
    ])
      .then(([alumniResult, popupsResult, teamResult]) => {
        if (!active) return;

        if (alumniResult.status === 'rejected') {
          const err = alumniResult.reason;
          if (err?.status === 401 || err?.status === 403) {
            handleSignOut();
            return;
          }
        } else if (alumniResult.value?.summary) {
          setSummary(alumniResult.value.summary);
        }

        if (popupsResult.status === 'fulfilled') {
          const activePopup = (popupsResult.value?.items || []).find((item) => item.isActive);
          setActivePopupTitle(
            activePopup ? activePopup.title || 'Poster Announcement' : ''
          );
        }

        if (teamResult.status === 'fulfilled' && teamResult.value?.summary) {
          setTeamSummary(teamResult.value.summary);
        }
      })
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [token, handleSignOut]);

  if (!token) return <Navigate to="/admin" replace />;

  const overviewRows = [
    {
      section: 'Alumni Management',
      status: loaded ? `${summary.approved} approved · ${summary.pending} pending` : '—',
        to: '/admin/dashboard?tab=alumni',
      actionLabel: 'Manage',
    },
    {
      section: 'Team Management',
      status: loaded ? `${teamSummary.public} visible · ${teamSummary.total} total` : '—',
        to: '/admin/dashboard?tab=team',
      actionLabel: 'Manage',
    },
    {
      section: 'Website Popup',
      status: loaded
        ? activePopupTitle
          ? `Active: ${activePopupTitle}`
          : 'No active popup'
        : '—',
        to: '/admin/dashboard?tab=popup',
      actionLabel: 'Manage',
    },
    {
      section: 'Gallery',
      status: 'Cloudinary Events Storage',
        to: '/admin/dashboard?tab=gallery',
      actionLabel: 'Upload',
    },
  ];

  return (
    <AdminLayout
      activeSection="dashboard"
      title="Dashboard"
      subtitle="Connecting Generations. Building Futures."
      onSignOut={handleSignOut}
    >
      {/* Clean Metrics Strip */}
      <div className="grid grid-cols-2 divide-y divide-[#E5EAF0] rounded-3xl border border-[#E5EAF0] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        {[
          ['Total Alumni', loaded ? summary.total : '—'],
          ['Pending Review', loaded ? summary.pending : '—'],
          ['Approved', loaded ? summary.approved : '—'],
          ['Hidden', loaded ? summary.hidden : '—'],
        ].map(([label, value]) => (
          <div key={label} className="px-4 py-4 sm:px-5">
            <p className="text-[13px] font-normal text-[#718096]">{label}</p>
            <p className="mt-0.5 text-[18px] font-semibold text-[#19378C]">{value}</p>
          </div>
        ))}
      </div>

      {/* Tabular Overview */}
      <div className="overflow-x-auto rounded-3xl border border-[#E5EAF0] bg-white">
        <table className="w-full min-w-[540px] border-collapse text-left">
          <thead className="border-b border-[#E5EAF0] bg-[#F7F9FC]">
            <tr>
              <th scope="col" className="px-5 py-3 text-[13px] font-medium text-[#718096]">
                Section
              </th>
              <th scope="col" className="px-5 py-3 text-[13px] font-medium text-[#718096]">
                Current State
              </th>
              <th scope="col" className="px-5 py-3 text-right text-[13px] font-medium text-[#718096]">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF0]">
            {overviewRows.map((row) => (
              <tr key={row.section} className="transition-colors hover:bg-[#F7F9FC]/60">
                <td className="px-5 py-4 align-middle text-[14px] font-semibold text-[#19378C]">
                  {row.section}
                </td>
                <td className="px-5 py-4 align-middle text-[14px] font-normal text-[#718096]">
                  {row.status}
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-right align-middle">
                  <Link
                    to={row.to}
                    className="inline-flex h-[36px] items-center gap-1.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-[13px] font-medium text-[#19378C] transition-colors duration-150 hover:border-[#19378C]/40 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19378C]/25 focus-visible:ring-offset-1"
                  >
                    <span>{row.actionLabel}</span>
                    <IconArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default AdminPanel;
