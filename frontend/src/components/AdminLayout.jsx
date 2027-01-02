import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconBell,
  IconExternalLink,
  IconHistory,
  IconKey,
  IconLink,
  IconLayoutDashboard,
  IconLogout,
  IconMenu2,
  IconPhoto,
  IconUsers,
  IconUsersGroup,
  IconUserPlus,
  IconX,
} from '@tabler/icons-react';
import aarogyaLogo from '../assets/aarogya.png';
import nitjLogo from '../assets/nitjlogo.png';

const NAV_GROUPS = [
  {
    heading: 'Overview',
    items: [
      {
        key: 'dashboard',
        label: 'Dashboard',
        to: '/admin/dashboard?tab=dashboard',
        icon: IconLayoutDashboard,
      },
    ],
  },
  {
    heading: 'Manage Content',
    items: [
      {
        key: 'alumni',
        label: 'Alumni Network',
        to: '/admin/dashboard?tab=alumni',
        icon: IconUsers,
      },
      {
        key: 'team',
        label: 'Team Members',
        to: '/admin/dashboard?tab=team',
        icon: IconUsersGroup,
      },
      {
        key: 'popup',
        label: 'Website Popup',
        to: '/admin/dashboard?tab=popup',
        icon: IconBell,
      },
      {
        key: 'gallery',
        label: 'Event Gallery',
        to: '/admin/dashboard?tab=gallery',
        icon: IconPhoto,
      },
      {
        key: 'links',
        label: 'Link Page',
        to: '/admin/dashboard?tab=links',
        icon: IconLink,
      },
    ],
  },
  {
    heading: 'Account',
    items: [
      {
        key: 'security',
        label: 'Change Password',
        to: '/admin/dashboard?tab=security',
        icon: IconKey,
      },
      {
        key: 'login-history',
        label: 'Login History',
        to: '/admin/dashboard?tab=login-history',
        icon: IconHistory,
      },
    ],
  },
];

const AdminLayout = ({
  activeSection = 'dashboard',
  title,
  subtitle,
  headerAction = null,
  onSignOut,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [activeSection]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand header matching live site */}
      <div className="h-1 w-full shrink-0 bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]" />

      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <Link
          to="/admin/dashboard?tab=dashboard"
          className="flex items-center gap-2.5 focus:outline-none"
        >
          <div className="flex items-center -space-x-1.5">
            <img src={nitjLogo} alt="NITJ" className="h-8 w-8 object-contain" />
            <img src={aarogyaLogo} alt="Aarogya Club" className="h-10 w-10 object-contain" />
          </div>
          <div className="leading-tight">
            <p className="font-display text-[15px] font-extrabold text-[#1E3A8A]">
              Aarogya Club
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1D4ED8]">
              Admin Panel
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-[#1D4ED8]/40 hover:bg-[#EFF6FF] hover:text-[#1E3A8A] md:hidden"
        >
          <IconX className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Grouped navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        <div className="space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-slate-400">
                {group.heading}
              </p>
              <div className="space-y-0.5">
                {group.items.map(({ key, label, to, icon: Icon }) => {
                  const isActive = activeSection === key;
                  return (
                    <Link
                      key={key}
                      to={to}
                      onClick={() => setMobileOpen(false)}
                      className={`group flex min-h-[40px] items-center gap-3 rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] text-white shadow-[0_6px_16px_-6px_rgba(29,78,216,0.55)]'
                          : 'text-slate-600 hover:bg-[#EFF6FF] hover:text-[#1E3A8A]'
                      }`}
                    >
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive
                            ? 'text-white'
                            : 'text-slate-400 group-hover:text-[#1D4ED8]'
                        }`}
                        stroke={isActive ? 2.1 : 1.8}
                        aria-hidden="true"
                      />
                      <span className="truncate">{label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* Bottom quick actions */}
      <div className="space-y-2 border-t border-slate-100 bg-slate-50/70 p-3.5">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[38px] w-full items-center justify-between rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#1E3A8A] shadow-sm transition-all hover:border-[#1D4ED8]/40 hover:bg-[#EFF6FF]"
        >
          <span>View Live Site</span>
          <IconExternalLink className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
        </Link>

        <Link
          to="/alumni/register"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[38px] w-full items-center justify-between rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-700 shadow-sm transition-all hover:border-[#1D4ED8]/40 hover:bg-[#EFF6FF] hover:text-[#1E3A8A]"
        >
          <span className="inline-flex items-center gap-2">
            <IconUserPlus className="h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
            <span>Alumni Form</span>
          </span>
          <IconExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
        </Link>

        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            className="flex min-h-[38px] w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-[#FFF1F2] px-3.5 py-1.5 text-[13px] font-semibold text-[#E11D48] transition-all hover:border-rose-300 hover:bg-rose-100"
          >
            <IconLogout className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F4F8FF] via-[#F9FBFF] to-[#EEF5FF] font-sans text-slate-900">
      {/* Fixed Desktop Sidebar */}
      <aside
        aria-label="Admin sidebar"
        className="hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-[260px] md:flex-col md:border-r md:border-slate-200/80 md:bg-white md:shadow-[2px_0_24px_-16px_rgba(30,58,138,0.16)]"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md md:hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]" />
        <div className="flex items-center justify-between px-4 py-2.5">
          <Link to="/admin/dashboard?tab=dashboard" className="flex items-center gap-2">
            <img src={nitjLogo} alt="NITJ" className="h-7 w-7 object-contain" />
            <img src={aarogyaLogo} alt="Aarogya Club" className="h-9 w-9 object-contain" />
            <div className="leading-tight">
              <p className="font-display text-[14px] font-extrabold text-[#1E3A8A]">
                Aarogya Admin
              </p>
              <p className="text-[11px] font-medium text-slate-500">NIT Jalandhar</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open admin menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-[#EFF6FF] text-[#1E3A8A] transition-colors hover:bg-blue-100"
          >
            <IconMenu2 className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            aria-label="Mobile admin navigation"
            className="h-full w-[272px] max-w-[85vw] bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex min-h-screen flex-col md:pl-[260px]">
        <header className="sticky top-0 z-20 hidden border-b border-slate-200/70 bg-white/85 backdrop-blur-md md:block">
          <div className="h-1 w-full bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]" />
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-8 py-4">
            <div className="min-w-0">
              <h1 className="font-display text-[24px] font-extrabold leading-tight text-[#1E3A8A]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-0.5 text-[13.5px] text-slate-500">{subtitle}</p>
              )}
            </div>
            {headerAction && <div className="shrink-0">{headerAction}</div>}
          </div>
        </header>

        {/* Mobile page title row */}
        <div className="flex flex-col gap-3 px-4 pt-5 sm:flex-row sm:items-center sm:justify-between md:hidden">
          <div>
            <h1 className="font-display text-[22px] font-extrabold leading-tight text-[#1E3A8A]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6 md:px-8 md:py-6">
          {children}
        </main>

        <footer className="mx-auto w-full max-w-6xl px-4 pb-6 pt-2 text-center text-[12px] text-slate-400 md:px-8 md:text-left">
          Aarogya Club · NIT Jalandhar — Changes here update the live website immediately.
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
