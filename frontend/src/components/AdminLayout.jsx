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

const NAV_ITEMS = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    to: '/admin/dashboard?tab=dashboard',
    icon: IconLayoutDashboard,
  },
  {
    key: 'alumni',
    label: 'Alumni Management',
    to: '/admin/dashboard?tab=alumni',
    icon: IconUsers,
  },
  {
    key: 'team',
    label: 'Team Management',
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
    label: 'Gallery',
    to: '/admin/dashboard?tab=gallery',
    icon: IconPhoto,
  },
   {
    key: 'links',
    label: 'Link Page',
    to: '/admin/dashboard?tab=links',
    icon: IconLink,
  },
  {
    key: 'security',
    label: 'Change password',
    to: '/admin/dashboard?tab=security',
    icon: IconKey,
  },
  {
    key: 'login-history',
    label: 'Login history',
    to: '/admin/dashboard?tab=login-history',
    icon: IconHistory,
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
      <div className="flex items-center justify-between border-b border-[#E5EAF0] px-6 py-5">
        <div>
          <p className="text-[18px] font-semibold leading-tight text-[#19378C]">
            Aarogya Admin
          </p>
          <p className="mt-0.5 text-[13px] font-normal text-[#718096]">NIT Jalandhar</p>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5EAF0] text-[#718096] transition-colors hover:border-[#19378C] hover:text-[#19378C] md:hidden"
        >
          <IconX className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Admin navigation">
        {NAV_ITEMS.map(({ key, label, to, icon: Icon }) => {
          const isActive = activeSection === key;
          return (
            <Link
              key={key}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={`flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2 text-[14px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#19378C] text-white'
                  : 'text-[#19378C] hover:bg-[#F7F9FC] hover:text-[#19378C]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[#E5EAF0] p-4">
        <Link
          to="/"
          className="flex min-h-[38px] w-full items-center justify-between rounded-xl border border-[#E5EAF0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#19378C] transition-colors hover:border-[#19378C] hover:text-[#19378C]"
        >
          <span>Public Website</span>
          <IconExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>

        <Link
          to="/alumni/register"
          className="flex min-h-[38px] w-full items-center justify-between rounded-xl border border-[#E5EAF0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#19378C] transition-colors hover:border-[#19378C] hover:text-[#19378C]"
        >
          <span className="inline-flex items-center gap-2">
            <IconUserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Alumni Registration
          </span>
          <IconExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={onSignOut}
          className="flex min-h-[38px] w-full items-center justify-center gap-2 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3.5 py-2 text-[13px] font-medium text-[#19378C] transition-colors hover:border-[#19378C] hover:bg-white"
        >
          <IconLogout className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9FC] font-Registan text-[#19378C]">
      {/* Fixed Desktop Sidebar */}
      <aside
        aria-label="Admin sidebar"
        className="hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:flex md:w-64 md:flex-col md:border-r md:border-[#E5EAF0] md:bg-white"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E5EAF0] bg-white px-4 py-3 md:hidden">
        <div>
          <p className="text-[18px] font-semibold leading-tight text-[#19378C]">
            Aarogya Admin
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open admin menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5EAF0] bg-white text-[#19378C]"
        >
          <IconMenu2 className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            aria-label="Mobile admin navigation"
            className="h-full w-64 border-r border-[#E5EAF0] bg-white"
            onClick={(event) => event.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex min-h-screen flex-col md:pl-64">
        <header className="border-b border-[#E5EAF0] bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[#19378C]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-[14px] font-normal text-[#718096]">{subtitle}</p>
              )}
            </div>
            {headerAction}
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
