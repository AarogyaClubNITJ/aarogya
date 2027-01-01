const cloudinary = require('../cloudinary');
const { isCloudinaryConfigured, uploadBufferImage } = require('../utils/alumniUpload');

const sanitizeEventSegment = (value = '') =>
  String(value)
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);

const sortEventsByNumericPrefix = (a, b) => {
  const numA = parseInt(a.folder.match(/\d+/)?.[0] || '999', 10);
  const numB = parseInt(b.folder.match(/\d+/)?.[0] || '999', 10);
  if (numA !== numB) return numA - numB;
  return a.title.localeCompare(b.title);
};

const getAdminGallery = async (_req, res) => {
  if (!isCloudinaryConfigured()) {
    return res.json({ configured: false, events: [] });
  }

  try {
    const [searchResult, subFoldersResult] = await Promise.all([
      cloudinary.search
        .expression('asset_folder:Events/*')
        .sort_by('created_at', 'desc')
        .max_results(500)
        .execute(),
      cloudinary.api.sub_folders('Events').catch(() => ({ folders: [] })),
    ]);

    const eventMap = new Map();

    (subFoldersResult?.folders || []).forEach((folderObj) => {
      const folderPath = folderObj.path || `Events/${folderObj.name}`;
      if (!eventMap.has(folderPath)) {
        eventMap.set(folderPath, []);
      }
    });

    (searchResult?.resources || []).forEach((image) => {
      const folderPath = image.asset_folder;
      if (!folderPath) return;
      if (!eventMap.has(folderPath)) {
        eventMap.set(folderPath, []);
      }
      eventMap.get(folderPath).push({
        publicId: image.public_id,
        url: image.secure_url,
        createdAt: image.created_at,
      });
    });

    const events = Array.from(eventMap.entries())
      .map(([folder, photos]) => {
        const folderName = folder.split('/').pop() || folder;
        return {
          folder,
          title: folderName.replace(/^\d+-/, ''),
          photos: photos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
        };
      })
      .sort(sortEventsByNumericPrefix);

    return res.json({ configured: true, events });
  } catch (error) {
    console.error('Admin gallery fetch error:', error);
    return res.status(502).json({
      message: error?.message || 'Unable to load gallery images from Cloudinary.',
    });
  }
};

const uploadAdminGalleryImages = async (req, res) => {
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({
      message:
        'Cloudinary is not configured yet. Please add your Cloudinary credentials on the backend before uploading gallery images.',
    });
  }

  const files = req.files || [];
  if (!files.length) {
    return res.status(400).json({ message: 'Please select at least one image to upload.' });
  }

  const rawFolder = typeof req.body?.eventFolder === 'string' ? req.body.eventFolder.trim() : '';
  const rawName = sanitizeEventSegment(req.body?.eventName || '');

  let targetAssetFolder = '';
  if (rawFolder) {
    if (!rawFolder.startsWith('Events/') || rawFolder.includes('..')) {
      return res.status(400).json({ message: 'Invalid Cloudinary event folder path.' });
    }
    const cleanSub = sanitizeEventSegment(rawFolder.slice('Events/'.length));
    if (!cleanSub) {
      return res.status(400).json({ message: 'Please choose a valid event folder.' });
    }
    targetAssetFolder = `Events/${cleanSub}`;
  } else if (rawName) {
    targetAssetFolder = `Events/${rawName}`;
  } else {
    return res.status(400).json({ message: 'Please choose an event or enter a new event title.' });
  }

  try {
    const uploaded = [];
    for (const file of files) {
      const result = await uploadBufferImage(file, {
        assetFolder: targetAssetFolder,
        returnFullResult: true,
      });
      uploaded.push({
        publicId: result.public_id,
        url: result.secure_url,
      });
    }

    const displayTitle = targetAssetFolder.split('/').pop().replace(/^\d+-/, '');
    return res.status(201).json({
      message: `Uploaded ${uploaded.length} ${uploaded.length === 1 ? 'photo' : 'photos'} to ${displayTitle}.`,
      folder: targetAssetFolder,
      title: displayTitle,
      uploaded,
    });
  } catch (error) {
    console.error('Admin gallery upload error:', error);
    return res.status(error?.statusCode || 500).json({
      message: error?.message || 'Unable to upload gallery photos to Cloudinary.',
    });
  }
};

const deleteAdminGalleryPhoto = async (req, res) => {
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({ message: 'Cloudinary is not configured yet.' });
  }

  const publicId = typeof req.body?.publicId === 'string' ? req.body.publicId.trim() : '';
  if (!publicId) {
    return res.status(400).json({ message: 'Image publicId is required.' });
  }

  try {
    const resource = await cloudinary.api.resource(publicId, { resource_type: 'image' });
    const folderPath = resource?.asset_folder || resource?.folder || '';
    if (!folderPath.startsWith('Events/') && !publicId.startsWith('Events/')) {
      return res.status(403).json({ message: 'Only Event Gallery assets can be removed from here.' });
    }
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true });
    return res.json({ success: true });
  } catch (error) {
    console.error('Admin gallery delete error:', error);
    return res.status(error?.http_code || 500).json({
      message: error?.message || 'Unable to remove gallery photo.',
    });
  }
};

module.exports = {
  getAdminGallery,
  uploadAdminGalleryImages,
  deleteAdminGalleryPhoto,
};
