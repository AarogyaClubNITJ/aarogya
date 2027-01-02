import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconChevronDown,
  IconExternalLink,
  IconPhoto,
  IconTrash,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import { useToast } from '../context/ToastContext';
import AdminConfirmModal from './AdminConfirmModal';

const MAX_GALLERY_FILES = 20;
const MAX_GALLERY_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const inputClass =
  'h-[42px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-3.5 text-[13.5px] text-slate-900 placeholder:text-slate-400 transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#1D4ED8]/10';

const GalleryAdminSection = ({ token, onAuthError }) => {
  const toast = useToast();
  const [configured, setConfigured] = useState(true);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [mode, setMode] = useState('new');
  const [selectedFolder, setSelectedFolder] = useState('');
  const [newEventName, setNewEventName] = useState('');
  const [queuedFiles, setQueuedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [pendingDeletePhoto, setPendingDeletePhoto] = useState(null);
  const [openFolders, setOpenFolders] = useState({});

  const loadGallery = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await alumniApi.adminListGallery(token);
      const list = Array.isArray(res.events) ? res.events : [];
      setConfigured(res.configured !== false);
      setEvents(list);
      if (list.length > 0) {
        setSelectedFolder((current) =>
          current && list.some((e) => e.folder === current) ? current : list[0].folder
        );
      } else {
        setMode('new');
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      toast.error(err.message || 'Unable to load Cloudinary gallery.');
    } finally {
      setLoading(false);
    }
  }, [token, onAuthError, toast]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  useEffect(() => {
    return () => {
      queuedFiles.forEach((item) => URL.revokeObjectURL(item.preview));
    };
  }, [queuedFiles]);

  const queuePickedFiles = (fileList) => {
    const picked = Array.from(fileList || []);
    if (!picked.length) return;

    const errors = [];
    const accepted = [];

    picked.forEach((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        errors.push(`${file.name}: only JPG, PNG, or WebP images are supported.`);
        return;
      }
      if (file.size > MAX_GALLERY_BYTES) {
        errors.push(`${file.name}: exceeds 10 MB limit.`);
        return;
      }
      accepted.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        preview: URL.createObjectURL(file),
      });
    });

    setQueuedFiles((prev) => {
      const merged = [...prev, ...accepted].slice(0, MAX_GALLERY_FILES);
      if (prev.length + accepted.length > MAX_GALLERY_FILES) {
        errors.push(`Up to ${MAX_GALLERY_FILES} images can be uploaded per batch.`);
      }
      return merged;
    });

    if (errors[0]) toast.error(errors[0]);
  };

  const handleFilePick = (event) => {
    queuePickedFiles(event.target.files);
    event.target.value = '';
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    queuePickedFiles(event.dataTransfer?.files);
  };

  const removeQueuedFile = (id) => {
    setQueuedFiles((prev) => {
      const match = prev.find((item) => item.id === id);
      if (match) URL.revokeObjectURL(match.preview);
      return prev.filter((item) => item.id !== id);
    });
  };

  const clearQueue = () => {
    queuedFiles.forEach((item) => URL.revokeObjectURL(item.preview));
    setQueuedFiles([]);
  };

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!queuedFiles.length) {
      toast.info('Please select at least one photo to upload.');
      return;
    }

    if (mode === 'existing' && !selectedFolder) {
      toast.info('Please select an existing event folder.');
      return;
    }

    if (mode === 'new' && !newEventName.trim()) {
      toast.info('Please enter a name for the event.');
      return;
    }

    const body = new FormData();
    if (mode === 'existing') {
      body.append('eventFolder', selectedFolder);
    } else {
      body.append('eventName', newEventName.trim());
    }
    queuedFiles.forEach((item) => body.append('images', item.file));

    setUploading(true);
    try {
      const res = await alumniApi.adminUploadGallery(token, body);
      clearQueue();
      if (mode === 'new') setNewEventName('');
      if (res.folder) {
        setSelectedFolder(res.folder);
        setOpenFolders((cur) => ({ ...cur, [res.folder]: true }));
      }
      toast.success(res.message || 'Gallery images uploaded to Cloudinary.');
      await loadGallery();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      toast.error(err.message || 'Failed to upload gallery images.');
    } finally {
      setUploading(false);
    }
  };

  const confirmDeletePhoto = async () => {
    if (!pendingDeletePhoto?.publicId) return;
    const { publicId } = pendingDeletePhoto;
    setDeletingId(publicId);
    try {
      await alumniApi.adminDeleteGalleryPhoto(token, publicId);
      toast.success('Photo removed from gallery.');
      setPendingDeletePhoto(null);
      await loadGallery();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      toast.error(err.message || 'Unable to delete photo.');
      setPendingDeletePhoto(null);
    } finally {
      setDeletingId('');
    }
  };

  const handleDeletePhoto = (publicId, eventTitle) => {
    setPendingDeletePhoto({ publicId, eventTitle });
  };

  const totalPhotos = events.reduce((acc, ev) => acc + (ev.photos?.length || 0), 0);

  return (
    <section className="flex flex-col gap-5" aria-label="Event Gallery Management">
      {/* Quick Summary */}
      <div className="grid grid-cols-2 gap-3 sm:max-w-md sm:gap-4">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-[#EFF6FF] text-[#1D4ED8]">
            <IconPhoto className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[12px] font-semibold text-slate-500">Event Albums</p>
            <p className="font-display text-[22px] font-extrabold leading-tight text-[#1E3A8A]">
              {loading ? '—' : events.length}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-[#ECFDF5] text-[#15803D]">
            <IconUpload className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[12px] font-semibold text-slate-500">Total Photos</p>
            <p className="font-display text-[22px] font-extrabold leading-tight text-[#15803D]">
              {loading ? '—' : totalPhotos}
            </p>
          </div>
        </div>
      </div>

      {/* Upload Card */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-[18px] font-bold text-[#1E3A8A]">
              Upload Gallery Photos
            </h2>
            <p className="mt-0.5 text-[13px] text-slate-500">
              Drag &amp; drop photos below or pick files from your device.
            </p>
          </div>
          <Link
            to="/gallery"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[38px] w-fit items-center gap-1.5 rounded-full border border-blue-200 bg-[#EFF6FF] px-4 text-[13px] font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-100"
          >
            <span>View Gallery Page</span>
            <IconExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {!configured && !loading && (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-[#FFFBEB] px-4 py-3 text-[13px] font-medium text-amber-900">
            Cloudinary is not configured yet on the backend. Add your Cloudinary credentials in Render environment variables to upload photos.
          </div>
        )}

        <form onSubmit={handleUpload} className="mt-5 space-y-5">
          {/* Destination Toggle */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-[13px] font-semibold text-slate-700">Destination Event</span>
              <div className="mt-1.5 inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setMode('new')}
                  className={`rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all ${
                    mode === 'new'
                      ? 'bg-[#1D4ED8] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#1E3A8A]'
                  }`}
                >
                  New Event
                </button>
                <button
                  type="button"
                  disabled={events.length === 0}
                  onClick={() => setMode('existing')}
                  className={`rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all ${
                    mode === 'existing'
                      ? 'bg-[#1D4ED8] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#1E3A8A]'
                  } disabled:cursor-not-allowed disabled:opacity-45`}
                >
                  Existing Event ({events.length})
                </button>
              </div>
            </div>

            {mode === 'existing' && events.length > 0 ? (
              <label className="block">
                <span className="block text-[13px] font-semibold text-slate-700">Select Event Folder</span>
                <div className="group relative mt-1.5">
                  <select
                    value={selectedFolder}
                    onChange={(e) => setSelectedFolder(e.target.value)}
                    className={`${inputClass} cursor-pointer appearance-none pr-9`}
                  >
                    {events.map((ev) => (
                      <option key={ev.folder} value={ev.folder}>
                        {ev.title} ({ev.photos.length})
                      </option>
                    ))}
                  </select>
                  <IconChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 group-focus-within:text-[#1D4ED8]"
                    aria-hidden="true"
                  />
                </div>
              </label>
            ) : (
              <label className="block">
                <span className="block text-[13px] font-semibold text-slate-700">Event Title</span>
                <input
                  type="text"
                  value={newEventName}
                  onChange={(e) => setNewEventName(e.target.value)}
                  placeholder="e.g. Blood Donation Camp 2026"
                  className={`${inputClass} mt-1.5`}
                />
              </label>
            )}
          </div>

          {/* Drag & Drop File Selector */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-slate-700">
                Event Photographs{' '}
                <span className="font-normal text-slate-400">
                  (JPG, PNG, WebP · up to {MAX_GALLERY_FILES} images, 10 MB each)
                </span>
              </span>
              {queuedFiles.length > 0 && (
                <button
                  type="button"
                  onClick={clearQueue}
                  className="text-[12.5px] font-semibold text-[#E11D48] hover:underline"
                >
                  Clear selected ({queuedFiles.length})
                </button>
              )}
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-4 py-8 text-center transition-all ${
                isDragging
                  ? 'border-[#1D4ED8] bg-blue-50/90 scale-[1.005]'
                  : 'border-blue-200 bg-[#F4F8FF]/70 hover:border-[#1D4ED8] hover:bg-[#EFF6FF]'
              }`}
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#1D4ED8] shadow-sm ring-1 ring-blue-100">
                <IconUpload className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="mt-3 font-display text-[15px] font-bold text-[#1E3A8A]">
                {isDragging ? 'Drop your photos right here!' : 'Click to browse or drag & drop photos'}
              </span>
              <span className="mt-0.5 text-[12.5px] text-slate-500">
                Uploaded directly to Cloudinary and shown live on /gallery
              </span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFilePick}
                className="sr-only"
              />
            </label>

            {queuedFiles.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {queuedFiles.map((item) => (
                  <div
                    key={item.id}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                      <img
                        src={item.preview}
                        alt={item.file.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeQueuedFile(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-600 shadow-sm transition-colors hover:border-rose-300 hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                    >
                      <IconX className="h-3.5 w-3.5" />
                    </button>
                    <p className="truncate px-2.5 py-1.5 text-[12px] text-slate-500">
                      {item.file.name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={uploading || !queuedFiles.length || !configured}
              className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-6 py-2 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(29,78,216,0.6)] transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {uploading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                  <span>Uploading to Cloudinary…</span>
                </>
              ) : (
                <>
                  <IconPhoto className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {queuedFiles.length > 0
                      ? `Upload ${queuedFiles.length} ${queuedFiles.length === 1 ? 'Photo' : 'Photos'}`
                      : 'Upload to Gallery'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Existing Event Albums */}
      <div className="space-y-3.5">
        <h3 className="font-display text-[17px] font-bold text-[#1E3A8A]">
          Uploaded Event Albums ({events.length})
        </h3>

        {loading ? (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 text-center text-[14px] text-slate-500 shadow-soft">
            Loading Cloudinary gallery albums…
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center shadow-soft">
            <p className="font-display text-[15.5px] font-bold text-[#1E3A8A]">
              {configured
                ? 'No event folders uploaded yet.'
                : 'Gallery albums will appear once Cloudinary credentials are configured.'}
            </p>
            <p className="mt-1 text-[13px] text-slate-500">
              Use the uploader above to create an event album and upload photographs.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((ev) => {
              const isOpen = Boolean(openFolders[ev.folder]);
              return (
                <div
                  key={ev.folder}
                  className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFolders((cur) => ({ ...cur, [ev.folder]: !cur[ev.folder] }))}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#EFF6FF]/50"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      {/* Mini thumbnail stack preview */}
                      <div className="hidden shrink-0 -space-x-2.5 sm:flex">
                        {ev.photos.slice(0, 3).map((p) => (
                          <img
                            key={p.publicId}
                            src={p.url}
                            alt=""
                            loading="lazy"
                            className="h-9 w-9 rounded-lg border-2 border-white object-cover shadow-sm"
                          />
                        ))}
                        {ev.photos.length === 0 && (
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                            <IconPhoto className="h-4 w-4" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="block truncate font-display text-[16px] font-bold text-[#1E3A8A]">
                          {ev.title}
                        </span>
                        <span className="inline-flex rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11.5px] font-semibold text-[#1D4ED8]">
                          {ev.photos.length} {ev.photos.length === 1 ? 'photo' : 'photos'}
                        </span>
                      </div>
                    </div>
                    <IconChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#1D4ED8]' : 'rotate-0'
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 bg-[#F8FBFF]/60 p-5">
                      {ev.photos.length === 0 ? (
                        <p className="text-[13px] text-slate-500">No photos in this folder yet.</p>
                      ) : (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                          {ev.photos.map((photo) => (
                            <div
                              key={photo.publicId}
                              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                            >
                              <img
                                src={photo.url}
                                alt={ev.title}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                              />
                              <button
                                type="button"
                                disabled={deletingId === photo.publicId}
                                onClick={() => handleDeletePhoto(photo.publicId, ev.title)}
                                aria-label={`Delete photo from ${ev.title}`}
                                className="absolute right-1.5 top-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-600 shadow-sm transition-colors hover:border-rose-300 hover:bg-[#FFF1F2] hover:text-[#E11D48] disabled:opacity-50"
                              >
                                <IconTrash className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AdminConfirmModal
        open={Boolean(pendingDeletePhoto)}
        tone="danger"
        loading={Boolean(
          pendingDeletePhoto && deletingId === pendingDeletePhoto.publicId
        )}
        title="Delete Event Photo"
        description={`Remove this photo from "${
          pendingDeletePhoto?.eventTitle || 'Event Gallery'
        }" in Cloudinary? This cannot be undone.`}
        confirmLabel="Delete"
        onCancel={() => setPendingDeletePhoto(null)}
        onConfirm={confirmDeletePhoto}
      />
    </section>
  );
};

export default GalleryAdminSection;
