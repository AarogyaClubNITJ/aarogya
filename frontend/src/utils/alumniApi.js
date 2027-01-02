const rawOrigin = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? 'https://aarogya-7put.onrender.com' : 'http://localhost:5001')
).trim();

export const API_ORIGIN = rawOrigin.replace(/\/$/, '').replace(/\/api$/, '');

export const resolveMediaUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('/uploads/')) return `${API_ORIGIN}${url}`;
  return url;
};

const parseJsonSafe = async (response) => {
  try {
    return await response.json();
  } catch {
    return {};
  }
};

const requestJson = async (path, options = {}) => {
  const response = await fetch(`${API_ORIGIN}${path}`, options);
  const data = await parseJsonSafe(response);
  if (!response.ok) {
    const error = new Error(
      data.errors?.join(' ') || data.message || data.error || 'Unable to complete request.'
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
};

const adminHeaders = (token, extra = {}) => ({
  Authorization: `Bearer ${token}`,
  ...extra,
});

export const alumniApi = {
  // Public Alumni Network
  list: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return requestJson(`/api/alumni${qs ? `?${qs}` : ''}`);
  },

  getById: (id) => requestJson(`/api/alumni/${encodeURIComponent(id)}`),

  register: (formData) =>
    requestJson('/api/alumni/register', {
      method: 'POST',
      body: formData,
    }),

  // Public Hall of Fame
  listHallOfFame: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return requestJson(`/api/hall-of-fame${qs ? `?${qs}` : ''}`);
  },

  getHallOfFameById: (id) => requestJson(`/api/hall-of-fame/${encodeURIComponent(id)}`),

  adminLogin: (email, password) =>
    requestJson('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }),

  adminChangePassword: (token, oldPassword, newPassword) =>
    requestJson('/api/admin/change-password', {
      method: 'POST',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ oldPassword, newPassword }),
    }),

  adminLoginHistory: (token, limit = 50) =>
    requestJson(`/api/admin/login-history?limit=${encodeURIComponent(limit)}`, {
      headers: adminHeaders(token),
    }),

  // Admin Alumni Management
  adminList: (token, params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return requestJson(`/api/admin/alumni${qs ? `?${qs}` : ''}`, {
      headers: adminHeaders(token),
    });
  },

  adminCreate: (token, payload) =>
    requestJson('/api/admin/alumni', {
      method: 'POST',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),

  adminSeedCurrentAlumni: (token) =>
    requestJson('/api/admin/alumni/seed-current', {
      method: 'POST',
      headers: adminHeaders(token),
    }),

  adminUpdate: (token, id, payload) =>
    requestJson(`/api/admin/alumni/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),

  adminUpdateStatus: (token, id, status, rejectionReason = '') =>
    requestJson(`/api/admin/alumni/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status, rejectionReason }),
    }),

  adminToggleVisibility: (token, id, value) =>
    requestJson(`/api/admin/alumni/${encodeURIComponent(id)}/visibility`, {
      method: 'PATCH',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ value }),
    }),

  adminToggleFeatured: (token, id, value) =>
    requestJson(`/api/admin/alumni/${encodeURIComponent(id)}/feature`, {
      method: 'PATCH',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ value }),
    }),

  adminDelete: (token, id) =>
    requestJson(`/api/admin/alumni/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: adminHeaders(token),
    }),

  adminUploadAlumniImage: (token, file) => {
    const body = new FormData();
    body.append('image', file);
    return requestJson('/api/admin/alumni/upload-image', {
      method: 'POST',
      headers: adminHeaders(token),
      body,
    });
  },

  // Admin Hall of Fame Management
  adminListHallOfFame: (token) =>
    requestJson('/api/admin/hall-of-fame', {
      headers: adminHeaders(token),
    }),

  adminCreateHallOfFame: (token, payload) =>
    requestJson('/api/admin/hall-of-fame', {
      method: 'POST',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),

  adminUpdateHallOfFame: (token, id, payload) =>
    requestJson(`/api/admin/hall-of-fame/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),

  adminToggleHallOfFameFeatured: (token, id, value) =>
    requestJson(`/api/admin/hall-of-fame/${encodeURIComponent(id)}/feature`, {
      method: 'PATCH',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ value }),
    }),

  adminToggleHallOfFamePublished: (token, id, value) =>
    requestJson(`/api/admin/hall-of-fame/${encodeURIComponent(id)}/publish`, {
      method: 'PATCH',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ value }),
    }),

  adminDeleteHallOfFame: (token, id) =>
    requestJson(`/api/admin/hall-of-fame/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: adminHeaders(token),
    }),

  adminUploadHallOfFameImage: (token, file) => {
    const body = new FormData();
    body.append('image', file);
    return requestJson('/api/admin/hall-of-fame/upload-image', {
      method: 'POST',
      headers: adminHeaders(token),
      body,
    });
  },

  // Admin Event Gallery (Cloudinary)
  adminListGallery: (token) =>
    requestJson('/api/admin/gallery', {
      headers: adminHeaders(token),
    }),

  adminUploadGallery: (token, formData) =>
    requestJson('/api/admin/gallery/upload', {
      method: 'POST',
      headers: adminHeaders(token),
      body: formData,
    }),

  adminDeleteGalleryPhoto: (token, publicId) =>
    requestJson('/api/admin/gallery/photo', {
      method: 'DELETE',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ publicId }),
    }),

  // Website Popups / Announcements
  getActivePopup: () => requestJson('/api/popup/active'),

  getPublicLinks: () => requestJson('/api/links'),

  adminListLinks: (token) =>
    requestJson('/api/admin/links', {
      headers: adminHeaders(token),
    }),

  adminCreateLink: (token, payload) =>
    requestJson('/api/admin/links', {
      method: 'POST',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),

  adminUpdateLink: (token, id, payload) =>
    requestJson(`/api/admin/links/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),

  adminToggleLink: (token, id, value) =>
    requestJson(`/api/admin/links/${encodeURIComponent(id)}/active`, {
      method: 'PATCH',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ value }),
    }),

  adminMoveLink: (token, id, direction) =>
    requestJson(`/api/admin/links/${encodeURIComponent(id)}/move`, {
      method: 'PATCH',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ direction }),
    }),

  adminDeleteLink: (token, id) =>
    requestJson(`/api/admin/links/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: adminHeaders(token),
    }),

  adminListPopups: (token) =>
    requestJson('/api/admin/popups', {
      headers: adminHeaders(token),
    }),

  adminCreatePopup: (token, payload) =>
    requestJson('/api/admin/popups', {
      method: 'POST',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),

  adminUpdatePopup: (token, id, payload) =>
    requestJson(`/api/admin/popups/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),

  adminTogglePopupActive: (token, id, value) =>
    requestJson(`/api/admin/popups/${encodeURIComponent(id)}/active`, {
      method: 'PATCH',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ value }),
    }),

  adminDeletePopup: (token, id) =>
    requestJson(`/api/admin/popups/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: adminHeaders(token),
    }),

  adminUploadPopupPoster: (token, file) => {
    const body = new FormData();
    body.append('poster', file);
    return requestJson('/api/admin/popups/upload-poster', {
      method: 'POST',
      headers: adminHeaders(token),
      body,
    });
  },

  // Public Team
  listTeam: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return requestJson(`/api/team${qs ? `?${qs}` : ''}`);
  },

  // Admin Team Management
  adminListTeam: (token, params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return requestJson(`/api/admin/team${qs ? `?${qs}` : ''}`, {
      headers: adminHeaders(token),
    });
  },

  adminCreateTeamMember: (token, payload) =>
    requestJson('/api/admin/team', {
      method: 'POST',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),

  adminUpdateTeamMember: (token, id, payload) =>
    requestJson(`/api/admin/team/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    }),

  adminToggleTeamVisibility: (token, id, value) =>
    requestJson(`/api/admin/team/${encodeURIComponent(id)}/visibility`, {
      method: 'PATCH',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ value }),
    }),

  adminMoveTeamMember: (token, id, direction) =>
    requestJson(`/api/admin/team/${encodeURIComponent(id)}/move`, {
      method: 'PATCH',
      headers: adminHeaders(token, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ direction }),
    }),

  adminDeleteTeamMember: (token, id) =>
    requestJson(`/api/admin/team/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: adminHeaders(token),
    }),

  adminUploadTeamImage: (token, file) => {
    const body = new FormData();
    body.append('image', file);
    return requestJson('/api/admin/team/upload-image', {
      method: 'POST',
      headers: adminHeaders(token),
      body,
    });
  },
};
