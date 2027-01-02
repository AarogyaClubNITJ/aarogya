import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  IconArrowDown,
  IconArrowUp,
  IconBrandGoogleDrive,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTelegram,
  IconBrandYoutube,
  IconCheck,
  IconClipboardText,
  IconEdit,
  IconExternalLink,
  IconLink,
  IconPlayerPause,
  IconPlus,
  IconTrash,
  IconWorld,
  IconX,
} from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import { useToast } from '../context/ToastContext';
import { AdminActionButton, AdminRowActionMenu } from './AdminActionButton';
import AdminConfirmModal from './AdminConfirmModal';

const inputClass =
  'mt-1.5 h-[42px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-3.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D4ED8]/10';

const ICON_OPTIONS = [
  ['link', 'Generic link', IconLink],
  ['drive', 'Google Drive', IconBrandGoogleDrive],
  ['linkedin', 'LinkedIn', IconBrandLinkedin],
  ['website', 'Website', IconWorld],
  ['form', 'Registration form', IconClipboardText],
  ['instagram', 'Instagram', IconBrandInstagram],
  ['youtube', 'YouTube', IconBrandYoutube],
  ['telegram', 'Telegram', IconBrandTelegram],
];

const ICON_MAP = Object.fromEntries(ICON_OPTIONS.map(([key, , Icon]) => [key, Icon]));

const emptyForm = {
  title: '',
  url: '',
  icon: 'link',
  displayOrder: 0,
  isActive: true,
};

const toFormState = (item) =>
  item
    ? {
        title: item.title || '',
        url: item.url || '',
        icon: item.icon || 'link',
        displayOrder: item.displayOrder ?? 0,
        isActive: Boolean(item.isActive),
      }
    : emptyForm;

const LinkFormModal = ({ token, item, onClose, onSaved, onAuthError }) => {
  const editing = Boolean(item?._id);
  const [form, setForm] = useState(() => toFormState(item));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(toFormState(item));
    setError('');
  }, [item]);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.title.trim() || !form.url.trim()) {
      setError('Title and URL are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        url: form.url.trim(),
        icon: form.icon,
        displayOrder: Number(form.displayOrder) || 0,
        isActive: form.isActive,
      };
      if (editing) await alumniApi.adminUpdateLink(token, item._id, payload);
      else await alumniApi.adminCreateLink(token, payload);
      onSaved(editing ? 'Link updated.' : 'Link added.');
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      setError(err.message || 'Unable to save link.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-900/45 p-4 font-sans backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={editing ? 'Edit link' : 'Add link'}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lift">
        <div className="h-1 w-full bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]" />
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-display text-[19px] font-bold text-[#1E3A8A]">
            {editing ? 'Edit Link' : 'Add Link'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close link editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-blue-300 hover:bg-[#EFF6FF] hover:text-[#1E3A8A]"
          >
            <IconX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div role="alert" className="rounded-2xl border border-rose-200 bg-[#FFF1F2] px-4 py-3 text-[13px] font-medium text-[#E11D48]">
              {error}
            </div>
          )}
          <label className="block">
            <span className="block text-[13px] font-semibold text-slate-700">Link title</span>
            <input
              value={form.title}
              onChange={(event) => update('title', event.target.value)}
              placeholder="e.g. Orientation'25 – Google Drive"
              className={inputClass}
              required
            />
          </label>
          <label className="block">
            <span className="block text-[13px] font-semibold text-slate-700">URL</span>
            <input
              value={form.url}
              onChange={(event) => update('url', event.target.value)}
              placeholder="https://... or /gallery"
              className={inputClass}
              required
            />
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="block text-[13px] font-semibold text-slate-700">Icon</span>
              <select
                value={form.icon}
                onChange={(event) => update('icon', event.target.value)}
                className={inputClass}
              >
                {ICON_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block text-[13px] font-semibold text-slate-700">Display Order</span>
              <input
                type="number"
                min="0"
                value={form.displayOrder}
                onChange={(event) => update('displayOrder', event.target.value)}
                className={inputClass}
              />
            </label>
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-blue-100 bg-[#EFF6FF]/60 px-4 py-3 text-[13px] font-semibold text-[#1E3A8A]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => update('isActive', event.target.checked)}
              className="h-4 w-4 rounded accent-[#1D4ED8]"
            />
            Show this link on the public /links page
          </label>
          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-4 py-2 text-[13.5px] font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-5 py-2 text-[13.5px] font-semibold text-white shadow-sm transition-all hover:opacity-95 disabled:opacity-60"
            >
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Add Link'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

const LinkAdminSection = ({ token, onAuthError }) => {
  const toast = useToast();
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [lastMovedId, setLastMovedId] = useState('');
  const movedTimerRef = useRef(null);
  const [editorItem, setEditorItem] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const loadLinks = useCallback(async () => {
    try {
      setLoading(true);
      const result = await alumniApi.adminListLinks(token);
      setLinks(Array.isArray(result.items) ? result.items : []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      toast.error(err.message || 'Unable to load links.');
    } finally {
      setLoading(false);
    }
  }, [token, onAuthError, toast]);

  useEffect(() => {
    loadLinks();
  }, [loadLinks]);

  useEffect(() => {
    return () => {
      if (movedTimerRef.current) clearTimeout(movedTimerRef.current);
    };
  }, []);

  const toggleLink = async (item) => {
    setBusyId(item._id);
    try {
      await alumniApi.adminToggleLink(token, item._id, !item.isActive);
      if (item.isActive) toast.info('Link hidden.');
      else toast.success('Link published.');
      await loadLinks();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      toast.error(err.message || 'Unable to update link.');
    } finally {
      setBusyId('');
    }
  };

  const moveLink = async (item, direction) => {
    const currentIndex = links.findIndex((entry) => entry._id === item._id);
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (currentIndex === -1 || targetIndex < 0 || targetIndex >= links.length) return;

    const previousLinks = links;
    const nextLinks = [...links];
    [nextLinks[currentIndex], nextLinks[targetIndex]] = [
      nextLinks[targetIndex],
      nextLinks[currentIndex],
    ];

    setLinks(nextLinks);
    setLastMovedId(item._id);
    if (movedTimerRef.current) clearTimeout(movedTimerRef.current);
    movedTimerRef.current = setTimeout(() => {
      setLastMovedId('');
    }, 650);

    setBusyId(item._id);
    try {
      await alumniApi.adminMoveLink(token, item._id, direction);
    } catch (err) {
      setLinks(previousLinks);
      setLastMovedId('');
      if (err.status === 401 || err.status === 403) return onAuthError();
      toast.error(err.message || 'Unable to reorder link.');
    } finally {
      setBusyId('');
    }
  };

  const deleteLink = async () => {
    if (!pendingDelete) return;
    setBusyId(pendingDelete._id);
    try {
      await alumniApi.adminDeleteLink(token, pendingDelete._id);
      setPendingDelete(null);
      toast.success('Link deleted.');
      await loadLinks();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      toast.error(err.message || 'Unable to delete link.');
      setPendingDelete(null);
    } finally {
      setBusyId('');
    }
  };

  const liveCount = links.filter((l) => l.isActive).length;

  return (
    <section className="flex flex-col gap-5" aria-label="Link page management">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-soft">
        <p className="text-[13.5px] text-slate-600">
          <strong className="font-display font-bold text-[#1E3A8A]">{liveCount}</strong> live ·{' '}
          <strong className="font-display font-bold text-slate-700">{links.length}</strong> total saved links
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/links"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-blue-200 bg-[#EFF6FF] px-4 text-[13px] font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-100"
          >
            <span>Open /links</span>
            <IconExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditorItem(null);
              setEditorOpen(true);
            }}
            className="inline-flex h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-4 text-[13px] font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-95"
          >
            <IconPlus className="h-4 w-4" aria-hidden="true" />
            <span>Add Link</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center text-[14px] text-slate-500 shadow-soft">
          Loading links…
        </div>
      ) : links.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center shadow-soft">
          <p className="font-display text-[16px] font-bold text-[#1E3A8A]">No links yet.</p>
          <p className="mt-1 text-[13px] text-slate-500">
            Add the first quick-access link for your public /links page.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] border-collapse text-left">
              <thead className="border-b border-slate-200/80 bg-[#F8FBFF]">
                <tr>
                  <th className="px-4 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500">Link</th>
                  <th className="px-4 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500">Destination</th>
                  <th className="px-4 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500">Status</th>
                  <th className="px-4 py-3 text-right text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {links.map((item, index) => {
                  const busy = busyId === item._id;
                  const RowIcon = ICON_MAP[item.icon] || IconLink;
                  const menuItems = [
                    { key: 'up', label: 'Move up', variant: 'neutral', icon: <IconArrowUp className="h-4 w-4" aria-hidden="true" />, onClick: () => moveLink(item, 'up') },
                    { key: 'down', label: 'Move down', variant: 'neutral', icon: <IconArrowDown className="h-4 w-4" aria-hidden="true" />, onClick: () => moveLink(item, 'down') },
                    { key: 'toggle', label: item.isActive ? 'Hide' : 'Publish', variant: item.isActive ? 'neutral' : 'approve', icon: item.isActive ? <IconPlayerPause className="h-4 w-4" aria-hidden="true" /> : <IconCheck className="h-4 w-4" aria-hidden="true" />, onClick: () => toggleLink(item) },
                    { key: 'edit', label: 'Edit', variant: 'edit', icon: <IconEdit className="h-4 w-4" aria-hidden="true" />, onClick: () => { setEditorItem(item); setEditorOpen(true); } },
                    { key: 'delete', label: 'Delete', variant: 'danger', icon: <IconTrash className="h-4 w-4" aria-hidden="true" />, onClick: () => setPendingDelete(item) },
                  ];
                  const isJustMoved = lastMovedId === item._id;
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
                      <td className="max-w-[260px] px-4 py-3.5 align-middle">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-[#EFF6FF] text-[#1D4ED8]">
                            <RowIcon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-display text-[14px] font-bold text-[#1E3A8A]">
                              {item.title}
                            </p>
                            <p className="text-[11.5px] text-slate-400">Position #{index + 1}</p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[260px] px-4 py-3.5 align-middle">
                        <span className="block truncate text-[13px] text-slate-500">{item.url}</span>
                      </td>
                      <td className="px-4 py-3.5 align-middle">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${
                            item.isActive
                              ? 'border-emerald-200 bg-[#ECFDF5] text-[#15803D]'
                              : 'border-slate-200 bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.isActive ? 'Live' : 'Hidden'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right align-middle">
                        <div className="hidden items-center justify-end gap-1.5 lg:inline-flex">
                          <AdminActionButton variant="neutral" disabled={busy || index === 0} title="Move link up" onClick={() => moveLink(item, 'up')} className="w-[34px] px-0">
                            <IconArrowUp className="h-4 w-4" aria-hidden="true" />
                          </AdminActionButton>
                          <AdminActionButton variant="neutral" disabled={busy || index === links.length - 1} title="Move link down" onClick={() => moveLink(item, 'down')} className="w-[34px] px-0">
                            <IconArrowDown className="h-4 w-4" aria-hidden="true" />
                          </AdminActionButton>
                          <AdminActionButton variant={item.isActive ? 'neutral' : 'approve'} disabled={busy} title={item.isActive ? 'Hide link' : 'Publish link'} onClick={() => toggleLink(item)}>
                            {item.isActive ? <IconPlayerPause className="h-3.5 w-3.5" aria-hidden="true" /> : <IconCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                            <span>{item.isActive ? 'Hide' : 'Publish'}</span>
                          </AdminActionButton>
                          <AdminActionButton variant="edit" disabled={busy} title="Edit link" onClick={() => { setEditorItem(item); setEditorOpen(true); }}>
                            <IconEdit className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </AdminActionButton>
                          <AdminActionButton variant="danger" disabled={busy} title="Delete link" onClick={() => setPendingDelete(item)} className="w-[34px] px-0">
                            <IconTrash className="h-3.5 w-3.5" aria-hidden="true" />
                          </AdminActionButton>
                        </div>
                        <AdminRowActionMenu items={menuItems} disabled={busy} label={`Manage ${item.title}`} openUpward={links.length > 2 && index >= links.length - 2} className="lg:hidden" />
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
        title="Delete link"
        description={`Delete "${pendingDelete?.title || 'this link'}" permanently?`}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={deleteLink}
      />
      {editorOpen && (
        <LinkFormModal
          token={token}
          item={editorItem}
          onClose={() => {
            setEditorOpen(false);
            setEditorItem(null);
          }}
          onSaved={async (message) => {
            setEditorOpen(false);
            setEditorItem(null);
            toast.success(message);
            await loadLinks();
          }}
          onAuthError={onAuthError}
        />
      )}
    </section>
  );
};

export default LinkAdminSection;
