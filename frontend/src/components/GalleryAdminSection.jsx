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
import AdminConfirmModal from './AdminConfirmModal';

const MAX_GALLERY_FILES = 20;
const MAX_GALLERY_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const inputClass =
  'h-[40px] sm:h-[42px] w-full rounded-[6px] border border-[#E5EAF0] bg-white px-3.5 text-[14px] font-normal text-[#172B45] placeholder:text-[#718096] transition-colors hover:border-[#1D456D]/50 focus:border-[#12345A] focus:outline-none focus:ring-2 focus:ring-[#12345A]/15';

const GalleryAdminSection = ({ token, onAuthError }) => {
  const [configured, setConfigured] = useState(true);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [mode, setMode] = useState('new');
  const [selectedFolder, setSelectedFolder] = useState('');
  const [newEventName, setNewEventName] = useState('');
  const [queuedFiles, setQueuedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [pendingDeletePhoto, setPendingDeletePhoto] = useState(null);
  const [openFolders, setOpenFolders] = useState({});
  const [notice, setNotice] = useState({ error: '', message: '' });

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
      setNotice({ error: err.message || 'Unable to load Cloudinary gallery.', message: '' });
    } finally {
      setLoading(false);
    }
  }, [token, onAuthError]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  useEffect(() => {
    return () => {
      queuedFiles.forEach((item) => URL.revokeObjectURL(item.preview));
    };
  }, [queuedFiles]);

  const handleFilePick = (event) => {
    const picked = Array.from(event.target.files || []);
    event.target.value = '';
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

    setNotice({ error: errors[0] || '', message: '' });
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
    setNotice({ error: '', message: '' });

    if (!queuedFiles.length) {
      setNotice({ error: 'Please select at least one photo to upload.', message: '' });
      return;
    }

    if (mode === 'existing' && !selectedFolder) {
      setNotice({ error: 'Please select an existing event folder.', message: '' });
      return;
    }

    if (mode === 'new' && !newEventName.trim()) {
      setNotice({ error: 'Please enter a name for the event.', message: '' });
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
      setNotice({ error: '', message: res.message || 'Gallery images uploaded to Cloudinary.' });
      await loadGallery();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      setNotice({ error: err.message || 'Failed to upload gallery images.', message: '' });
    } finally {
      setUploading(false);
    }
  };

  const confirmDeletePhoto = async () => {
    if (!pendingDeletePhoto?.publicId) return;
    const { publicId } = pendingDeletePhoto;
    setDeletingId(publicId);
    setNotice({ error: '', message: '' });
    try {
      await alumniApi.adminDeleteGalleryPhoto(token, publicId);
      setNotice({ error: '', message: 'Photo removed from gallery.' });
      setPendingDeletePhoto(null);
      await loadGallery();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      setNotice({ error: err.message || 'Unable to delete photo.', message: '' });
      setPendingDeletePhoto(null);
    } finally {
      setDeletingId('');
    }
  };

  const handleDeletePhoto = (publicId, eventTitle) => {
    setPendingDeletePhoto({ publicId, eventTitle });
  };

  return (
    <section className="space-y-6" aria-label="Event Gallery Management">
      {/* Upload Card */}
      <div className="rounded-[10px] border border-[#E5EAF0] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5EAF0] pb-4">
          <div>
            <h2 className="text-[18px] font-semibold text-[#12345A]">Upload Gallery Photos</h2>
            <p className="mt-1 text-[14px] font-normal text-[#718096]">
              Photos are stored in Cloudinary under <span className="font-medium text-[#172B45]">Events</span> and appear directly on the public Gallery page.
            </p>
          </div>
          <Link
            to="/gallery"
            className="inline-flex min-h-[38px] w-fit items-center gap-1.5 rounded-[6px] border border-[#E5EAF0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#172B45] transition-colors hover:border-[#12345A] hover:text-[#12345A]"
          >
            <span>View Gallery Page</span>
            <IconExternalLink className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {!configured && !loading && (
          <div className="mt-4 rounded-[6px] border border-[#B89B62] bg-[#F7F9FC] px-4 py-3 text-[13px] font-medium text-[#172B45]">
            Cloudinary is not configured yet on the backend. Add your Cloudinary key to upload gallery and alumni images.
          </div>
        )}

        {notice.error && (
          <div role="alert" className="mt-4 rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
            {notice.error}
          </div>
        )}

        {notice.message && (
          <div role="status" className="mt-4 rounded-[6px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800">
            {notice.message}
          </div>
        )}

        <form onSubmit={handleUpload} className="mt-5 space-y-5">
          {/* Destination Toggle */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-[13px] font-medium text-[#172B45]">Destination Event</span>
              <div className="mt-1.5 inline-flex rounded-[6px] border border-[#E5EAF0] bg-[#F7F9FC] p-1">
                <button
                  type="button"
                  onClick={() => setMode('new')}
                  className={`rounded-[4px] px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                    mode === 'new'
                      ? 'bg-[#12345A] text-white'
                      : 'text-[#718096] hover:text-[#172B45]'
                  }`}
                >
                  New Event
                </button>
                <button
                  type="button"
                  disabled={events.length === 0}
                  onClick={() => setMode('existing')}
                  className={`rounded-[4px] px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                    mode === 'existing'
                      ? 'bg-[#12345A] text-white'
                      : 'text-[#718096] hover:text-[#172B45]'
                  } disabled:cursor-not-allowed disabled:opacity-45`}
                >
                  Existing Event ({events.length})
                </button>
              </div>
            </div>

            {mode === 'existing' && events.length > 0 ? (
              <label className="block">
                <span className="block text-[13px] font-medium text-[#172B45]">Select Event Folder</span>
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
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096] group-focus-within:text-[#12345A]"
                    aria-hidden="true"
                  />
                </div>
              </label>
            ) : (
              <label className="block">
                <span className="block text-[13px] font-medium text-[#172B45]">Event Title</span>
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

          {/* File Selector */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-[#172B45]">
                Event Photographs (JPG, PNG, WebP · up to {MAX_GALLERY_FILES} images, max 10 MB each)
              </span>
              {queuedFiles.length > 0 && (
                <button
                  type="button"
                  onClick={clearQueue}
                  className="text-[13px] font-medium text-[#718096] hover:text-[#12345A] hover:underline"
                >
                  Clear selected ({queuedFiles.length})
                </button>
              )}
            </div>

            <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-[8px] border border-dashed border-[#E5EAF0] bg-[#F7F9FC] px-4 py-6 text-center transition-colors hover:border-[#12345A]/60">
              <IconUpload className="h-6 w-6 text-[#12345A]" aria-hidden="true" />
              <span className="mt-2 text-[14px] font-medium text-[#172B45]">
                Choose photos to upload
              </span>
              <span className="mt-0.5 text-[13px] font-normal text-[#718096]">
                Selected photos are uploaded directly to Cloudinary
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
                    className="group relative overflow-hidden rounded-[8px] border border-[#E5EAF0] bg-[#F7F9FC]"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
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
                      className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-[6px] bg-white/95 text-[#172B45] border border-[#E5EAF0] hover:text-red-600"
                    >
                      <IconX className="h-3.5 w-3.5" />
                    </button>
                    <p className="truncate px-2 py-1.5 text-[13px] font-normal text-[#718096]">
                      {item.file.name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end border-t border-[#E5EAF0] pt-4">
            <button
              type="submit"
              disabled={uploading || !queuedFiles.length || !configured}
              className="inline-flex min-h-[40px] w-fit items-center gap-2 rounded-[6px] bg-[#12345A] px-5 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#1D456D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <IconPhoto className="h-4 w-4" aria-hidden="true" />
              <span>{uploading ? 'Uploading to Cloudinary…' : 'Upload to Gallery'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Existing Event Albums */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-semibold text-[#12345A]">
            Uploaded Event Albums ({events.length})
          </h3>
        </div>

        {loading ? (
          <div className="rounded-[10px] border border-[#E5EAF0] bg-white p-6 text-center text-[14px] text-[#718096]">
            Loading Cloudinary gallery albums…
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-[10px] border border-[#E5EAF0] bg-white p-8 text-center">
            <p className="text-[14px] font-medium text-[#172B45]">
              {configured
                ? 'No event folders uploaded under Events/ yet.'
                : 'Gallery albums will appear once Cloudinary credentials are configured.'}
            </p>
            <p className="mt-1 text-[13px] font-normal text-[#718096]">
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
                  className="overflow-hidden rounded-[10px] border border-[#E5EAF0] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFolders((cur) => ({ ...cur, [ev.folder]: !cur[ev.folder] }))}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F7F9FC]"
                  >
                    <div className="flex flex-wrap items-baseline gap-3">
                      <span className="text-[18px] font-semibold text-[#12345A]">
                        {ev.title}
                      </span>
                      <span className="text-[13px] font-normal text-[#718096]">
                        {ev.photos.length} {ev.photos.length === 1 ? 'photo' : 'photos'}
                      </span>
                    </div>
                    <IconChevronDown
                      className={`h-4 w-4 shrink-0 text-[#718096] transition-transform ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#E5EAF0] p-5">
                      {ev.photos.length === 0 ? (
                        <p className="text-[13px] text-[#718096]">No photos in this folder yet.</p>
                      ) : (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                          {ev.photos.map((photo) => (
                            <div
                              key={photo.publicId}
                              className="group relative aspect-[4/3] overflow-hidden rounded-[8px] border border-[#E5EAF0] bg-[#F7F9FC]"
                            >
                              <img
                                src={photo.url}
                                alt={ev.title}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                              />
                              <button
                                type="button"
                                disabled={deletingId === photo.publicId}
                                onClick={() => handleDeletePhoto(photo.publicId, ev.title)}
                                aria-label={`Delete photo from ${ev.title}`}
                                className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[#E5EAF0] bg-white/95 text-[#172B45] transition-colors hover:border-red-300 hover:text-red-600 disabled:opacity-50"
                              >
                                <IconTrash className="h-3.5 w-3.5" />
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
