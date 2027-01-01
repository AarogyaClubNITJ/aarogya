import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  IconCheck,
  IconChevronDown,
  IconEdit,
  IconEye,
  IconEyeOff,
  IconPlus,
  IconSearch,
  IconStar,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import { AdminActionButton, AdminRowActionMenu } from '../components/AdminActionButton';
import AdminConfirmModal from '../components/AdminConfirmModal';
import AdminLayout from '../components/AdminLayout';
import AlumniAdminFormModal from '../components/AlumniAdminFormModal';
import GalleryAdminSection from '../components/GalleryAdminSection';
import LinkAdminSection from '../components/LinkAdminSection';
import PopupAdminSection from '../components/PopupAdminSection';

const resolveTabFromParams = (searchParams) => {
  const tab = searchParams.get('tab');
  if (tab === 'gallery') return 'gallery';
  if (tab === 'popup') return 'popup';
  if (tab === 'links') return 'links';
  return 'alumni';
};

const SECTION_META = {
  alumni: {
    title: 'Alumni Management',
    subtitle: 'Review registrations, update profiles, and control public directory visibility.',
  },
  popup: {
    title: 'Website Popup',
    subtitle: 'Manage announcement posters, messages, and links displayed to website visitors.',
  },
  gallery: {
    title: 'Gallery Upload',
    subtitle: 'Upload event photographs directly to Cloudinary for the public Gallery page.',
  },
  links: {
    title: 'Link Page',
    subtitle: 'Manage the buttons shown on the public Aarogya link page.',
  },
};

const AlumniAdmin = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => resolveTabFromParams(searchParams));
  const token = localStorage.getItem('adminToken');

  const [alumniList, setAlumniList] = useState([]);
  const [summary, setSummary] = useState({ total: 0, pending: 0, approved: 0, hidden: 0 });
  const [filters, setFilters] = useState({ status: '', search: '', visibility: '' });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState({ error: '', message: '' });

  const [editorItem, setEditorItem] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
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
      setNotice({ error: err.message || 'Failed to load alumni admin data.', message: '' });
    } finally {
      setLoading(false);
    }
  }, [token, handleAuthError]);

  useEffect(() => {
    if (!token) {
      navigate('/admin');
      return;
    }
    loadAll();
  }, [token, navigate, loadAll]);

  useEffect(() => {
    setActiveTab(resolveTabFromParams(searchParams));
  }, [searchParams]);

  const executeStatusUpdate = async (item, status, reason = '') => {
    setBusyId(item._id);
    setNotice({ error: '', message: '' });
    try {
      await alumniApi.adminUpdateStatus(token, item._id, status, reason);
      setNotice({ error: '', message: `${item.fullName} marked as ${status}.` });
      setConfirmDialog(null);
      await loadAll();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return handleAuthError();
      setNotice({ error: err.message, message: '' });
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
      setNotice({
        error: '',
        message: `${item.fullName} is now ${!item.isPublic ? 'publicly visible' : 'hidden from public views'}.`,
      });
      await loadAll();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return handleAuthError();
      setNotice({ error: err.message, message: '' });
    } finally {
      setBusyId('');
    }
  };

  const toggleFeatured = async (item) => {
    setBusyId(item._id);
    try {
      await alumniApi.adminToggleFeatured(token, item._id, !item.isFeatured);
      setNotice({
        error: '',
        message: `${item.fullName} ${!item.isFeatured ? 'marked as featured' : 'removed from featured'}.`,
      });
      await loadAll();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return handleAuthError();
      setNotice({ error: err.message, message: '' });
    } finally {
      setBusyId('');
    }
  };

  const executeDeleteProfile = async (item) => {
    setBusyId(item._id);
    try {
      await alumniApi.adminDelete(token, item._id);
      setNotice({ error: '', message: `${item.fullName} deleted.` });
      setConfirmDialog(null);
      await loadAll();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return handleAuthError();
      setNotice({ error: err.message, message: '' });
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

  const filteredAlumni = alumniList.filter((item) => {
    if (filters.status && item.status !== filters.status) return false;
    if (filters.visibility === 'public' && !item.isPublic) return false;
    if (filters.visibility === 'hidden' && item.isPublic) return false;
    if (filters.visibility === 'featured' && !item.isFeatured) return false;
    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      const haystack = [item.fullName, item.currentCompany]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const hasActiveFilters = Boolean(filters.status || filters.search || filters.visibility);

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
          <button
            type="button"
            onClick={() => {
              setEditorItem(null);
              setEditorOpen(true);
            }}
            className="inline-flex h-[38px] w-fit shrink-0 items-center gap-1.5 rounded-[8px] bg-[#12345A] px-3.5 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#1D456D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12345A]/30 focus-visible:ring-offset-1"
          >
            <IconPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add Alumni Profile</span>
          </button>
        ) : null
      }
    >
      {activeTab === 'alumni' && (
        <>
          {/* Summary Strip */}
          <div className="grid grid-cols-2 divide-y divide-[#E5EAF0] rounded-[10px] border border-[#E5EAF0] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {[
              ['Total Profiles', summary.total],
              ['Pending Review', summary.pending],
              ['Approved', summary.approved],
              ['Hidden', summary.hidden],
            ].map(([label, value]) => (
              <div key={label} className="px-4 py-3.5 sm:px-5">
                <p className="text-[13px] font-normal text-[#718096]">{label}</p>
                <p className="mt-0.5 text-[18px] font-semibold text-[#12345A]">{value}</p>
              </div>
            ))}
          </div>

          {notice.error && (
            <div role="alert" className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
              {notice.error}
            </div>
          )}
          {notice.message && (
            <div role="status" className="rounded-[6px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
              {notice.message}
            </div>
          )}

          {/* Minimal Search & Filters */}
          <div className="rounded-[10px] border border-[#E5EAF0] bg-white p-3.5 sm:p-5">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-12">
              <label className="group relative block sm:col-span-2 lg:col-span-6">
                <span className="sr-only">Search alumni</span>
                <IconSearch
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096] transition-colors group-focus-within:text-[#12345A]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  name="alumniSearchQuery"
                  autoComplete="off"
                  placeholder="Search by name or current company"
                  value={filters.search}
                  onChange={(e) => setFilters((c) => ({ ...c, search: e.target.value }))}
                  className="h-[40px] w-full appearance-none rounded-[6px] border border-[#E5EAF0] bg-white pl-10 pr-9 text-[14px] font-normal text-[#172B45] placeholder:text-[#718096] transition-colors hover:border-[#1D456D]/50 focus:border-[#12345A] focus:outline-none focus:ring-2 focus:ring-[#12345A]/15 sm:h-[42px] [&::-webkit-search-cancel-button]:hidden"
                />
                {filters.search && (
                  <button
                    type="button"
                    onClick={() => setFilters((c) => ({ ...c, search: '' }))}
                    aria-label="Clear search query"
                    className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-[#718096] hover:text-[#12345A]"
                  >
                    <IconX className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </label>

              <div className="group relative lg:col-span-3">
                <select
                  aria-label="Filter by status"
                  value={filters.status}
                  onChange={(e) => setFilters((c) => ({ ...c, status: e.target.value }))}
                  className={`h-[40px] w-full cursor-pointer appearance-none rounded-[6px] border border-[#E5EAF0] bg-white pl-3.5 pr-9 text-[14px] transition-colors hover:border-[#1D456D]/50 focus:border-[#12345A] focus:outline-none focus:ring-2 focus:ring-[#12345A]/15 sm:h-[42px] ${
                    filters.status ? 'font-medium text-[#172B45]' : 'font-normal text-[#718096]'
                  }`}
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending ({summary.pending})</option>
                  <option value="approved">Approved ({summary.approved})</option>
                  <option value="rejected">Rejected ({summary.rejected ?? 0})</option>
                </select>
                <IconChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096] group-focus-within:text-[#12345A]"
                  aria-hidden="true"
                />
              </div>

              <div className="group relative lg:col-span-3">
                <select
                  aria-label="Filter by visibility"
                  value={filters.visibility}
                  onChange={(e) => setFilters((c) => ({ ...c, visibility: e.target.value }))}
                  className={`h-[40px] w-full cursor-pointer appearance-none rounded-[6px] border border-[#E5EAF0] bg-white pl-3.5 pr-9 text-[14px] transition-colors hover:border-[#1D456D]/50 focus:border-[#12345A] focus:outline-none focus:ring-2 focus:ring-[#12345A]/15 sm:h-[42px] ${
                    filters.visibility ? 'font-medium text-[#172B45]' : 'font-normal text-[#718096]'
                  }`}
                >
                  <option value="">All Visibility</option>
                  <option value="public">Publicly Visible</option>
                  <option value="hidden">Hidden</option>
                  <option value="featured">Featured Only</option>
                </select>
                <IconChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096] group-focus-within:text-[#12345A]"
                  aria-hidden="true"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5EAF0] pt-3">
                <p className="text-[13px] font-normal text-[#718096]">
                  Showing {filteredAlumni.length} matching {filteredAlumni.length === 1 ? 'profile' : 'profiles'}
                </p>
                <button
                  type="button"
                  onClick={() => setFilters({ status: '', search: '', visibility: '' })}
                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#E5EAF0] bg-[#F7F9FC] px-3 py-1.5 text-[13px] font-medium text-[#12345A] transition-colors hover:border-[#1D456D] hover:bg-white"
                >
                  <IconX className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Minimal 3-Column Tabular View: Name, Current Company, Manage */}
          {loading ? (
            <div className="rounded-[10px] border border-[#E5EAF0] bg-white p-8 text-center text-[14px] text-[#718096]">
              Loading alumni records…
            </div>
          ) : filteredAlumni.length === 0 ? (
            <div className="rounded-[10px] border border-[#E5EAF0] bg-white p-8 text-center">
              <p className="text-[14px] font-medium text-[#172B45]">
                No alumni records match these filters.
              </p>
              <p className="mt-1 text-[13px] font-normal text-[#718096]">
                Public registrations and manually added alumni profiles appear here.
              </p>
            </div>
          ) : (
            <div className="rounded-[10px] border border-[#E2E8F0] bg-white">
              <table className="w-full border-collapse text-left">
                <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC]">
                  <tr>
                    <th scope="col" className="px-3.5 py-3 text-[13px] font-medium text-[#718096] sm:px-5">
                      Name
                    </th>
                    <th scope="col" className="px-3.5 py-3 text-[13px] font-medium text-[#718096] sm:px-5">
                      Current Company
                    </th>
                    <th scope="col" className="px-3.5 py-3 text-right text-[13px] font-medium text-[#718096] sm:px-5">
                      Manage
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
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
                        label: 'Edit',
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
                        label: item.isPublic ? 'Hide' : 'Show',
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
                              item.isFeatured ? 'text-[#B89B62]' : 'text-[#24364B]'
                            }`}
                            fill={item.isFeatured ? '#B89B62' : 'none'}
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

                    return (
                      <tr
                        key={item._id}
                        className="transition-colors hover:bg-[#F7F9FC]/70"
                      >
                        <td className="px-3.5 py-3 align-middle text-[14px] font-semibold text-[#24364B] sm:px-5">
                          {item.fullName}
                        </td>

                        <td className="px-3.5 py-3 align-middle text-[14px] font-normal text-[#718096] sm:px-5">
                          {item.currentCompany || '—'}
                        </td>

                        <td className="whitespace-nowrap px-3.5 py-3 text-right align-middle sm:px-5">
                          {/* Compact horizontal action row with labels on desktop */}
                          <div className="hidden lg:inline-flex lg:flex-nowrap lg:items-center lg:justify-end lg:gap-1 xl:gap-1.5">
                            {item.status !== 'approved' && (
                              <AdminActionButton
                                variant="approve"
                                disabled={isBusy}
                                title="Approve alumnus for public directory"
                                onClick={() => reviewSubmission(item, 'approved')}
                              >
                                <IconCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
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
                                <IconX className="h-4 w-4 shrink-0" aria-hidden="true" />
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
                              <IconEdit className="h-4 w-4 shrink-0" aria-hidden="true" />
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
                              className="min-w-[78px]"
                            >
                              {item.isPublic ? (
                                <IconEyeOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                              ) : (
                                <IconEye className="h-4 w-4 shrink-0" aria-hidden="true" />
                              )}
                              <span>{item.isPublic ? 'Hide' : 'Show'}</span>
                            </AdminActionButton>
                            <AdminActionButton
                              variant={item.isFeatured ? 'featured' : 'neutral'}
                              disabled={isBusy}
                              title={
                                item.isFeatured
                                  ? 'Unfeature (remove highlight)'
                                  : 'Feature alumnus'
                              }
                              onClick={() => toggleFeatured(item)}
                              className="min-w-[104px]"
                            >
                              <IconStar
                                className={`h-4 w-4 shrink-0 ${
                                  item.isFeatured ? 'text-[#B89B62]' : 'text-[#24364B]'
                                }`}
                                fill={item.isFeatured ? '#B89B62' : 'none'}
                                aria-hidden="true"
                              />
                              <span>{item.isFeatured ? 'Unfeature' : 'Feature'}</span>
                            </AdminActionButton>
                            <AdminActionButton
                              variant="danger"
                              disabled={isBusy}
                              title="Delete alumni profile permanently"
                              onClick={() => deleteProfile(item)}
                            >
                              <IconTrash className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>Delete</span>
                            </AdminActionButton>
                          </div>

                          {/* Compact icon menu on mobile & tablet */}
                          <AdminRowActionMenu
                            items={menuItems}
                            disabled={isBusy}
                            label={`Manage actions for ${item.fullName}`}
                            openUpward={
                              filteredAlumni.length > 2 && index >= filteredAlumni.length - 2
                            }
                            className="lg:hidden"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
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
          onClose={() => {
            setEditorOpen(false);
            setEditorItem(null);
          }}
          onSaved={async (msg) => {
            setEditorOpen(false);
            setEditorItem(null);
            setNotice({ error: '', message: msg });
            await loadAll();
          }}
          onAuthError={handleAuthError}
        />
      )}
    </AdminLayout>
  );
};

export default AlumniAdmin;
