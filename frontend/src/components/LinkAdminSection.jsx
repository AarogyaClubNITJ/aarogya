import { useCallback, useEffect, useState } from 'react';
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
  IconLink,
  IconPlayerPause,
  IconPlus,
  IconTrash,
  IconWorld,
  IconX,
} from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import { AdminActionButton, AdminRowActionMenu } from './AdminActionButton';
import AdminConfirmModal from './AdminConfirmModal';

const inputClass =
  'mt-1.5 h-[40px] w-full rounded-[6px] border border-[#E5EAF0] bg-white px-3.5 text-[14px] text-[#172B45] placeholder:text-[#718096] transition-colors hover:border-[#1D456D]/50 focus:border-[#12345A] focus:outline-none focus:ring-2 focus:ring-[#12345A]/15';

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-Registan backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={editing ? 'Edit link' : 'Add link'}>
      <div className="w-full max-w-lg rounded-[10px] border border-[#E5EAF0] bg-white">
        <div className="flex items-center justify-between border-b border-[#E5EAF0] px-5 py-4">
          <h2 className="text-[18px] font-semibold text-[#12345A]">{editing ? 'Edit link' : 'Add link'}</h2>
          <button type="button" onClick={onClose} aria-label="Close link editor" className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#E5EAF0] text-[#718096] hover:border-[#12345A] hover:text-[#12345A]">
            <IconX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && <div role="alert" className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">{error}</div>}
          <label className="block">
            <span className="block text-[13px] font-medium text-[#172B45]">Link title</span>
            <input value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Orientation'25 – Google Drive" className={inputClass} required />
          </label>
          <label className="block">
            <span className="block text-[13px] font-medium text-[#172B45]">URL</span>
            <input value={form.url} onChange={(event) => update('url', event.target.value)} placeholder="https://... or /gallery" className={inputClass} required />
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="block text-[13px] font-medium text-[#172B45]">Icon</span>
              <select value={form.icon} onChange={(event) => update('icon', event.target.value)} className={inputClass}>
                {ICON_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="block text-[13px] font-medium text-[#172B45]">Order</span>
              <input type="number" min="0" value={form.displayOrder} onChange={(event) => update('displayOrder', event.target.value)} className={inputClass} />
            </label>
          </div>
          <label className="flex items-center gap-2.5 rounded-[8px] border border-[#E5EAF0] bg-[#F7F9FC] px-4 py-3 text-[13px] font-medium text-[#172B45]">
            <input type="checkbox" checked={form.isActive} onChange={(event) => update('isActive', event.target.checked)} className="h-4 w-4 rounded border-[#E5EAF0] text-[#12345A]" />
            Show this link on the public page
          </label>
          <div className="flex justify-end gap-3 border-t border-[#E5EAF0] pt-4">
            <button type="button" onClick={onClose} className="rounded-[6px] border border-[#E5EAF0] px-4 py-2 text-[14px] font-medium text-[#172B45] hover:border-[#12345A] hover:text-[#12345A]">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-[6px] bg-[#12345A] px-5 py-2 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#1D456D] active:scale-[0.98] disabled:opacity-60">{saving ? 'Saving…' : editing ? 'Save changes' : 'Add link'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const LinkAdminSection = ({ token, onAuthError }) => {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState({ error: '', message: '' });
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
      setNotice({ error: err.message || 'Unable to load links.', message: '' });
    } finally {
      setLoading(false);
    }
  }, [token, onAuthError]);

  useEffect(() => { loadLinks(); }, [loadLinks]);

  const toggleLink = async (item) => {
    setBusyId(item._id);
    try {
      await alumniApi.adminToggleLink(token, item._id, !item.isActive);
      setNotice({ error: '', message: item.isActive ? 'Link hidden.' : 'Link published.' });
      await loadLinks();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      setNotice({ error: err.message || 'Unable to update link.', message: '' });
    } finally {
      setBusyId('');
    }
  };

  const moveLink = async (item, direction) => {
    setBusyId(item._id);
    try {
      await alumniApi.adminMoveLink(token, item._id, direction);
      await loadLinks();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      setNotice({ error: err.message || 'Unable to reorder link.', message: '' });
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
      setNotice({ error: '', message: 'Link deleted.' });
      await loadLinks();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      setNotice({ error: err.message || 'Unable to delete link.', message: '' });
      setPendingDelete(null);
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="space-y-5" aria-label="Link page management">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] font-medium text-[#718096]">{links.length} saved link{links.length === 1 ? '' : 's'}</p>
        <button type="button" onClick={() => { setEditorItem(null); setEditorOpen(true); }} className="inline-flex h-[38px] items-center gap-1.5 rounded-[8px] bg-[#12345A] px-3.5 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#1D456D] active:scale-[0.98]">
          <IconPlus className="h-4 w-4" aria-hidden="true" />
          Add link
        </button>
      </div>

      {notice.error && <div role="alert" className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">{notice.error}</div>}
      {notice.message && <div role="status" className="rounded-[6px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">{notice.message}</div>}

      {loading ? (
        <div className="rounded-[10px] border border-[#E5EAF0] bg-white p-8 text-center text-[14px] text-[#718096]">Loading links…</div>
      ) : links.length === 0 ? (
        <div className="rounded-[10px] border border-[#E5EAF0] bg-white p-8 text-center text-[14px] text-[#718096]">No links yet. Add the first link for the public page.</div>
      ) : (
        <div className="overflow-x-auto rounded-[10px] border border-[#E2E8F0] bg-white">
          <table className="w-full min-w-[650px] border-collapse text-left">
            <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC]"><tr>
              <th className="px-4 py-3 text-[13px] font-medium text-[#718096]">Link</th>
              <th className="px-4 py-3 text-[13px] font-medium text-[#718096]">URL</th>
              <th className="px-4 py-3 text-[13px] font-medium text-[#718096]">Status</th>
              <th className="px-4 py-3 text-right text-[13px] font-medium text-[#718096]">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {links.map((item, index) => {
                const busy = busyId === item._id;
                const menuItems = [
                  { key: 'up', label: 'Move up', variant: 'neutral', icon: <IconArrowUp className="h-4 w-4" aria-hidden="true" />, onClick: () => moveLink(item, 'up') },
                  { key: 'down', label: 'Move down', variant: 'neutral', icon: <IconArrowDown className="h-4 w-4" aria-hidden="true" />, onClick: () => moveLink(item, 'down') },
                  { key: 'toggle', label: item.isActive ? 'Hide' : 'Publish', variant: item.isActive ? 'neutral' : 'approve', icon: item.isActive ? <IconPlayerPause className="h-4 w-4" aria-hidden="true" /> : <IconCheck className="h-4 w-4" aria-hidden="true" />, onClick: () => toggleLink(item) },
                  { key: 'edit', label: 'Edit', variant: 'edit', icon: <IconEdit className="h-4 w-4" aria-hidden="true" />, onClick: () => { setEditorItem(item); setEditorOpen(true); } },
                  { key: 'delete', label: 'Delete', variant: 'danger', icon: <IconTrash className="h-4 w-4" aria-hidden="true" />, onClick: () => setPendingDelete(item) },
                ];
                return (
                  <tr key={item._id} className="transition-colors hover:bg-[#F7F9FC]/70">
                    <td className="max-w-[240px] px-4 py-3 align-middle"><p className="truncate text-[14px] font-semibold text-[#24364B]">{item.title}</p><p className="text-[12px] text-[#718096]">Order {index + 1}</p></td>
                    <td className="max-w-[260px] px-4 py-3 align-middle"><span className="block truncate text-[13px] text-[#718096]">{item.url}</span></td>
                    <td className="px-4 py-3 align-middle"><span className={`inline-flex rounded-[6px] border px-2.5 py-0.5 text-[13px] font-medium ${item.isActive ? 'border-[#168A55]/30 bg-[#168A55]/10 text-[#168A55]' : 'border-[#E2E8F0] bg-[#F7F9FC] text-[#718096]'}`}>{item.isActive ? 'Live' : 'Hidden'}</span></td>
                    <td className="whitespace-nowrap px-4 py-3 text-right align-middle">
                      <div className="hidden items-center justify-end gap-1.5 lg:inline-flex">
                        <AdminActionButton variant="neutral" disabled={busy || index === 0} title="Move link up" onClick={() => moveLink(item, 'up')}><IconArrowUp className="h-4 w-4" aria-hidden="true" /></AdminActionButton>
                        <AdminActionButton variant="neutral" disabled={busy || index === links.length - 1} title="Move link down" onClick={() => moveLink(item, 'down')}><IconArrowDown className="h-4 w-4" aria-hidden="true" /></AdminActionButton>
                        <AdminActionButton variant={item.isActive ? 'neutral' : 'approve'} disabled={busy} title={item.isActive ? 'Hide link' : 'Publish link'} onClick={() => toggleLink(item)}>{item.isActive ? <IconPlayerPause className="h-4 w-4" aria-hidden="true" /> : <IconCheck className="h-4 w-4" aria-hidden="true" />}<span>{item.isActive ? 'Hide' : 'Publish'}</span></AdminActionButton>
                        <AdminActionButton variant="edit" disabled={busy} title="Edit link" onClick={() => { setEditorItem(item); setEditorOpen(true); }}><IconEdit className="h-4 w-4" aria-hidden="true" /><span>Edit</span></AdminActionButton>
                        <AdminActionButton variant="danger" disabled={busy} title="Delete link" onClick={() => setPendingDelete(item)}><IconTrash className="h-4 w-4" aria-hidden="true" /><span>Delete</span></AdminActionButton>
                      </div>
                      <AdminRowActionMenu items={menuItems} disabled={busy} label={`Manage ${item.title}`} openUpward={links.length > 2 && index >= links.length - 2} className="lg:hidden" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AdminConfirmModal open={Boolean(pendingDelete)} tone="danger" loading={Boolean(pendingDelete && busyId === pendingDelete._id)} title="Delete link" description={`Delete "${pendingDelete?.title || 'this link'}" permanently?`} confirmLabel="Delete" onCancel={() => setPendingDelete(null)} onConfirm={deleteLink} />
      {editorOpen && <LinkFormModal token={token} item={editorItem} onClose={() => { setEditorOpen(false); setEditorItem(null); }} onSaved={async (message) => { setEditorOpen(false); setEditorItem(null); setNotice({ error: '', message }); await loadLinks(); }} onAuthError={onAuthError} />}
    </section>
  );
};

export default LinkAdminSection;
