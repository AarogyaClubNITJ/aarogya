import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconSparkles, IconX } from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import { AAROGYA_POSITIONS, validateClientImageFile } from '../utils/alumniConstants';
import { AlumniPortrait } from './AlumniShared';

const fieldClass =
  'mt-1.5 min-h-[42px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-3.5 text-[14px] text-slate-900 outline-none transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:ring-4 focus:ring-[#1D4ED8]/10';

const TIER_ORDER = [
  { key: 'coordinator', label: 'Coordinator', match: /coordinator|president|secretary/i },
  { key: 'mentor', label: 'Mentor', match: /mentor/i },
  { key: 'head', label: 'Head', match: /\bhead\b/i },
  { key: 'lead', label: 'Lead', match: /\blead\b/i },
  { key: 'executive', label: 'Executive', match: /executive/i },
  { key: 'volunteer', label: 'Volunteer', match: /volunteer/i },
];

const DEPT_LIST = [
  'Student Coordinator',
  'Mentor',
  'Technical',
  'Outreach',
  'Management',
  'Design',
  'Social Media',
  'Content',
];

const getTierIndex = (position = '') => {
  const idx = TIER_ORDER.findIndex((t) => t.match.test(position));
  return idx === -1 ? TIER_ORDER.length : idx;
};

const getTierLabel = (position = '') => {
  const idx = getTierIndex(position);
  return idx < TIER_ORDER.length ? TIER_ORDER[idx].label : 'Member';
};

const getDepartment = (position = '') => {
  const lower = position.toLowerCase();
  const known = DEPT_LIST.find((dept) => lower.includes(dept.toLowerCase()));
  if (known) return known;
  // Strip seniority words for custom departments (e.g. "Finance Head" -> "Finance")
  const stripped = position
    .replace(/\b(student|coordinator|president|vice|general|joint|secretary|mentor|head|lead|executive|volunteer|member)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return stripped || 'Other';
};

const formatRange = (serials = []) => {
  if (!serials.length) return '';
  const min = Math.min(...serials);
  const max = Math.max(...serials);
  return min === max ? `#${min}` : `#${min}–#${max}`;
};

const buildSenioritySuggestion = (positionInput, members, editingId) => {
  const list = members
    .map((m, idx) => ({ ...m, serial: idx + 1 }))
    .filter((m) => m._id !== editingId);

  // Build department -> tier breakdown from the live ordered list
  const deptMap = new Map();
  list.forEach((m) => {
    const dept = getDepartment(m.position || '');
    if (!deptMap.has(dept)) {
      deptMap.set(dept, { dept, serials: [], tiers: {} });
    }
    const entry = deptMap.get(dept);
    entry.serials.push(m.serial);
    const tierLabel = getTierLabel(m.position || '');
    if (!entry.tiers[tierLabel]) entry.tiers[tierLabel] = [];
    entry.tiers[tierLabel].push(m.serial);
  });

  const departmentSummary = Array.from(deptMap.values()).map((entry) => ({
    dept: entry.dept,
    range: formatRange(entry.serials),
    tiers: Object.entries(entry.tiers)
      .sort(([a], [b]) => getTierIndex(a) - getTierIndex(b))
      .map(([tier, serials]) => `${tier} ${formatRange(serials)}`)
      .join(' · '),
    firstSerial: Math.min(...entry.serials),
    lastSerial: Math.max(...entry.serials),
  }));

  const pos = positionInput.trim();
  if (!pos || list.length === 0) {
    return {
      suggestedSerial: list.length + 1,
      reason: list.length
        ? 'Enter a position to get a seniority-based serial suggestion.'
        : 'First team member will be placed at #1.',
      deptDetail: '',
      departmentSummary,
    };
  }

  const targetDept = getDepartment(pos);
  const targetTier = getTierIndex(pos);
  const targetTierName = getTierLabel(pos);

  // 1. Exact position match (e.g. "Technical Lead")
  const exactMatches = list.filter((m) => (m.position || '').trim().toLowerCase() === pos.toLowerCase());
  if (exactMatches.length > 0) {
    const lastSerial = Math.max(...exactMatches.map((m) => m.serial));
    const deptEntry = departmentSummary.find((d) => d.dept.toLowerCase() === targetDept.toLowerCase());
    return {
      suggestedSerial: lastSerial + 1,
      reason: `Existing "${exactMatches[0].position}" ${exactMatches.length === 1 ? 'is' : 'are'} at ${formatRange(exactMatches.map((m) => m.serial))}. Place right after at #${lastSerial + 1}.`,
      deptDetail: deptEntry ? `${deptEntry.dept}: ${deptEntry.tiers}` : '',
      departmentSummary,
    };
  }

  // 2. Same department, seniority-aware placement (Head -> Lead -> Executive)
  const sameDept = list.filter((m) => getDepartment(m.position || '').toLowerCase() === targetDept.toLowerCase());
  if (sameDept.length > 0) {
    const seniors = sameDept.filter((m) => getTierIndex(m.position || '') < targetTier);
    const juniors = sameDept.filter((m) => getTierIndex(m.position || '') > targetTier);
    const deptEntry = departmentSummary.find((d) => d.dept.toLowerCase() === targetDept.toLowerCase());

    if (seniors.length > 0) {
      const afterSenior = Math.max(...seniors.map((m) => m.serial));
      return {
        suggestedSerial: afterSenior + 1,
        reason: `${targetDept} seniority puts ${targetTierName} after ${formatRange(seniors.map((m) => m.serial))}${juniors.length ? ` and before ${formatRange(juniors.map((m) => m.serial))}` : ''}.`,
        deptDetail: deptEntry ? `${deptEntry.dept}: ${deptEntry.tiers}` : '',
        departmentSummary,
      };
    }

    if (juniors.length > 0) {
      const beforeJunior = Math.min(...juniors.map((m) => m.serial));
      return {
        suggestedSerial: beforeJunior,
        reason: `${targetDept} seniority puts ${targetTierName} before ${formatRange(juniors.map((m) => m.serial))}.`,
        deptDetail: deptEntry ? `${deptEntry.dept}: ${deptEntry.tiers}` : '',
        departmentSummary,
      };
    }
  }

  // 3. No department match — place based on global seniority tier
  const sameTier = list.filter((m) => getTierIndex(m.position || '') === targetTier);
  if (sameTier.length > 0) {
    const lastSameTier = Math.max(...sameTier.map((m) => m.serial));
    return {
      suggestedSerial: lastSameTier + 1,
      reason: `No "${targetDept}" group yet. ${targetTierName} roles currently span ${sameTier.map((m) => `#${m.serial}`).slice(0, 6).join(', ')}${sameTier.length > 6 ? '…' : ''} — suggested end of list (#${list.length + 1}) or #${lastSameTier + 1}.`,
      deptDetail: '',
      departmentSummary,
    };
  }

  const seniorGlobal = list.filter((m) => getTierIndex(m.position || '') < targetTier);
  const suggested = seniorGlobal.length > 0 ? Math.max(...seniorGlobal.map((m) => m.serial)) + 1 : 1;
  return {
    suggestedSerial: suggested,
    reason: `Suggested serial #${suggested} based on seniority order (${targetTierName}).`,
    deptDetail: '',
    departmentSummary,
  };
};

const toFormState = (item, totalCount, members) => {
  if (!item) {
    return {
      name: '',
      position: '',
      profilePic: '',
      cloudinaryPublicId: '',
      objectPos: '50% 28%',
      serialNumber: totalCount + 1,
      isPublic: true,
    };
  }
  const liveIndex = members.findIndex((m) => m._id === item._id);
  return {
    name: item.name || '',
    position: item.position || '',
    profilePic: item.profilePic || '',
    cloudinaryPublicId: item.cloudinaryPublicId || '',
    objectPos: item.objectPos || '50% 28%',
    serialNumber: liveIndex >= 0 ? liveIndex + 1 : (item.displayOrder ?? 0) + 1,
    isPublic: item.isPublic !== undefined ? Boolean(item.isPublic) : true,
  };
};

const TeamAdminFormModal = ({ token, item, members = [], onClose, onSaved, onAuthError }) => {
  const isEditing = Boolean(item?._id);
  const [form, setForm] = useState(() => toFormState(item, members.length, members));
  const [manualOrder, setManualOrder] = useState(isEditing);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(toFormState(item, members.length, members));
    setManualOrder(Boolean(item?._id));
    setPhotoFile(null);
    setPhotoPreview('');
    setError('');
  }, [item, members.length]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, saving]);

  const suggestion = useMemo(
    () => buildSenioritySuggestion(form.position, members, item?._id),
    [form.position, members, item?._id]
  );

  // Auto-apply seniority suggestion while adding a new member unless admin edited serial manually
  useEffect(() => {
    if (!isEditing && !manualOrder && form.position.trim() && suggestion.suggestedSerial) {
      setForm((cur) => ({ ...cur, serialNumber: suggestion.suggestedSerial }));
    }
  }, [isEditing, manualOrder, form.position, suggestion.suggestedSerial]);

  const update = (field, value) => setForm((cur) => ({ ...cur, [field]: value }));

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const err = validateClientImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Member name is required.');
      return;
    }
    if (!form.position.trim()) {
      setError('Position is required.');
      return;
    }

    const parsedSerial = Number(form.serialNumber);
    const maxSerial = isEditing ? Math.max(1, members.length) : members.length + 1;
    const safeSerial = Number.isFinite(parsedSerial)
      ? Math.max(1, Math.min(Math.floor(parsedSerial), maxSerial))
      : maxSerial;

    setSaving(true);
    try {
      let profilePic = form.profilePic.trim();
      let cloudinaryPublicId = form.cloudinaryPublicId || '';

      if (photoFile) {
        const uploaded = await alumniApi.adminUploadTeamImage(token, photoFile);
        profilePic = uploaded.url;
        cloudinaryPublicId = uploaded.publicId || '';
      }

      const payload = {
        name: form.name.trim(),
        position: form.position.trim(),
        profilePic,
        cloudinaryPublicId,
        objectPos: form.objectPos.trim() || '50% 28%',
        displayOrder: safeSerial - 1,
        isPublic: form.isPublic,
      };

      if (isEditing) {
        await alumniApi.adminUpdateTeamMember(token, item._id, payload);
      } else {
        await alumniApi.adminCreateTeamMember(token, payload);
      }
      onSaved(isEditing ? 'Team member updated.' : `Team member added at #${safeSerial}.`);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      setError(err.message || 'Unable to save team member.');
    } finally {
      setSaving(false);
    }
  };

  const activePreview = photoPreview || form.profilePic;
  const maxSerial = isEditing ? Math.max(1, members.length) : members.length + 1;

  return createPortal(
    <div
      className="fixed inset-0 z-50 !m-0 flex items-center justify-center overflow-hidden overscroll-none bg-slate-900/45 p-3 font-sans backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit team member' : 'Add team member'}
    >
      <div className="mx-auto flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lift">
        <div className="h-1 w-full shrink-0 bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]" />
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="font-display text-[19px] font-bold text-[#1E3A8A]">
            {isEditing ? `Edit Member · ${item.name}` : 'Add Team Member'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-colors hover:border-blue-300 hover:bg-[#EFF6FF] hover:text-[#1E3A8A]"
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          data-lenis-prevent
          className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-6"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {/* Photo upload + live framing preview */}
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#E5EAF0] bg-[#F7F9FC] p-4">
            <div className="aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white">
              {activePreview ? (
                <img
                  src={activePreview}
                  alt={form.name || 'Preview'}
                  className="h-full w-full object-cover"
                  style={{ objectPosition: form.objectPos || '50% 28%' }}
                />
              ) : (
                <AlumniPortrait
                  src=""
                  alt={form.name}
                  className="h-full w-full"
                  textClassName="text-[18px]"
                />
              )}
            </div>
            <div className="min-w-[200px] flex-1 space-y-2">
              <span className="block text-[13px] font-semibold uppercase tracking-[0.12em] text-[#17399D]">
                Profile Photograph 
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileSelect}
                className="block w-full text-[13px] text-[#718096] file:mr-3 file:rounded-xl file:border file:border-[#E5EAF0] file:bg-white file:px-3 file:py-1.5 file:text-[13px] file:font-medium file:text-[#19378C]"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={form.profilePic}
                  onChange={(e) => {
                    update('profilePic', e.target.value);
                    update('cloudinaryPublicId', '');
                  }}
                  placeholder="Or paste image URL"
                  className="min-h-[38px] flex-1 rounded-xl border border-[#E5EAF0] bg-white px-3 text-[13px] text-[#19378C] outline-none focus:border-[#19378C]"
                />
                {(form.profilePic || photoPreview) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (photoPreview) URL.revokeObjectURL(photoPreview);
                      setPhotoFile(null);
                      setPhotoPreview('');
                      update('profilePic', '');
                      update('cloudinaryPublicId', '');
                    }}
                    className="rounded-xl border border-[#E5EAF0] bg-white px-3 py-1.5 text-[13px] font-medium text-[#718096] hover:border-[#19378C] hover:text-[#19378C]"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[13px] font-medium text-[#19378C]">Full Name *</span>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="e.g. Aman Gautam"
                className={fieldClass}
              />
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-[#19378C]">Position *</span>
              <input
                required
                list="team-positions"
                value={form.position}
                onChange={(e) => update('position', e.target.value)}
                placeholder="e.g. Technical Head"
                className={fieldClass}
              />
              <datalist id="team-positions">
                {AAROGYA_POSITIONS.filter((p) => p !== 'Other').map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-[#19378C]">
                Serial Number (#1 – #{maxSerial})
              </span>
              <input
                type="number"
                min="1"
                max={maxSerial}
                value={form.serialNumber}
                onChange={(e) => {
                  setManualOrder(true);
                  update('serialNumber', e.target.value);
                }}
                className={fieldClass}
              />
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-[#19378C]">Photo Framing (object-position)</span>
              <input
                type="text"
                value={form.objectPos}
                onChange={(e) => update('objectPos', e.target.value)}
                placeholder="50% 28%"
                className={fieldClass}
              />
            </label>
          </div>

          {/* Live Seniority & Placement Guide */}
          <div className="rounded-2xl border border-[#19378C]/15 bg-[#F4F7FF] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <IconSparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#19378C]" aria-hidden="true" />
                <div>
                  <p className="text-[13px] font-semibold text-[#19378C]">
                    Seniority Placement Suggestion
                    {form.position.trim() ? `: #${suggestion.suggestedSerial}` : ''}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#4A5A70]">{suggestion.reason}</p>
                  {suggestion.deptDetail && (
                    <p className="mt-1 text-[12px] font-medium text-[#19378C]">
                      {suggestion.deptDetail}
                    </p>
                  )}
                </div>
              </div>

              {form.position.trim() && Number(form.serialNumber) !== suggestion.suggestedSerial && (
                <button
                  type="button"
                  onClick={() => {
                    setManualOrder(false);
                    update('serialNumber', suggestion.suggestedSerial);
                  }}
                  className="shrink-0 rounded-xl bg-[#19378C] px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-[#17399D]"
                >
                  Use #{suggestion.suggestedSerial}
                </button>
              )}
            </div>

            {suggestion.departmentSummary.length > 0 && (
              <div className="mt-3 border-t border-[#19378C]/10 pt-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#718096]">
                  Current List Order (Senior → Junior)
                </p>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {suggestion.departmentSummary.map((entry) => (
                    <div
                      key={entry.dept}
                      className="rounded-xl border border-[#E5EAF0] bg-white px-2.5 py-1.5 text-[12px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#19378C]">{entry.dept}</span>
                        <span className="tabular-nums text-[11px] font-semibold text-[#718096]">
                          {entry.range}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#718096]">{entry.tiers}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Visibility controls */}
          <div className="flex flex-wrap gap-6 border-t border-[#E5EAF0] pt-4">
            <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[#19378C]">
              <input
                type="checkbox"
                checked={form.isPublic}
                onChange={(e) => update('isPublic', e.target.checked)}
                className="h-4 w-4 accent-[#19378C]"
              />
              Visible on public team page
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-full border border-slate-200 bg-white px-5 py-2 text-[13.5px] font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[40px] rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#1E3A8A] px-6 py-2 text-[13.5px] font-semibold text-white shadow-sm transition-all hover:opacity-95 disabled:opacity-50"
            >
              {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default TeamAdminFormModal;
