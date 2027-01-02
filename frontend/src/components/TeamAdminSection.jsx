import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  IconArrowDown,
  IconArrowUp,
  IconChevronDown,
  IconEdit,
  IconEye,
  IconEyeOff,
  IconSearch,
  IconTrash,
  IconUsersGroup,
  IconX,
} from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import { useToast } from '../context/ToastContext';
import { AdminActionButton, AdminRowActionMenu } from './AdminActionButton';
import AdminConfirmModal from './AdminConfirmModal';
import TeamAdminFormModal from './TeamAdminFormModal';

const ROLE_FILTER_OPTIONS = [
  { label: 'All Roles', value: '' },
  { label: 'Student Coordinator', value: 'Student Coordinator' },
  { label: 'Mentor', value: 'Mentor' },
  { label: 'Technical', value: 'Technical' },
  { label: 'Outreach', value: 'Outreach' },
  { label: 'Management', value: 'Management' },
  { label: 'Design', value: 'Design' },
  { label: 'Social Media', value: 'Social Media' },
  { label: 'Content', value: 'Content' },
];

const TeamAdminSection = ({ token, onAuthError, addTrigger = 0 }) => {
  const toast = useToast();
  const [members, setMembers] = useState([]);
  const [summary, setSummary] = useState({ total: 0, public: 0, hidden: 0 });
  const [filters, setFilters] = useState({ search: '', role: '', visibility: '' });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [lastMoved, setLastMoved] = useState(null);
  const movedTimerRef = useRef(null);
  const lastAddTriggerRef = useRef(addTrigger);

  const [editorItem, setEditorItem] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const loadTeam = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await alumniApi.adminListTeam(token);
      setMembers(res.items || []);
      setSummary(res.summary || { total: 0, public: 0, hidden: 0 });
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      toast.error(err.message || 'Failed to load team members.');
    } finally {
      setLoading(false);
    }
  }, [token, onAuthError, toast]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  useEffect(() => {
    return () => {
      if (movedTimerRef.current) clearTimeout(movedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (addTrigger > lastAddTriggerRef.current) {
      setEditorItem(null);
      setEditorOpen(true);
    }
    lastAddTriggerRef.current = addTrigger;
  }, [addTrigger]);

  const toggleVisibility = async (item) => {
    setBusyId(item._id);
    try {
      await alumniApi.adminToggleTeamVisibility(token, item._id, !item.isPublic);
      if (!item.isPublic) {
        toast.success(`${item.name} is now visible on the team page.`);
      } else {
        toast.info(`${item.name} is now hidden from the team page.`);
      }
      await loadTeam();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      toast.error(err.message);
    } finally {
      setBusyId('');
    }
  };

  const moveMember = async (item, direction) => {
    const currentIndex = members.findIndex((m) => m._id === item._id);
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (currentIndex === -1 || targetIndex < 0 || targetIndex >= members.length) return;

    const previousMembers = members;
    const nextMembers = [...members];
    [nextMembers[currentIndex], nextMembers[targetIndex]] = [
      nextMembers[targetIndex],
      nextMembers[currentIndex],
    ];

    setMembers(nextMembers);
    setLastMoved({ id: item._id, direction });
    if (movedTimerRef.current) clearTimeout(movedTimerRef.current);
    movedTimerRef.current = setTimeout(() => {
      setLastMoved(null);
    }, 650);

    setBusyId(item._id);
    try {
      await alumniApi.adminMoveTeamMember(token, item._id, direction);
    } catch (err) {
      setMembers(previousMembers);
      setLastMoved(null);
      if (err.status === 401 || err.status === 403) return onAuthError();
      toast.error(err.message || 'Unable to reorder member.');
    } finally {
      setBusyId('');
    }
  };

  const deleteMember = async () => {
    if (!pendingDelete) return;
    setBusyId(pendingDelete._id);
    try {
      await alumniApi.adminDeleteTeamMember(token, pendingDelete._id);
      toast.success(`${pendingDelete.name} deleted.`);
      setPendingDelete(null);
      await loadTeam();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      toast.error(err.message);
      setPendingDelete(null);
    } finally {
      setBusyId('');
    }
  };

  const filteredMembers = members.filter((item) => {
    if (filters.visibility === 'public' && !item.isPublic) return false;
    if (filters.visibility === 'hidden' && item.isPublic) return false;
    if (filters.role && !item.position.toLowerCase().includes(filters.role.toLowerCase())) {
      return false;
    }
    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      const haystack = `${item.name || ''} ${item.position || ''}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const hasActiveFilters = Boolean(filters.search || filters.role || filters.visibility);

  return (
    <>
      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Total Members', value: summary.total, Icon: IconUsersGroup, style: 'bg-[#EFF6FF] text-[#1D4ED8] border-blue-100', valueCls: 'text-[#1E3A8A]' },
          { label: 'Visible on Site', value: summary.public, Icon: IconEye, style: 'bg-[#ECFDF5] text-[#15803D] border-emerald-200', valueCls: 'text-[#15803D]' },
          { label: 'Hidden', value: summary.hidden, Icon: IconEyeOff, style: 'bg-[#FFF1F2] text-[#E11D48] border-rose-200', valueCls: 'text-[#E11D48]' },
        ].map(({ label, value, Icon, style, valueCls }) => (
          <div
            key={label}
            className="flex flex-col gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:gap-3.5"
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

      {/* Search & Filters */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-soft sm:p-5">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-12">
          <label className="group relative block sm:col-span-2 lg:col-span-6">
            <span className="sr-only">Search team members</span>
            <IconSearch
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#1D4ED8]"
              aria-hidden="true"
            />
            <input
              type="search"
              name="teamSearchQuery"
              autoComplete="off"
              placeholder="Search by name or position…"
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
              aria-label="Filter by role"
              value={filters.role}
              onChange={(e) => setFilters((c) => ({ ...c, role: e.target.value }))}
              className={`h-[42px] w-full cursor-pointer appearance-none rounded-2xl border border-slate-200 bg-slate-50/60 pl-3.5 pr-9 text-[13.5px] transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D4ED8]/10 ${
                filters.role ? 'font-semibold text-[#1E3A8A]' : 'text-slate-500'
              }`}
            >
              {ROLE_FILTER_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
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
              Showing <span className="font-semibold text-[#1E3A8A]">{filteredMembers.length}</span> matching{' '}
              {filteredMembers.length === 1 ? 'member' : 'members'} ·{' '}
              <span className="text-slate-400">Clear filters to reorder</span>
            </p>
            <button
              type="button"
              onClick={() => setFilters({ search: '', role: '', visibility: '' })}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[12.5px] font-semibold text-[#1E3A8A] transition-colors hover:border-blue-200 hover:bg-[#EFF6FF]"
            >
              <IconX className="h-3.5 w-3.5" aria-hidden="true" />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Team Members Table */}
      {loading ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center text-[14px] text-slate-500 shadow-soft">
          <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-blue-200 border-t-[#1D4ED8]" />
          Loading team members…
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center shadow-soft">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#1D4ED8]">
            <IconUsersGroup className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="font-display text-[16px] font-bold text-[#1E3A8A]">
            No team members match these filters.
          </p>
          <p className="mt-1 text-[13px] text-slate-500">
            Add a new team member or clear your active filters.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-slate-200/80 bg-[#F8FBFF]">
                <tr>
                  <th scope="col" className="w-12 px-3 py-3 text-center text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 sm:px-4">
                    #
                  </th>
                  <th scope="col" className="px-3.5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 sm:px-5">
                    Member
                  </th>
                  <th scope="col" className="px-3.5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 sm:px-5">
                    Position
                  </th>
                  <th scope="col" className="px-3.5 py-3 text-right text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 sm:px-5">
                    Manage
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMembers.map((item, index) => {
                  const isBusy = busyId === item._id;
                  const globalIndex = members.findIndex((m) => m._id === item._id);
                  const isFirst = globalIndex <= 0;
                  const isLast = globalIndex === members.length - 1;

                  const menuItems = [
                    {
                      key: 'up',
                      label: 'Move up',
                      variant: 'neutral',
                      disabled: isFirst || hasActiveFilters,
                      icon: <IconArrowUp className="h-4 w-4 shrink-0" aria-hidden="true" />,
                      onClick: () => moveMember(item, 'up'),
                    },
                    {
                      key: 'down',
                      label: 'Move down',
                      variant: 'neutral',
                      disabled: isLast || hasActiveFilters,
                      icon: <IconArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />,
                      onClick: () => moveMember(item, 'down'),
                    },
                    {
                      key: 'edit',
                      label: 'Edit',
                      variant: 'edit',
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
                      icon: item.isPublic ? (
                        <IconEyeOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <IconEye className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ),
                      onClick: () => toggleVisibility(item),
                    },
                    {
                      key: 'delete',
                      label: 'Delete',
                      variant: 'danger',
                      icon: <IconTrash className="h-4 w-4 shrink-0" aria-hidden="true" />,
                      onClick: () => setPendingDelete(item),
                    },
                  ];

                  const isJustMoved = lastMoved?.id === item._id;

                  return (
                    <motion.tr
                      key={item._id}
                      layout="position"
                      transition={{
                        layout: { type: 'spring', stiffness: 400, damping: 32, mass: 0.75 },
                      }}
                      style={{ position: 'relative', zIndex: isJustMoved ? 20 : 1 }}
                      className={`transition-colors duration-300 ${
                        isJustMoved
                          ? 'bg-[#EFF6FF] shadow-[0_8px_24px_-12px_rgba(29,78,216,0.3)]'
                          : 'bg-white hover:bg-[#EFF6FF]/45'
                      }`}
                    >
                      <td className="w-12 whitespace-nowrap px-3 py-3.5 text-center align-middle tabular-nums text-[12.5px] font-bold text-slate-400 sm:px-4">
                        {globalIndex + 1}
                      </td>
                      <td className="px-3.5 py-3.5 align-middle sm:px-5">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-[#EFF6FF]">
                            {item.profilePic ? (
                              <img
                                src={item.profilePic}
                                alt={item.name}
                                loading="lazy"
                                className="h-full w-full object-cover"
                                style={{ objectPosition: item.objectPos || '50% 28%' }}
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center font-display text-[14px] font-bold text-[#1D4ED8]">
                                {(item.name || '?').slice(0, 1).toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-display text-[14.5px] font-bold text-[#1E3A8A]">
                              {item.name}
                            </p>
                            {!item.isPublic ? (
                              <span className="mt-0.5 inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                                <IconEyeOff className="h-3 w-3" aria-hidden="true" />
                                Hidden on website
                              </span>
                            ) : (
                              <span className="text-[12px] text-emerald-700 font-medium">Visible</span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-3.5 py-3.5 align-middle sm:px-5">
                        <span className="inline-flex rounded-full border border-blue-200/70 bg-[#EFF6FF] px-3 py-1 text-[12.5px] font-semibold text-[#1D4ED8]">
                          {item.position}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-3.5 py-3.5 text-right align-middle sm:px-5">
                        <div className="hidden lg:inline-flex lg:flex-nowrap lg:items-center lg:justify-end lg:gap-1.5">
                          <AdminActionButton
                            variant="neutral"
                            disabled={isBusy || isFirst || hasActiveFilters}
                            title={hasActiveFilters ? 'Clear filters to reorder' : 'Move member up'}
                            onClick={() => moveMember(item, 'up')}
                            className="w-[34px] px-0"
                          >
                            <IconArrowUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </AdminActionButton>
                          <AdminActionButton
                            variant="neutral"
                            disabled={isBusy || isLast || hasActiveFilters}
                            title={hasActiveFilters ? 'Clear filters to reorder' : 'Move member down'}
                            onClick={() => moveMember(item, 'down')}
                            className="w-[34px] px-0"
                          >
                            <IconArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                          </AdminActionButton>
                          <AdminActionButton
                            variant="edit"
                            disabled={isBusy}
                            title="Edit team member"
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
                                ? 'Hide member from public team page'
                                : 'Show member on public team page'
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
                            variant="danger"
                            disabled={isBusy}
                            title="Delete team member permanently"
                            onClick={() => setPendingDelete(item)}
                            className="w-[34px] px-0"
                          >
                            <IconTrash className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          </AdminActionButton>
                        </div>

                        <AdminRowActionMenu
                          items={menuItems}
                          disabled={isBusy}
                          label={`Manage actions for ${item.name}`}
                          openUpward={
                            filteredMembers.length > 2 && index >= filteredMembers.length - 2
                          }
                          className="lg:hidden"
                        />
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AdminConfirmModal
        open={Boolean(pendingDelete)}
        tone="danger"
        loading={Boolean(pendingDelete && busyId === pendingDelete._id)}
        title="Delete Team Member"
        description={`Delete ${pendingDelete?.name || 'this member'} permanently? This cannot be undone.`}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={deleteMember}
      />

      {editorOpen && (
        <TeamAdminFormModal
          token={token}
          item={editorItem}
          members={members}
          onClose={() => {
            setEditorOpen(false);
            setEditorItem(null);
          }}
          onSaved={async (msg) => {
            setEditorOpen(false);
            setEditorItem(null);
            toast.success(msg);
            await loadTeam();
          }}
          onAuthError={onAuthError}
        />
      )}
    </>
  );
};

export default TeamAdminSection;
