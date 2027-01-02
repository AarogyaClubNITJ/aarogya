import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  IconCheck,
  IconCrop,
  IconEdit,
  IconExternalLink,
  IconEye,
  IconPhoto,
  IconPlayerPause,
  IconPlus,
  IconTrash,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import { alumniApi, resolveMediaUrl } from '../utils/alumniApi';
import { useToast } from '../context/ToastContext';
import { AdminActionButton, AdminRowActionMenu } from './AdminActionButton';
import AdminConfirmModal from './AdminConfirmModal';
import PopupImageEditorModal from './PopupImageEditorModal';
import PopupPreviewModal from './PopupPreviewModal';

const MAX_POSTER_BYTES = 10 * 1024 * 1024;
const ALLOWED_POSTER_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const inputClass =
  'mt-1.5 h-[42px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-3.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D4ED8]/10';

const areaClass =
  'mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D4ED8]/10';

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

const PopupFormModal = ({ token, item, otherActivePopup, cloudinaryConfigured, onClose, onSaved, onAuthError }) => {
  const toast = useToast();
  const isEditing = Boolean(item?._id);
  const hasOtherActive = Boolean(otherActivePopup);
  const [form, setForm] = useState(() =>
    item ? toFormState(item) : { ...emptyPopupForm, isActive: !hasOtherActive }
  );
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState('');
  const [imageEditorOpen, setImageEditorOpen] = useState(false);
  const [draftPreviewOpen, setDraftPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(item ? toFormState(item) : { ...emptyPopupForm, isActive: !otherActivePopup });
    setPosterFile(null);
    setPosterPreview('');
    setImageEditorOpen(false);
    setDraftPreviewOpen(false);
    setError('');
  }, [item]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (posterPreview) URL.revokeObjectURL(posterPreview);
    };
  }, [posterPreview]);

  useEffect(() => {
    if (imageEditorOpen || draftPreviewOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, imageEditorOpen, draftPreviewOpen]);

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

    if (form.isActive && hasOtherActive) {
      const msg = `"${otherActivePopup.title || 'Poster Announcement'}" is already active. Please deactivate it first before activating another popup.`;
      setError(msg);
      toast.error(msg);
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

  return createPortal(
    <div
      className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-900/45 p-4 font-sans backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit website popup' : 'Create website popup'}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lift">
        <div className="h-1 w-full shrink-0 bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]" />
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <h2 className="font-display text-[19px] font-bold text-[#1E3A8A]">
            {isEditing ? 'Edit Website Popup' : 'Add Website Popup'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-blue-300 hover:bg-[#EFF6FF] hover:text-[#1E3A8A]"
          >
            <IconX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
              {error}
            </div>
          )}

          {!cloudinaryConfigured && (
            <div className="rounded-xl border border-[#B89B62] bg-[#F7F9FC] px-4 py-3 text-[13px] font-medium text-[#19378C]">
              Cloudinary credentials are not set yet on the backend. Uploaded posters require Cloudinary, or you can paste an external image URL.
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="block text-[13px] font-medium text-[#19378C]">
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
              <span className="block text-[13px] font-medium text-[#19378C]">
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
            <span className="block text-[13px] font-medium text-[#19378C]">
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
              <span className="text-[13px] font-medium text-[#19378C]">
                Poster Image (Optional · JPG, PNG, WebP up to 10 MB)
              </span>
              {displayedPoster && (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setImageEditorOpen(true)}
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-[#19378C] hover:underline"
                  >
                    <IconCrop className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit image</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearPoster}
                    className="text-[13px] font-medium text-red-700 hover:underline"
                  >
                    Remove poster
                  </button>
                </div>
              )}
            </div>

            {displayedPoster && (
              <div className="relative overflow-hidden rounded-2xl border border-[#E5EAF0] bg-[#F7F9FC] p-2">
                <img
                  src={displayedPoster}
                  alt="Poster preview"
                  className="mx-auto max-h-56 w-auto rounded-xl object-contain"
                />
                {posterFile && (
                  <p className="mt-1.5 text-center text-[11px] font-medium text-[#718096]">
                    Ready to upload: {posterFile.name} ({Math.max(1, Math.round(posterFile.size / 1024))} KB)
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#E5EAF0] bg-[#F7F9FC] px-4 py-2 text-[13px] font-medium text-[#19378C] transition-colors hover:border-[#19378C]/60">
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
                className="h-[42px] w-full rounded-xl border border-[#E5EAF0] bg-white px-3.5 text-[14px] font-normal text-[#19378C] placeholder:text-[#718096] transition-colors hover:border-[#17399D]/50 focus:border-[#19378C] focus:outline-none focus:ring-2 focus:ring-[#19378C]/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <label className="block sm:col-span-8">
              <span className="block text-[13px] font-medium text-[#19378C]">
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
              <span className="block text-[13px] font-medium text-[#19378C]">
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

          <label className="flex items-start gap-2.5 rounded-2xl border border-[#E5EAF0] bg-[#F7F9FC] px-4 py-3 text-[13px] text-[#19378C]">
            <input
              type="checkbox"
              checked={form.isActive}
              disabled={hasOtherActive && !form.isActive}
              onChange={(e) => {
                if (e.target.checked && hasOtherActive) {
                  const msg = `"${otherActivePopup.title || 'Poster Announcement'}" is already active. Please deactivate it first before activating another popup.`;
                  toast.error(msg);
                  return;
                }
                update('isActive', e.target.checked);
              }}
              className="mt-0.5 h-4 w-4 rounded border-[#E5EAF0] text-[#19378C] disabled:cursor-not-allowed disabled:opacity-50"
            />
            <span>
              <span className="font-medium text-[#19378C]">Show active popup on website</span>
              <span className="mt-0.5 block font-normal text-[#718096]">
                {hasOtherActive
                  ? `"${otherActivePopup.title || 'Poster Announcement'}" is already active. Deactivate it first before activating another popup.`
                  : 'Only one popup can be active at a time on the public website.'}
              </span>
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setDraftPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-[#EFF6FF] px-4 py-2 text-[13.5px] font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-100"
            >
              <IconEye className="h-4 w-4" aria-hidden="true" />
              <span>Preview Popup</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-[13.5px] font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-5 py-2 text-[13.5px] font-semibold text-white shadow-sm transition-all hover:opacity-95 disabled:opacity-60"
              >
                {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Popup'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {imageEditorOpen && displayedPoster && (
        <PopupImageEditorModal
          imageSrc={displayedPoster}
          fileName={posterFile?.name || form.title || 'popup-poster'}
          onCancel={() => setImageEditorOpen(false)}
          onApply={(editedFile) => {
            if (posterPreview) URL.revokeObjectURL(posterPreview);
            setPosterFile(editedFile);
            setPosterPreview(URL.createObjectURL(editedFile));
            setImageEditorOpen(false);
          }}
        />
      )}

      {draftPreviewOpen && (
        <PopupPreviewModal
          popup={{
            badge: form.badge.trim(),
            title: form.title.trim(),
            text: form.text.trim(),
            linkUrl: form.linkUrl.trim(),
            linkLabel: form.linkLabel.trim() || 'Learn More',
          }}
          posterSrc={displayedPoster}
          onClose={() => setDraftPreviewOpen(false)}
        />
      )}
    </div>,
    document.body
  );
};

const PopupAdminSection = ({ token, onAuthError }) => {
  const toast = useToast();
  const [popups, setPopups] = useState([]);
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [editorItem, setEditorItem] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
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
      toast.error(err.message || 'Failed to load website popups.');
    } finally {
      setLoading(false);
    }
  }, [token, onAuthError, toast]);

  useEffect(() => {
    loadPopups();
  }, [loadPopups]);

  const toggleActive = async (item) => {
    const nextValue = !item.isActive;
    if (nextValue) {
      const existingActive = popups.find((p) => p._id !== item._id && p.isActive);
      if (existingActive) {
        toast.error(
          `"${existingActive.title || 'Poster Announcement'}" is already active. Please deactivate it first before activating another popup.`
        );
        return;
      }
    }
    setBusyId(item._id);
    try {
      await alumniApi.adminTogglePopupActive(token, item._id, nextValue);
      if (nextValue) {
        toast.success(`"${item.title || 'Popup'}" is now live on the website.`);
      } else {
        toast.info(`"${item.title || 'Popup'}" has been deactivated.`);
      }
      await loadPopups();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      toast.error(err.message || 'Unable to update popup status.');
    } finally {
      setBusyId('');
    }
  };

  const confirmDeletePopup = async () => {
    if (!pendingDelete) return;
    const item = pendingDelete;
    const label = item.title || 'Poster Announcement';
    setBusyId(item._id);
    try {
      await alumniApi.adminDeletePopup(token, item._id);
      toast.success(`Deleted "${label}".`);
      setPendingDelete(null);
      await loadPopups();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      toast.error(err.message || 'Unable to delete popup.');
      setPendingDelete(null);
    } finally {
      setBusyId('');
    }
  };

  const deletePopup = (item) => {
    setPendingDelete(item);
  };

  const activePopup = popups.find((p) => p.isActive);

  return (
    <section className="flex flex-col gap-5" aria-label="Website Popup Management">
      {/* Live Status Banner */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 shadow-soft ${
          activePopup
            ? 'border-emerald-200 bg-[#ECFDF5]'
            : 'border-slate-200/80 bg-white'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              activePopup ? 'bg-[#15803D] ring-4 ring-emerald-200' : 'bg-slate-300'
            }`}
            aria-hidden="true"
          />
          <p className="text-[13.5px] font-medium text-slate-700">
            {activePopup ? (
              <>
                Live on website:{' '}
                <strong className="font-display font-bold text-[#15803D]">
                  {activePopup.title || 'Poster Announcement'}
                </strong>
              </>
            ) : (
              <>No popup is currently live. Activate one below to display it to visitors.</>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditorItem(null);
            setEditorOpen(true);
          }}
          className="inline-flex h-[38px] w-fit shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-4 text-[13px] font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1D4ED8]/20"
        >
          <IconPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Popup</span>
        </button>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center text-[14px] text-slate-500 shadow-soft">
          Loading website popups…
        </div>
      ) : popups.length === 0 ? (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center shadow-soft">
          <p className="font-display text-[16px] font-bold text-[#1E3A8A]">
            No website popups created yet.
          </p>
          <p className="mt-1 text-[13px] text-slate-500">
            Click &ldquo;Add Popup&rdquo; above to publish a poster, message, or registration link.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft">
          <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-slate-200/80 bg-[#F8FBFF]">
              <tr>
                <th scope="col" className="hidden px-4 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 md:table-cell">
                  Poster
                </th>
                <th scope="col" className="px-3.5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 sm:px-4">
                  Popup Content
                </th>
                <th scope="col" className="hidden px-4 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 lg:table-cell">
                  Action Link
                </th>
                <th scope="col" className="px-3.5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 sm:px-4">
                  Status
                </th>
                <th scope="col" className="hidden px-4 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 xl:table-cell">
                  Updated
                </th>
                <th scope="col" className="px-3.5 py-3 text-right text-[12px] font-bold uppercase tracking-[0.06em] text-slate-500 sm:px-4">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {popups.map((item, index) => {
                const isBusy = busyId === item._id;
                const menuItems = [
                  {
                    key: 'preview',
                    label: 'Preview',
                    variant: 'neutral',
                    title: 'Preview how this popup looks on the website',
                    icon: <IconEye className="h-4 w-4 shrink-0" aria-hidden="true" />,
                    onClick: () => setPreviewItem(item),
                  },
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
                          className="h-12 w-16 rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] object-contain"
                        />
                      ) : (
                        <div className="flex h-12 w-16 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] text-[#718096]">
                          <IconPhoto className="h-4 w-4" aria-hidden="true" />
                        </div>
                      )}
                    </td>

                    <td className="max-w-[260px] px-3.5 py-3 align-middle sm:px-4">
                      {item.badge && (
                        <p className="text-[13px] font-medium text-[#19378C]">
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
                          <p className="text-[13px] font-medium text-[#19378C]">
                            {item.linkLabel || 'Learn More'}
                          </p>
                          <a
                            href={item.linkUrl}
                            target={item.linkUrl.startsWith('/') ? '_self' : '_blank'}
                            rel="noopener noreferrer"
                            className="mt-0.5 inline-flex max-w-full items-center gap-1 truncate text-[13px] font-normal text-[#718096] hover:text-[#19378C] hover:underline"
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
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${
                          item.isActive
                            ? 'border-emerald-200 bg-[#ECFDF5] text-[#15803D]'
                            : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.isActive ? 'Live' : 'Inactive'}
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
                          variant="neutral"
                          disabled={isBusy}
                          title="Preview how this popup looks on the website"
                          onClick={() => setPreviewItem(item)}
                        >
                          <IconEye className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Preview</span>
                        </AdminActionButton>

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
          otherActivePopup={popups.find((p) => p.isActive && p._id !== editorItem?._id) || null}
          cloudinaryConfigured={cloudinaryConfigured}
          onClose={() => {
            setEditorOpen(false);
            setEditorItem(null);
          }}
          onSaved={async (msg) => {
            setEditorOpen(false);
            setEditorItem(null);
            toast.success(msg);
            await loadPopups();
          }}
          onAuthError={onAuthError}
        />
      )}

      {previewItem && (
        <PopupPreviewModal
          popup={previewItem}
          posterSrc={resolveMediaUrl(previewItem.posterUrl)}
          onClose={() => setPreviewItem(null)}
        />
      )}
    </section>
  );
};

export default PopupAdminSection;
