import { useCallback, useEffect, useState } from 'react';
import {
  IconCheck,
  IconEdit,
  IconExternalLink,
  IconPhoto,
  IconPlayerPause,
  IconPlus,
  IconTrash,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import { alumniApi, resolveMediaUrl } from '../utils/alumniApi';
import { AdminActionButton, AdminRowActionMenu } from './AdminActionButton';
import AdminConfirmModal from './AdminConfirmModal';

const MAX_POSTER_BYTES = 10 * 1024 * 1024;
const ALLOWED_POSTER_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const inputClass =
  'mt-1.5 h-[40px] sm:h-[42px] w-full rounded-[6px] border border-[#E5EAF0] bg-white px-3.5 text-[14px] font-normal text-[#172B45] placeholder:text-[#718096] transition-colors hover:border-[#1D456D]/50 focus:border-[#12345A] focus:outline-none focus:ring-2 focus:ring-[#12345A]/15';

const areaClass =
  'mt-1.5 w-full rounded-[6px] border border-[#E5EAF0] bg-white px-3.5 py-2.5 text-[14px] font-normal text-[#172B45] placeholder:text-[#718096] transition-colors hover:border-[#1D456D]/50 focus:border-[#12345A] focus:outline-none focus:ring-2 focus:ring-[#12345A]/15';

const emptyPopupForm = {
  badge: '',
  title: '',
  text: '',
  posterUrl: '',
  posterPublicId: '',
  linkUrl: '',
  linkLabel: 'Learn More',
  isActive: true,
};

const toFormState = (item) => {
  if (!item) return emptyPopupForm;
  return {
    badge: item.badge || '',
    title: item.title || '',
    text: item.text || '',
    posterUrl: item.posterUrl || '',
    posterPublicId: item.posterPublicId || '',
    linkUrl: item.linkUrl || '',
    linkLabel: item.linkLabel || 'Learn More',
    isActive: Boolean(item.isActive),
  };
};

const validatePosterFile = (file) => {
  if (!file) return 'Please choose an image file.';
  if (!ALLOWED_POSTER_TYPES.includes(file.type)) {
    return 'Please choose a JPG, PNG, or WebP poster image.';
  }
  if (file.size > MAX_POSTER_BYTES) {
    return 'Poster image must be 10 MB or smaller.';
  }
  return '';
};

const PopupFormModal = ({ token, item, cloudinaryConfigured, onClose, onSaved, onAuthError }) => {
  const isEditing = Boolean(item?._id);
  const [form, setForm] = useState(() => toFormState(item));
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(toFormState(item));
    setPosterFile(null);
    setPosterPreview('');
    setError('');
  }, [item]);

  useEffect(() => {
    return () => {
      if (posterPreview) URL.revokeObjectURL(posterPreview);
    };
  }, [posterPreview]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const update = (field, value) => setForm((cur) => ({ ...cur, [field]: value }));

  const handlePosterPick = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const err = validatePosterFile(file);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    if (posterPreview) URL.revokeObjectURL(posterPreview);
    setPosterFile(file);
    setPosterPreview(URL.createObjectURL(file));
  };

  const clearPoster = () => {
    if (posterPreview) URL.revokeObjectURL(posterPreview);
    setPosterFile(null);
    setPosterPreview('');
    setForm((cur) => ({ ...cur, posterUrl: '', posterPublicId: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const hasTitle = Boolean(form.title.trim());
    const hasText = Boolean(form.text.trim());
    const hasPoster = Boolean(posterFile || form.posterUrl.trim());
    if (!hasTitle && !hasText && !hasPoster) {
      setError('Please add at least a title, message text, or poster image.');
      return;
    }

    setSaving(true);
    try {
      let posterUrl = form.posterUrl.trim();
      let posterPublicId = form.posterPublicId.trim();

      if (posterFile) {
        const uploaded = await alumniApi.adminUploadPopupPoster(token, posterFile);
        posterUrl = uploaded.url;
        posterPublicId = uploaded.publicId || '';
      }

      const payload = {
        badge: form.badge.trim(),
        title: form.title.trim(),
        text: form.text.trim(),
        posterUrl,
        posterPublicId,
        linkUrl: form.linkUrl.trim(),
        linkLabel: form.linkLabel.trim() || 'Learn More',
        isActive: form.isActive,
      };

      if (isEditing) {
        await alumniApi.adminUpdatePopup(token, item._id, payload);
      } else {
        await alumniApi.adminCreatePopup(token, payload);
      }

      onSaved(isEditing ? 'Popup updated.' : 'Popup saved.');
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      setError(err.message || 'Unable to save popup.');
    } finally {
      setSaving(false);
    }
  };

  const displayedPoster = posterPreview || resolveMediaUrl(form.posterUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-Registan backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit website popup' : 'Create website popup'}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[10px] border border-[#E5EAF0] bg-white">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E5EAF0] bg-white px-5 py-4 sm:px-6">
          <h2 className="text-[18px] font-semibold text-[#12345A]">
            {isEditing ? 'Edit Website Popup' : 'Add Website Popup'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup editor"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#E5EAF0] text-[#718096] transition-colors hover:border-[#12345A] hover:text-[#12345A]"
          >
            <IconX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          {error && (
            <div role="alert" className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
              {error}
            </div>
          )}

          {!cloudinaryConfigured && (
            <div className="rounded-[6px] border border-[#B89B62] bg-[#F7F9FC] px-4 py-3 text-[13px] font-medium text-[#172B45]">
              Cloudinary credentials are not set yet on the backend. Uploaded posters require Cloudinary, or you can paste an external image URL.
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="block text-[13px] font-medium text-[#172B45]">
                Badge / Label (Optional)
              </span>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => update('badge', e.target.value)}
                placeholder="e.g. Announcement, Upcoming Event"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="block text-[13px] font-medium text-[#172B45]">
                Heading / Title
              </span>
              <input
                type="text"
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                placeholder="e.g. Blood Donation Camp 2026"
                className={inputClass}
              />
            </label>
          </div>

          <label className="block">
            <span className="block text-[13px] font-medium text-[#172B45]">
              Popup Message / Text
            </span>
            <textarea
              rows={3}
              value={form.text}
              onChange={(e) => update('text', e.target.value)}
              placeholder="Share event details, date, venue, or announcement summary…"
              className={areaClass}
            />
          </label>

          {/* Poster Upload (Cloudinary) + URL fallback */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-[#172B45]">
                Poster Image (Optional · JPG, PNG, WebP up to 10 MB)
              </span>
              {displayedPoster && (
                <button
                  type="button"
                  onClick={clearPoster}
                  className="text-[13px] font-medium text-red-700 hover:underline"
                >
                  Remove poster
                </button>
              )}
            </div>

            {displayedPoster && (
              <div className="overflow-hidden rounded-[8px] border border-[#E5EAF0] bg-[#F7F9FC] p-2">
                <img
                  src={displayedPoster}
                  alt="Poster preview"
                  className="mx-auto max-h-56 w-auto rounded-[6px] object-contain"
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-[6px] border border-dashed border-[#E5EAF0] bg-[#F7F9FC] px-4 py-2 text-[13px] font-medium text-[#12345A] transition-colors hover:border-[#12345A]/60">
                <IconUpload className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{posterFile ? posterFile.name : 'Upload Poster to Cloudinary'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePosterPick}
                  className="sr-only"
                />
              </label>

              <input
                type="url"
                value={form.posterUrl}
                onChange={(e) => {
                  if (posterPreview) URL.revokeObjectURL(posterPreview);
                  setPosterFile(null);
                  setPosterPreview('');
                  setForm((cur) => ({
                    ...cur,
                    posterUrl: e.target.value,
                    posterPublicId: '',
                  }));
                }}
                placeholder="Or paste poster image URL (https://...)"
                className="h-[42px] w-full rounded-[6px] border border-[#E5EAF0] bg-white px-3.5 text-[14px] font-normal text-[#172B45] placeholder:text-[#718096] transition-colors hover:border-[#1D456D]/50 focus:border-[#12345A] focus:outline-none focus:ring-2 focus:ring-[#12345A]/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <label className="block sm:col-span-8">
              <span className="block text-[13px] font-medium text-[#172B45]">
                Action Link URL (Optional)
              </span>
              <input
                type="text"
                value={form.linkUrl}
                onChange={(e) => update('linkUrl', e.target.value)}
                placeholder="https://forms.gle/... or /bloodbank"
                className={inputClass}
              />
            </label>

            <label className="block sm:col-span-4">
              <span className="block text-[13px] font-medium text-[#172B45]">
                Button Label
              </span>
              <input
                type="text"
                value={form.linkLabel}
                onChange={(e) => update('linkLabel', e.target.value)}
                placeholder="Register Now"
                className={inputClass}
              />
            </label>
          </div>

          <label className="flex items-start gap-2.5 rounded-[8px] border border-[#E5EAF0] bg-[#F7F9FC] px-4 py-3 text-[13px] text-[#172B45]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => update('isActive', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#E5EAF0] text-[#12345A]"
            />
            <span>
              <span className="font-medium text-[#12345A]">Show active popup on website</span>
              <span className="mt-0.5 block font-normal text-[#718096]">
                Activating this popup displays it to public website visitors and pauses any previously active popup.
              </span>
            </span>
          </label>

          <div className="flex justify-end gap-3 border-t border-[#E5EAF0] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[6px] border border-[#E5EAF0] bg-white px-4 py-2 text-[14px] font-medium text-[#172B45] transition-colors hover:border-[#12345A] hover:text-[#12345A]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-[6px] bg-[#12345A] px-5 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#1D456D] disabled:opacity-60"
            >
              {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Popup'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const PopupAdminSection = ({ token, onAuthError }) => {
  const [popups, setPopups] = useState([]);
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState({ error: '', message: '' });
  const [editorItem, setEditorItem] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const loadPopups = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await alumniApi.adminListPopups(token);
      setPopups(Array.isArray(res.items) ? res.items : []);
      setCloudinaryConfigured(res.cloudinaryConfigured !== false);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      setNotice({ error: err.message || 'Failed to load website popups.', message: '' });
    } finally {
      setLoading(false);
    }
  }, [token, onAuthError]);

  useEffect(() => {
    loadPopups();
  }, [loadPopups]);

  const toggleActive = async (item) => {
    const nextValue = !item.isActive;
    setBusyId(item._id);
    setNotice({ error: '', message: '' });
    try {
      await alumniApi.adminTogglePopupActive(token, item._id, nextValue);
      setNotice({
        error: '',
        message: nextValue
          ? `"${item.title || 'Popup'}" is now live on the website.`
          : `"${item.title || 'Popup'}" has been deactivated.`,
      });
      await loadPopups();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      setNotice({ error: err.message || 'Unable to update popup status.', message: '' });
    } finally {
      setBusyId('');
    }
  };

  const confirmDeletePopup = async () => {
    if (!pendingDelete) return;
    const item = pendingDelete;
    const label = item.title || 'Poster Announcement';
    setBusyId(item._id);
    setNotice({ error: '', message: '' });
    try {
      await alumniApi.adminDeletePopup(token, item._id);
      setNotice({ error: '', message: `Deleted "${label}".` });
      setPendingDelete(null);
      await loadPopups();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      setNotice({ error: err.message || 'Unable to delete popup.', message: '' });
      setPendingDelete(null);
    } finally {
      setBusyId('');
    }
  };

  const deletePopup = (item) => {
    setPendingDelete(item);
  };

  return (
    <section className="space-y-5" aria-label="Website Popup Management">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] font-medium text-[#718096]">
          Saved popups ({popups.length})
        </p>

        <button
          type="button"
          onClick={() => {
            setEditorItem(null);
            setEditorOpen(true);
          }}
          className="inline-flex h-[38px] w-fit shrink-0 items-center gap-1.5 rounded-[8px] bg-[#12345A] px-3.5 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#1D456D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12345A]/30 focus-visible:ring-offset-1"
        >
          <IconPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Popup</span>
        </button>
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

      {loading ? (
        <div className="rounded-[10px] border border-[#E5EAF0] bg-white p-8 text-center text-[14px] text-[#718096]">
          Loading website popups…
        </div>
      ) : popups.length === 0 ? (
        <div className="rounded-[10px] border border-[#E5EAF0] bg-white p-8 text-center">
          <p className="text-[14px] font-medium text-[#172B45]">
            No website popups created yet.
          </p>
          <p className="mt-1 text-[13px] font-normal text-[#718096]">
            Click &ldquo;Add Popup&rdquo; above to publish a poster, message, or registration link.
          </p>
        </div>
      ) : (
        <div className="rounded-[10px] border border-[#E2E8F0] bg-white">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC]">
              <tr>
                <th scope="col" className="hidden px-4 py-3 text-[13px] font-medium text-[#718096] md:table-cell">
                  Poster
                </th>
                <th scope="col" className="px-3.5 py-3 text-[13px] font-medium text-[#718096] sm:px-4">
                  Popup Content
                </th>
                <th scope="col" className="hidden px-4 py-3 text-[13px] font-medium text-[#718096] lg:table-cell">
                  Action Link
                </th>
                <th scope="col" className="px-3.5 py-3 text-[13px] font-medium text-[#718096] sm:px-4">
                  Status
                </th>
                <th scope="col" className="hidden px-4 py-3 text-[13px] font-medium text-[#718096] xl:table-cell">
                  Updated
                </th>
                <th scope="col" className="px-3.5 py-3 text-right text-[13px] font-medium text-[#718096] sm:px-4">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {popups.map((item, index) => {
                const isBusy = busyId === item._id;
                const menuItems = [
                  {
                    key: 'toggle',
                    label: item.isActive ? 'Deactivate' : 'Activate',
                    variant: item.isActive ? 'neutral' : 'approve',
                    title: item.isActive
                      ? 'Hide popup from public website'
                      : 'Show popup live on public website',
                    icon: item.isActive ? (
                      <IconPlayerPause className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <IconCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ),
                    onClick: () => toggleActive(item),
                  },
                  {
                    key: 'edit',
                    label: 'Edit',
                    variant: 'edit',
                    title: 'Edit popup details',
                    icon: <IconEdit className="h-4 w-4 shrink-0" aria-hidden="true" />,
                    onClick: () => {
                      setEditorItem(item);
                      setEditorOpen(true);
                    },
                  },
                  {
                    key: 'delete',
                    label: 'Delete',
                    variant: 'danger',
                    title: 'Delete popup permanently',
                    icon: <IconTrash className="h-4 w-4 shrink-0" aria-hidden="true" />,
                    onClick: () => deletePopup(item),
                  },
                ];

                return (
                  <tr key={item._id} className="transition-colors hover:bg-[#F7F9FC]/70">
                    <td className="hidden px-4 py-3 align-middle md:table-cell">
                      {item.posterUrl ? (
                        <img
                          src={resolveMediaUrl(item.posterUrl)}
                          alt={item.title || 'Popup poster'}
                          className="h-12 w-16 rounded-[6px] border border-[#E2E8F0] bg-[#F7F9FC] object-contain"
                        />
                      ) : (
                        <div className="flex h-12 w-16 items-center justify-center rounded-[6px] border border-[#E2E8F0] bg-[#F7F9FC] text-[#718096]">
                          <IconPhoto className="h-4 w-4" aria-hidden="true" />
                        </div>
                      )}
                    </td>

                    <td className="max-w-[260px] px-3.5 py-3 align-middle sm:px-4">
                      {item.badge && (
                        <p className="text-[13px] font-medium text-[#12345A]">
                          {item.badge}
                        </p>
                      )}
                      <p className="text-[14px] font-semibold text-[#24364B]">
                        {item.title || 'Poster Announcement'}
                      </p>
                      {item.text && (
                        <p className="mt-0.5 line-clamp-2 text-[13px] font-normal text-[#718096]">
                          {item.text}
                        </p>
                      )}
                    </td>

                    <td className="hidden max-w-[200px] px-4 py-3 align-middle lg:table-cell">
                      {item.linkUrl ? (
                        <div>
                          <p className="text-[13px] font-medium text-[#12345A]">
                            {item.linkLabel || 'Learn More'}
                          </p>
                          <a
                            href={item.linkUrl}
                            target={item.linkUrl.startsWith('/') ? '_self' : '_blank'}
                            rel="noopener noreferrer"
                            className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-[13px] font-normal text-[#718096] hover:text-[#12345A] hover:underline"
                          >
                            <span className="truncate">{item.linkUrl}</span>
                            {!item.linkUrl.startsWith('/') && (
                              <IconExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            )}
                          </a>
                        </div>
                      ) : (
                        <span className="text-[13px] font-normal text-[#718096]">No link</span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-3.5 py-3 align-middle sm:px-4">
                      <span
                        className={`inline-flex rounded-[6px] border px-2.5 py-0.5 text-[13px] font-medium ${
                          item.isActive
                            ? 'border-[#168A55]/30 bg-[#168A55]/10 text-[#168A55]'
                            : 'border-[#E2E8F0] bg-[#F7F9FC] text-[#718096]'
                        }`}
                      >
                        {item.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>

                    <td className="hidden whitespace-nowrap px-4 py-3 align-middle text-[13px] font-normal text-[#718096] xl:table-cell">
                      {item.updatedAt
                        ? new Date(item.updatedAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>

                    <td className="whitespace-nowrap px-3.5 py-3 text-right align-middle sm:px-4">
                      <div className="hidden sm:inline-flex sm:flex-nowrap sm:items-center sm:justify-end sm:gap-1.5">
                        <AdminActionButton
                          variant={item.isActive ? 'neutral' : 'approve'}
                          disabled={isBusy}
                          title={
                            item.isActive
                              ? 'Deactivate popup on public website'
                              : 'Activate popup live on public website'
                          }
                          onClick={() => toggleActive(item)}
                          className="min-w-[106px]"
                        >
                          {item.isActive ? (
                            <>
                              <IconPlayerPause className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>Deactivate</span>
                            </>
                          ) : (
                            <>
                              <IconCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>Activate</span>
                            </>
                          )}
                        </AdminActionButton>

                        <AdminActionButton
                          variant="edit"
                          disabled={isBusy}
                          title="Edit popup details"
                          onClick={() => {
                            setEditorItem(item);
                            setEditorOpen(true);
                          }}
                        >
                          <IconEdit className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Edit</span>
                        </AdminActionButton>

                        <AdminActionButton
                          variant="danger"
                          disabled={isBusy}
                          title="Delete popup permanently"
                          onClick={() => deletePopup(item)}
                        >
                          <IconTrash className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Delete</span>
                        </AdminActionButton>
                      </div>

                      <AdminRowActionMenu
                        items={menuItems}
                        disabled={isBusy}
                        label={`Manage actions for ${item.title || 'popup'}`}
                        openUpward={popups.length > 2 && index >= popups.length - 2}
                        className="sm:hidden"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AdminConfirmModal
        open={Boolean(pendingDelete)}
        tone="danger"
        loading={Boolean(pendingDelete && busyId === pendingDelete._id)}
        title="Delete Website Popup"
        description={`Delete "${pendingDelete?.title || 'this popup'}" permanently? This cannot be undone.`}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDeletePopup}
      />

      {editorOpen && (
        <PopupFormModal
          token={token}
          item={editorItem}
          cloudinaryConfigured={cloudinaryConfigured}
          onClose={() => {
            setEditorOpen(false);
            setEditorItem(null);
          }}
          onSaved={async (msg) => {
            setEditorOpen(false);
            setEditorItem(null);
            setNotice({ error: '', message: msg });
            await loadPopups();
          }}
          onAuthError={onAuthError}
        />
      )}
    </section>
  );
};

export default PopupAdminSection;
