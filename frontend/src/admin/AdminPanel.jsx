import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  IconArrowRight,
  IconBell,
  IconClock,
  IconExternalLink,
  IconEye,
  IconEyeOff,
  IconHistory,
  IconKey,
  IconLink,
  IconPhoto,
  IconPlus,
  IconUserCheck,
  IconUsers,
  IconUsersGroup,
} from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import AdminLayout from '../components/AdminLayout';

const AdminPanel = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('adminToken');
  const [summary, setSummary] = useState({ total: 0, pending: 0, approved: 0, hidden: 0 });
  const [teamSummary, setTeamSummary] = useState({ total: 0, public: 0, hidden: 0 });
  const [gallerySummary, setGallerySummary] = useState({ albums: 0, photos: 0 });
  const [linkCount, setLinkCount] = useState({ total: 0, live: 0 });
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
      alumniApi.adminListGallery(token),
      alumniApi.adminListLinks(token),
    ])
      .then(([alumniResult, popupsResult, teamResult, galleryResult, linksResult]) => {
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

        if (galleryResult.status === 'fulfilled') {
          const events = Array.isArray(galleryResult.value?.events)
            ? galleryResult.value.events
            : [];
          const photos = events.reduce((acc, ev) => acc + (ev.photos?.length || 0), 0);
          setGallerySummary({ albums: events.length, photos });
        }

        if (linksResult.status === 'fulfilled') {
          const items = Array.isArray(linksResult.value?.items)
            ? linksResult.value.items
            : [];
          setLinkCount({
            total: items.length,
            live: items.filter((item) => item.isActive).length,
          });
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

  const kpiCards = [
    {
      label: 'Total Alumni',
      value: loaded ? summary.total : '—',
      hint: 'All registered profiles',
      to: '/admin/dashboard?tab=alumni',
      icon: IconUsers,
      accent: 'bg-[#EFF6FF] text-[#1D4ED8] border-blue-100',
      valueColor: 'text-[#1E3A8A]',
    },
    {
      label: 'Pending Review',
      value: loaded ? summary.pending : '—',
      hint: summary.pending > 0 ? 'Needs your approval' : 'All caught up!',
      to: '/admin/dashboard?tab=alumni&status=pending',
      icon: IconClock,
      accent: 'bg-[#FFFBEB] text-amber-700 border-amber-200',
      valueColor: 'text-amber-700',
    },
    {
      label: 'Approved Alumni',
      value: loaded ? summary.approved : '—',
      hint: 'Ready for public directory',
      to: '/admin/dashboard?tab=alumni&status=approved',
      icon: IconUserCheck,
      accent: 'bg-[#ECFDF5] text-[#15803D] border-emerald-200',
      valueColor: 'text-[#15803D]',
    },
    {
      label: 'Hidden Profiles',
      value: loaded ? summary.hidden : '—',
      hint: 'Hidden from visitors',
      to: '/admin/dashboard?tab=alumni&visibility=hidden',
      icon: IconEyeOff,
      accent: 'bg-[#FFF1F2] text-[#E11D48] border-rose-200',
      valueColor: 'text-[#E11D48]',
    },
  ];

  const managementCards = [
    {
      title: 'Alumni Network',
      description: 'Approve new submissions, edit career details, feature standout alumni & manage visibility.',
      status: loaded
        ? `${summary.approved} approved · ${summary.pending} pending`
        : 'Loading…',
      statusTone:
        loaded && summary.pending > 0
          ? 'border-amber-200 bg-[#FFFBEB] text-amber-800'
          : 'border-emerald-200 bg-[#ECFDF5] text-[#15803D]',
      to: '/admin/dashboard?tab=alumni',
      actionLabel: 'Manage Alumni',
      icon: IconUsers,
      iconBg: 'bg-[#EFF6FF] text-[#1D4ED8]',
    },
    {
      title: 'Team Members',
      description: 'Add new members, upload photos, update positions, and reorder how they appear on /team.',
      status: loaded
        ? `${teamSummary.public} visible · ${teamSummary.total} total`
        : 'Loading…',
      statusTone: 'border-blue-200 bg-[#EFF6FF] text-[#1D4ED8]',
      to: '/admin/dashboard?tab=team',
      actionLabel: 'Manage Team',
      icon: IconUsersGroup,
      iconBg: 'bg-[#ECFDF5] text-[#15803D]',
    },
    {
      title: 'Website Popup',
      description: 'Publish announcement posters, registration links, and preview them on desktop & mobile.',
      status: loaded
        ? activePopupTitle
          ? `Live: ${activePopupTitle}`
          : 'No active popup'
        : 'Loading…',
      statusTone:
        loaded && activePopupTitle
          ? 'border-emerald-200 bg-[#ECFDF5] text-[#15803D]'
          : 'border-slate-200 bg-slate-100 text-slate-600',
      to: '/admin/dashboard?tab=popup',
      actionLabel: 'Manage Popup',
      icon: IconBell,
      iconBg: 'bg-[#FFFBEB] text-amber-700',
    },
    {
      title: 'Event Gallery',
      description: 'Create event albums and drag-and-drop photographs straight to Cloudinary.',
      status: loaded
        ? `${gallerySummary.albums} albums · ${gallerySummary.photos} photos`
        : 'Loading…',
      statusTone: 'border-blue-200 bg-[#EFF6FF] text-[#1D4ED8]',
      to: '/admin/dashboard?tab=gallery',
      actionLabel: 'Upload Photos',
      icon: IconPhoto,
      iconBg: 'bg-[#FFF1F2] text-[#E11D48]',
    },
    {
      title: 'Link Page',
      description: 'Edit and reorder quick-access buttons shown on the public /links page.',
      status: loaded
        ? `${linkCount.live} live · ${linkCount.total} total`
        : 'Loading…',
      statusTone: 'border-blue-200 bg-[#EFF6FF] text-[#1D4ED8]',
      to: '/admin/dashboard?tab=links',
      actionLabel: 'Manage Links',
      icon: IconLink,
      iconBg: 'bg-indigo-50 text-indigo-700',
    },
    {
      title: 'Account & Security',
      description: 'Update your admin password or review recent sign-in attempts & activity logs.',
      status: 'Protected account',
      statusTone: 'border-slate-200 bg-slate-100 text-slate-600',
      to: '/admin/dashboard?tab=security',
      secondaryTo: '/admin/dashboard?tab=login-history',
      actionLabel: 'Password',
      secondaryLabel: 'History',
      icon: IconKey,
      iconBg: 'bg-slate-100 text-slate-700',
    },
  ];

  return (
    <AdminLayout
      activeSection="dashboard"
      title="Dashboard"
      subtitle="Everything you need to run Aarogya Club's website in one place."
      onSignOut={handleSignOut}
      headerAction={
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-blue-200 bg-[#EFF6FF] px-4 text-[13px] font-semibold text-[#1D4ED8] transition-all hover:border-blue-300 hover:bg-blue-100"
        >
          <IconEye className="h-4 w-4" aria-hidden="true" />
          <span>Open Live Website</span>
          <IconExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {/* Welcome Banner with Quick Shortcuts */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-200/70 bg-gradient-to-r from-[#1E3A8A] via-[#1D4ED8] to-[#2563EB] p-5 text-white shadow-card sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 right-24 h-36 w-36 rounded-full bg-[#E5A538]/25 blur-2xl"
        />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-blue-100">
              Aarogya Club · NIT Jalandhar
            </p>
            <h2 className="mt-1 font-display text-[22px] font-extrabold leading-tight sm:text-[24px]">
              Quick Actions
            </h2>
            <p className="mt-1 max-w-xl text-[13.5px] text-blue-100/90">
              Jump straight to the most common updates — changes go live automatically for visitors.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/admin/dashboard?tab=alumni"
              className="inline-flex h-[38px] items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-[#1E3A8A] shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-blue-50"
            >
              <IconPlus className="h-4 w-4" aria-hidden="true" />
              <span>Review Alumni</span>
            </Link>
            <Link
              to="/admin/dashboard?tab=team"
              className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-4 text-[13px] font-semibold text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/25"
            >
              <IconUsersGroup className="h-4 w-4" aria-hidden="true" />
              <span>Update Team</span>
            </Link>
            <Link
              to="/admin/dashboard?tab=gallery"
              className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-4 text-[13px] font-semibold text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/25"
            >
              <IconPhoto className="h-4 w-4" aria-hidden="true" />
              <span>Upload Photos</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Clickable KPI Cards */}
      <section aria-label="Alumni summary metrics" className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {kpiCards.map(({ label, value, hint, to, icon: Icon, accent, valueColor }) => (
          <Link
            key={label}
            to={to}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card sm:p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[12.5px] font-semibold text-slate-500">{label}</p>
              <span
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${accent}`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-3">
              <p className={`font-display text-[28px] font-extrabold leading-none ${valueColor}`}>
                {value}
              </p>
              <p className="mt-1.5 flex items-center justify-between text-[12px] text-slate-400 group-hover:text-[#1D4ED8]">
                <span className="truncate">{hint}</span>
                <IconArrowRight
                  className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </p>
            </div>
          </Link>
        ))}
      </section>

      {/* Manage Sections Grid */}
      <section aria-label="Website management sections">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-[17px] font-bold text-[#1E3A8A]">
            Manage Website Sections
          </h2>
          <span className="text-[12.5px] text-slate-400">6 modules</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {managementCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${card.iconBg}`}
                    >
                      <Icon className="h-5 w-5" stroke={1.9} aria-hidden="true" />
                    </span>
                    <span
                      className={`max-w-[65%] truncate rounded-full border px-2.5 py-1 text-[11.5px] font-semibold ${card.statusTone}`}
                      title={card.status}
                    >
                      {card.status}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-[16.5px] font-bold text-[#1E3A8A]">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-500">
                    {card.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3.5">
                  <Link
                    to={card.to}
                    className="inline-flex h-[36px] flex-1 items-center justify-center gap-1.5 rounded-full border border-blue-200 bg-[#EFF6FF] px-3.5 text-[13px] font-semibold text-[#1D4ED8] transition-colors hover:bg-[#1D4ED8] hover:text-white"
                  >
                    <span>{card.actionLabel}</span>
                    <IconArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  {card.secondaryTo && (
                    <Link
                      to={card.secondaryTo}
                      className="inline-flex h-[36px] items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-600 transition-colors hover:border-blue-200 hover:bg-[#EFF6FF] hover:text-[#1E3A8A]"
                    >
                      <IconHistory className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{card.secondaryLabel}</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </AdminLayout>
  );
};

export default AdminPanel;
