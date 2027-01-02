import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  IconCheck,
  IconChevronDown,
  IconClock,
  IconDownload,
  IconEdit,
  IconEye,
  IconEyeOff,
  IconPlus,
  IconSearch,
  IconStar,
  IconTrash,
  IconUserCheck,
  IconUsers,
  IconX,
} from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import { useToast } from '../context/ToastContext';
import { AdminActionButton, AdminRowActionMenu } from '../components/AdminActionButton';
import AdminConfirmModal from '../components/AdminConfirmModal';
import AdminLayout from '../components/AdminLayout';
import AlumniAdminFormModal from '../components/AlumniAdminFormModal';
import { AlumniPortrait } from '../components/AlumniShared';
import GalleryAdminSection from '../components/GalleryAdminSection';
import LinkAdminSection from '../components/LinkAdminSection';
import PopupAdminSection from '../components/PopupAdminSection';
import TeamAdminSection from '../components/TeamAdminSection';

const resolveTabFromParams = (searchParams) => {
  const tab = searchParams.get('tab');
  if (tab === 'team') return 'team';
  if (tab === 'gallery') return 'gallery';
  if (tab === 'popup') return 'popup';
  if (tab === 'links') return 'links';
  return 'alumni';
};

const SECTION_META = {
  alumni: {
    title: 'Alumni Network',
    subtitle: 'Review registrations, update profiles, and control public directory visibility.',
  },
  team: {
    title: 'Team Members',
    subtitle: 'Add, edit, reorder, and control visibility for Aarogya team members.',
  },
  popup: {
    title: 'Website Popup',
    subtitle: 'Publish announcement posters, messages, and registration links for visitors.',
  },
  gallery: {
    title: 'Event Gallery',
    subtitle: 'Upload event photographs directly to Cloudinary for the public Gallery page.',
  },
  links: {
    title: 'Link Page',
    subtitle: 'Manage and reorder quick-access buttons shown on the public /links page.',
  },
};

const STATUS_BADGE = {
  approved: 'border-emerald-200 bg-[#ECFDF5] text-[#15803D]',
  pending: 'border-amber-200 bg-[#FFFBEB] text-amber-800',
  rejected: 'border-rose-200 bg-[#FFF1F2] text-[#E11D48]',
};

const AlumniAdmin = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => resolveTabFromParams(searchParams));
  const token = localStorage.getItem('adminToken');

  const [alumniList, setAlumniList] = useState([]);
  const [summary, setSummary] = useState({ total: 0, pending: 0, approved: 0, hidden: 0 });
  const [filters, setFilters] = useState(() => ({
    status: searchParams.get('status') || '',
    search: '',
    visibility: searchParams.get('visibility') || '',
  }));
  const [loading, setLoading] = useState(true);
  const [importingSite, setImportingSite] = useState(false);
  const [busyId, setBusyId] = useState('');

  const [editorItem, setEditorItem] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [teamAddTrigger, setTeamAddTrigger] = useState(0);
  const [confirmDialog, setConfirmDialog] = useState(null);

  const handleAuthError = useCallback(() => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  }, [navigate]);

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const alumniRes = await alumniApi.adminList(token, { limit: 200 });
      setAlumniList(alumniRes.items || []);
      setSummary(alumniRes.summary || { total: 0, pending: 0, approved: 0, hidden: 0 });
    } catch (err) {
      if (err.status === 401 || err.status === 403) return handleAuthError();
      toast.error(err.message || 'Failed to load alumni admin data.');
    } finally {
      setLoading(false);
    }
  }, [token, handleAuthError, toast]);

  useEffect(() => {
    if (!token) {
      navigate('/admin');
      return;
    }
    loadAll();
  }, [token, navigate, loadAll]);

  useEffect(() => {
    setActiveTab(resolveTabFromParams(searchParams));
    setTeamAddTrigger(0);
    const urlStatus = searchParams.get('status');
    const urlVisibility = searchParams.get('visibility');
    if (urlStatus !== null || urlVisibility !== null) {
      setFilters((cur) => ({
        ...cur,
        status: urlStatus || '',
        visibility: urlVisibility || '',
      }));
    }
  }, [searchParams]);

  const executeStatusUpdate = async (item, status, reason = '') => {
    setBusyId(item._id);
    try {
      await alumniApi.adminUpdateStatus(token, item._id, status, reason);
      if (status === 'approved') {
        toast.success(`${item.fullName} marked as approved.`);
      } else {
        toast.info(`${item.fullName} marked as ${status}.`);
      }
      setConfirmDialog(null);
      await loadAll();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return handleAuthError();
      toast.error(err.message);
      setConfirmDialog(null);
    } finally {
      setBusyId('');
    }
  };

  const reviewSubmission = (item, status) => {
    if (status === 'rejected') {
      setConfirmDialog({
        mode: 'reject',
        item,
        initialValue: item.rejectionReason || '',
      });
      return;
    }
    executeStatusUpdate(item, status, '');
  };

  const toggleVisibility = async (item) => {
    setBusyId(item._id);
    try {
      await alumniApi.adminToggleVisibility(token, item._id, !item.isPublic);
      if (!item.isPublic) {
        toast.success(`${item.fullName} is now publicly visible.`);
      } else {
        toast.info(`${item.fullName} is now hidden from public views.`);
      }
      await loadAll();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return handleAuthError();
      toast.error(err.message);
    } finally {
      setBusyId('');
    }
  };

  const toggleFeatured = async (item) => {
    setBusyId(item._id);
    try {
      await alumniApi.adminToggleFeatured(token, item._id, !item.isFeatured);
      if (!item.isFeatured) {
        toast.success(`${item.fullName} marked as featured.`);
      } else {
        toast.info(`${item.fullName} removed from featured.`);
      }
      await loadAll();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return handleAuthError();
      toast.error(err.message);
    } finally {
      setBusyId('');
    }
  };

  const executeDeleteProfile = async (item) => {
    setBusyId(item._id);
    try {
      await alumniApi.adminDelete(token, item._id);
      toast.success(`${item.fullName} deleted.`);
      setConfirmDialog(null);
      await loadAll();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return handleAuthError();
      toast.error(err.message);
      setConfirmDialog(null);
    } finally {
      setBusyId('');
    }
  };

  const deleteProfile = (item) => {
    setConfirmDialog({
      mode: 'delete',
      item,
    });
  };

  const handleLoadSiteAlumni = async () => {
    setImportingSite(true);
    try {
      const res = await alumniApi.adminSeedCurrentAlumni(token);
      if (res.added > 0) toast.success(res.message || `Loaded ${res.added} site alumni.`);
      else toast.info(res.message || 'All site alumni are already in the database.');
      await loadAll();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return handleAuthError();
      toast.error(err.message || 'Failed to load site alumni.');
    } finally {
      setImportingSite(false);
    }
  };

  const filteredAlumni = alumniList.filter((item) => {
    if (filters.status && item.status !== filters.status) return false;
    if (filters.visibility === 'public' && !item.isPublic) return false;
    if (filters.visibility === 'hidden' && item.isPublic) return false;
    if (filters.visibility === 'featured' && !item.isFeatured) return false;
    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      const haystack = [item.fullName, item.currentCompany, item.currentDesignation, item.department]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const hasActiveFilters = Boolean(filters.status || filters.search || filters.visibility);

  const quickTabs = [
    {
      key: 'all',
      label: `All (${summary.total})`,
      active: !filters.status && !filters.visibility,
      onClick: () => setFilters((c) => ({ ...c, status: '', visibility: '' })),
    },
    {
      key: 'pending',
      label: `Pending (${summary.pending})`,
      active: filters.status === 'pending' && !filters.visibility,
      onClick: () => setFilters((c) => ({ ...c, status: 'pending', visibility: '' })),
    },
    {
      key: 'approved',
      label: `Approved (${summary.approved})`,
      active: filters.status === 'approved' && !filters.visibility,
      onClick: () => setFilters((c) => ({ ...c, status: 'approved', visibility: '' })),
    },
    {
      key: 'hidden',
      label: `Hidden (${summary.hidden})`,
      active: filters.visibility === 'hidden',
      onClick: () => setFilters((c) => ({ ...c, status: '', visibility: 'hidden' })),
    },
    {
      key: 'featured',
      label: 'Featured',
      active: filters.visibility === 'featured',
      onClick: () => setFilters((c) => ({ ...c, status: '', visibility: 'featured' })),
    },
  ];

  if (!token) return null;

  const meta = SECTION_META[activeTab] || SECTION_META.alumni;

  return (
    <AdminLayout
      activeSection={activeTab}
      title={meta.title}
      subtitle={meta.subtitle}
      onSignOut={handleAuthError}
      headerAction={
        activeTab === 'alumni' ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={importingSite}
              onClick={handleLoadSiteAlumni}
              className="inline-flex h-[40px] w-fit shrink-0 items-center gap-1.5 rounded-full border border-blue-200 bg-[#EFF6FF] px-4 text-[13px] font-semibold text-[#1D4ED8] transition-all hover:border-blue-300 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-55"
            >
              {importingSite ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#1D4ED8]/30 border-t-[#1D4ED8]" aria-hidden="true" />
              ) : (
                <IconDownload className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{importingSite ? 'Loading…' : 'Load Site Alumni'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditorItem(null);
                setEditorOpen(true);
              }}
              className="inline-flex h-[40px] w-fit shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-5 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(29,78,216,0.6)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_22px_-8px_rgba(29,78,216,0.7)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1D4ED8]/20"
            >
              <IconPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add Alumni Profile</span>
            </button>
          </div>
        ) : activeTab === 'team' ? (
          <button
            type="button"
            onClick={() => setTeamAddTrigger((n) => n + 1)}
            className="inline-flex h-[40px] w-fit shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-5 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(29,78,216,0.6)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_22px_-8px_rgba(29,78,216,0.7)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1D4ED8]/20"
          >
            <IconPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Team Member</span>
          </button>
        ) : null
      }
    >
      {activeTab === 'alumni' && (
        <>
          {/* Summary Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {[
              { label: 'Total Profiles', value: summary.total, Icon: IconUsers, style: 'bg-[#EFF6FF] text-[#1D4ED8] border-blue-100', valueCls: 'text-[#1E3A8A]' },
              { label: 'Pending Review', value: summary.pending, Icon: IconClock, style: 'bg-[#FFFBEB] text-amber-700 border-amber-200', valueCls: 'text-amber-700' },
              { label: 'Approved', value: summary.approved, Icon: IconUserCheck, style: 'bg-[#ECFDF5] text-[#15803D] border-emerald-200', valueCls: 'text-[#15803D]' },
              { label: 'Hidden', value: summary.hidden, Icon: IconEyeOff, style: 'bg-[#FFF1F2] text-[#E11D48] border-rose-200', valueCls: 'text-[#E11D48]' },
            ].map(({ label, value, Icon, style, valueCls }) => (
              <div
                key={label}
                className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft"
              >
                <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${style}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-slate-500">{label}</p>
                  <p className={`font-display text-[22px] font-extrabold leading-tight ${valueCls}`}>
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Search, Quick Filter Pills & Dropdowns */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-soft sm:p-5">
            {/* Quick status pill tabs */}
            <div className="mb-3.5 flex flex-wrap gap-2">
              {quickTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={tab.onClick}
                  className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-all ${
                    tab.active
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-200 hover:bg-[#EFF6FF] hover:text-[#1E3A8A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-12">
              <label className="group relative block sm:col-span-2 lg:col-span-6">
                <span className="sr-only">Search alumni</span>
                <IconSearch
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#1D4ED8]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  name="alumniSearchQuery"
                  autoComplete="off"
                  placeholder="Search by name, company, role or branch…"
                  value={filters.search}
                  onChange={(e) => setFilters((c) => ({ ...c, search: e.target.value }))}
                  className="h-[42px] w-full appearance-none rounded-2xl border border-slate-200 bg-slate-50/60 pl-10 pr-9 text-[13.5px] text-slate-900 placeholder:text-slate-400 transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D4ED8]/10 [&::-webkit-search-cancel-button]:hidden"
                />
                {filters.search && (
                  <button
                    type="button"
                    onClick={() => setFilters((c) => ({ ...c, search: '' }))}
                    aria-label="Clear search query"
                    className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <IconX className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </label>

              <div className="group relative lg:col-span-3">
                <select
                  aria-label="Filter by status"
                  value={filters.status}
                  onChange={(e) => setFilters((c) => ({ ...c, status: e.target.value }))}
                  className={`h-[42px] w-full cursor-pointer appearance-none rounded-2xl border border-slate-200 bg-slate-50/60 pl-3.5 pr-9 text-[13.5px] transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D4ED8]/10 ${
                    filters.status ? 'font-semibold text-[#1E3A8A]' : 'text-slate-500'
                  }`}
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending ({summary.pending})</option>
                  <option value="approved">Approved ({summary.approved})</option>
                  <option value="rejected">Rejected ({summary.rejected ?? 0})</option>
                </select>
                <IconChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 group-focus-within:text-[#1D4ED8]"
                  aria-hidden="true"
                />
              </div>

              <div className="group relative lg:col-span-3">
                <select
                  aria-label="Filter by visibility"
                  value={filters.visibility}
                  onChange={(e) => setFilters((c) => ({ ...c, visibility: e.target.value }))}
                  className={`h-[42px] w-full cursor-pointer appearance-none rounded-2xl border border-slate-200 bg-slate-50/60 pl-3.5 pr-9 text-[13.5px] transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D4ED8]/10 ${
                    filters.visibility ? 'font-semibold text-[#1E3A8A]' : 'text-slate-500'
                  }`}
                >
                  <option value="">All Visibility</option>
                  <option value="public">Publicly Visible</option>
                  <option value="hidden">Hidden</option>
                  <option value="featured">Featured Only</option>
                </select>
                <IconChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 group-focus-within:text-[#1D4ED8]"
                  aria-hidden="true"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <p className="text-[12.5px] text-slate-500">
                  Showing <span className="font-semibold text-[#1E3A8A]">{filteredAlumni.length}</span> matching{' '}
                  {filteredAlumni.length === 1 ? 'profile' : 'profiles'}
                </p>
                <button
                  type="button"
                  onClick={() => setFilters({ status: '', search: '', visibility: '' })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[12.5px] font-semibold text-[#1E3A8A] transition-colors hover:border-blue-200 hover:bg-[#EFF6FF]"
                >
                  <IconX className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Alumni Table with Clear Status Pills */}
          {loading ? (
            <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center text-[14px] text-slate-500 shadow-soft">
              <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-blue-200 border-t-[#1D4ED8]" />
              Loading alumni records…
            </div>
          ) : filteredAlumni.length === 0 ? (
            <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center shadow-soft">
              <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8]">
                <IconUsers className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="font-display text-[16px] font-bold text-[#1E3A8A]">
                {summary.total === 0 ? 'No alumni loaded in database yet.' : 'No alumni records match these filters.'}
              </p>
              <p className="mt-1 text-[13px] text-slate-500">
                {summary.total === 0
                  ? 'Click below to import all 14 alumni currently shown on the website.'
                  : 'Public registrations and manually added alumni profiles appear here.'}
              </p>
              {summary.total === 0 && (
                <button
                  type="button"
                  disabled={importingSite}
                  onClick={handleLoadSiteAlumni}
                  className="mt-4 inline-flex h-[40px] items-center gap-2 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-5 text-[13.5px] font-semibold text-white shadow-sm transition-all hover:opacity-95 disabled:opacity-55"
                >
                  <IconDownload className="h-4 w-4" aria-hidden="true" />
                  <span>{importingSite ? 'Loading…' : 'Load All 14 Site Alumni'}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead className="border-b border-slate-200/80 bg-[#F8FBFF]">
                    <tr>
                      <th scope="col" className="px-4 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 sm:px-5">
                        Alumnus
                      </th>
                      <th scope="col" className="hidden px-4 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 md:table-cell">
                        Role / Company
                      </th>
                      <th scope="col" className="px-4 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500">
                        Status
                      </th>
                      <th scope="col" className="px-4 py-3 text-right text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 sm:px-5">
                        Manage
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAlumni.map((item, index) => {
                      const isBusy = busyId === item._id;
                      const menuItems = [
                        ...(item.status !== 'approved'
                          ? [
                              {
                                key: 'approve',
                                label: 'Approve',
                                variant: 'approve',
                                title: 'Approve alumnus for public directory',
                                icon: <IconCheck className="h-4 w-4 shrink-0" aria-hidden="true" />,
                                onClick: () => reviewSubmission(item, 'approved'),
                              },
                            ]
                          : []),
                        ...(item.status === 'pending'
                          ? [
                              {
                                key: 'reject',
                                label: 'Reject',
                                variant: 'reject',
                                title: 'Reject alumni submission',
                                icon: <IconX className="h-4 w-4 shrink-0" aria-hidden="true" />,
                                onClick: () => reviewSubmission(item, 'rejected'),
                              },
                            ]
                          : []),
                        {
                          key: 'edit',
                          label: 'Edit Profile',
                          variant: 'edit',
                          title: 'Edit alumni profile',
                          icon: <IconEdit className="h-4 w-4 shrink-0" aria-hidden="true" />,
                          onClick: () => {
                            setEditorItem(item);
                            setEditorOpen(true);
                          },
                        },
                        {
                          key: 'visibility',
                          label: item.isPublic ? 'Hide from site' : 'Show on site',
                          variant: item.isPublic ? 'neutral' : 'hiddenState',
                          title: item.isPublic
                            ? 'Hide profile from public directory'
                            : 'Make profile visible on public directory',
                          icon: item.isPublic ? (
                            <IconEyeOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                          ) : (
                            <IconEye className="h-4 w-4 shrink-0" aria-hidden="true" />
                          ),
                          onClick: () => toggleVisibility(item),
                        },
                        {
                          key: 'feature',
                          label: item.isFeatured ? 'Unfeature' : 'Feature',
                          variant: item.isFeatured ? 'featured' : 'neutral',
                          title: item.isFeatured
                            ? 'Remove featured highlight'
                            : 'Highlight alumnus as featured',
                          icon: (
                            <IconStar
                              className={`h-4 w-4 shrink-0 ${
                                item.isFeatured ? 'text-amber-600' : 'text-slate-600'
                              }`}
                              fill={item.isFeatured ? '#D97706' : 'none'}
                              aria-hidden="true"
                            />
                          ),
                          onClick: () => toggleFeatured(item),
                        },
                        {
                          key: 'delete',
                          label: 'Delete',
                          variant: 'danger',
                          title: 'Delete alumni profile permanently',
                          icon: <IconTrash className="h-4 w-4 shrink-0" aria-hidden="true" />,
                          onClick: () => deleteProfile(item),
                        },
                      ];

                      const statusLabel =
                        item.status === 'approved'
                          ? 'Approved'
                          : item.status === 'rejected'
                          ? 'Rejected'
                          : 'Pending';

                      return (
                        <tr
                          key={item._id}
                          className="transition-colors hover:bg-[#EFF6FF]/45"
                        >
                          <td className="px-4 py-3.5 align-middle sm:px-5">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-[#EFF6FF]">
                                <AlumniPortrait
                                  src={item.profileImage}
                                  alt={item.fullName}
                                  className="h-full w-full"
                                  textClassName="text-[13px]"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-display text-[14.5px] font-bold text-[#1E3A8A]">
                                  {item.fullName}
                                </p>
                                <p className="truncate text-[12px] text-slate-500">
                                  {[
                                    item.graduationYear ? `Batch ${item.graduationYear}` : '',
                                    item.department || '',
                                  ]
                                    .filter(Boolean)
                                    .join(' · ') || item.currentCompany || 'Alumni Profile'}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="hidden px-4 py-3.5 align-middle md:table-cell">
                            <p className="text-[13.5px] font-medium text-slate-700">
                              {item.currentCompany || '—'}
                            </p>
                            {item.currentDesignation && (
                              <p className="text-[12px] text-slate-400">
                                {item.currentDesignation}
                              </p>
                            )}
                          </td>

                          <td className="px-4 py-3.5 align-middle">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold ${
                                  STATUS_BADGE[item.status] || STATUS_BADGE.pending
                                }`}
                              >
                                {statusLabel}
                              </span>
                              {!item.isPublic && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                                  <IconEyeOff className="h-3 w-3" aria-hidden="true" />
                                  Hidden
                                </span>
                              )}
                              {item.isFeatured && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                  <IconStar className="h-3 w-3" fill="#D97706" aria-hidden="true" />
                                  Featured
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3.5 text-right align-middle sm:px-5">
                            {/* Desktop pill buttons */}
                            <div className="hidden xl:inline-flex xl:flex-nowrap xl:items-center xl:justify-end xl:gap-1.5">
                              {item.status !== 'approved' && (
                                <AdminActionButton
                                  variant="approve"
                                  disabled={isBusy}
                                  title="Approve alumnus for public directory"
                                  onClick={() => reviewSubmission(item, 'approved')}
                                >
                                  <IconCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>Approve</span>
                                </AdminActionButton>
                              )}
                              {item.status === 'pending' && (
                                <AdminActionButton
                                  variant="reject"
                                  disabled={isBusy}
                                  title="Reject alumni submission"
                                  onClick={() => reviewSubmission(item, 'rejected')}
                                >
                                  <IconX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>Reject</span>
                                </AdminActionButton>
                              )}
                              <AdminActionButton
                                variant="edit"
                                disabled={isBusy}
                                title="Edit alumni profile"
                                onClick={() => {
                                  setEditorItem(item);
                                  setEditorOpen(true);
                                }}
                              >
                                <IconEdit className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>Edit</span>
                              </AdminActionButton>
                              <AdminActionButton
                                variant={item.isPublic ? 'neutral' : 'hiddenState'}
                                disabled={isBusy}
                                title={
                                  item.isPublic
                                    ? 'Hide profile from public directory'
                                    : 'Make profile visible on public directory'
                                }
                                onClick={() => toggleVisibility(item)}
                              >
                                {item.isPublic ? (
                                  <IconEyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                ) : (
                                  <IconEye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                )}
                                <span>{item.isPublic ? 'Hide' : 'Show'}</span>
                              </AdminActionButton>
                              <AdminActionButton
                                variant={item.isFeatured ? 'featured' : 'neutral'}
                                disabled={isBusy}
                                title={
                                  item.isFeatured
                                    ? 'Remove featured highlight'
                                    : 'Feature alumnus'
                                }
                                onClick={() => toggleFeatured(item)}
                              >
                                <IconStar
                                  className={`h-3.5 w-3.5 shrink-0 ${
                                    item.isFeatured ? 'text-amber-600' : 'text-slate-600'
                                  }`}
                                  fill={item.isFeatured ? '#D97706' : 'none'}
                                  aria-hidden="true"
                                />
                                <span>{item.isFeatured ? 'Featured' : 'Feature'}</span>
                              </AdminActionButton>
                              <AdminActionButton
                                variant="danger"
                                disabled={isBusy}
                                title="Delete alumni profile permanently"
                                onClick={() => deleteProfile(item)}
                              >
                                <IconTrash className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              </AdminActionButton>
                            </div>

                            {/* Compact menu on smaller screens */}
                            <AdminRowActionMenu
                              items={menuItems}
                              disabled={isBusy}
                              label={`Manage actions for ${item.fullName}`}
                              openUpward={
                                filteredAlumni.length > 2 && index >= filteredAlumni.length - 2
                              }
                              className="xl:hidden"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === 'team' && (
        <TeamAdminSection
          token={token}
          onAuthError={handleAuthError}
          addTrigger={teamAddTrigger}
        />
      )}

      {activeTab === 'gallery' && (
        <GalleryAdminSection token={token} onAuthError={handleAuthError} />
      )}

      {activeTab === 'popup' && (
        <PopupAdminSection token={token} onAuthError={handleAuthError} />
      )}

      {activeTab === 'links' && (
        <LinkAdminSection token={token} onAuthError={handleAuthError} />
      )}

      <AdminConfirmModal
        open={Boolean(confirmDialog)}
        tone="danger"
        loading={Boolean(confirmDialog?.item && busyId === confirmDialog.item._id)}
        title={
          confirmDialog?.mode === 'reject'
            ? 'Reject Alumni Submission'
            : 'Delete Alumni Profile'
        }
        description={
          confirmDialog?.mode === 'reject'
            ? `Reject ${confirmDialog?.item?.fullName || 'this profile'} from the public directory?`
            : `Delete ${confirmDialog?.item?.fullName || 'this profile'} permanently? This cannot be undone.`
        }
        confirmLabel={confirmDialog?.mode === 'reject' ? 'Reject' : 'Delete'}
        withInput={confirmDialog?.mode === 'reject'}
        inputLabel="Rejection note (optional)"
        inputPlaceholder="Add a brief note for internal reference…"
        initialValue={confirmDialog?.initialValue || ''}
        onCancel={() => setConfirmDialog(null)}
        onConfirm={(note) => {
          if (!confirmDialog?.item) return;
          if (confirmDialog.mode === 'reject') {
            executeStatusUpdate(confirmDialog.item, 'rejected', note);
          } else {
            executeDeleteProfile(confirmDialog.item);
          }
        }}
      />

      {editorOpen && (
        <AlumniAdminFormModal
          token={token}
          item={editorItem}
          existingCompanies={Array.from(
            new Set(
              [
                'Siemens Energy India Limited',
                'Hindustan Petroleum Corporation Limited',
                'Accenture',
                'Reliance Industries Limited',
                'Amazon',
                'Jindal Stainless',
                'Sun Pharma',
                ...alumniList.map((a) => String(a.currentCompany || '').trim()).filter(Boolean),
              ]
            )
          ).sort((a, b) => a.localeCompare(b))}
          onClose={() => {
            setEditorOpen(false);
            setEditorItem(null);
          }}
          onSaved={async (msg) => {
            setEditorOpen(false);
            setEditorItem(null);
            toast.success(msg);
            await loadAll();
          }}
          onAuthError={handleAuthError}
        />
      )}
    </AdminLayout>
  );
};

export default AlumniAdmin;
