import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IconArrowUpRight,
  IconEdit,
  IconPlus,
  IconStar,
  IconTrash,
} from '@tabler/icons-react';
import { alumniApi, resolveMediaUrl } from '../utils/alumniApi';
import {
  HALL_OF_FAME_CATEGORIES,
  NITJ_DEPARTMENTS,
  validateClientImageFile,
} from '../utils/alumniConstants';
import { AlumniPortrait } from './AlumniShared';

const emptyHofForm = {
  mode: 'existing',
  alumniId: '',
  approveAlumni: true,
  newFullName: '',
  newGraduationYear: '',
  newDepartment: '',
  newProfileImage: '',
  newCurrentCompany: '',
  newCurrentDesignation: '',
  category: HALL_OF_FAME_CATEGORIES[0],
  leadershipPosition: '',
  servicePeriod: '',
  achievementTitle: '',
  shortDescription: '',
  personalIntro: '',
  detailedStory: '',
  majorAchievements: '',
  careerHighlights: '',
  tenurePhotos: [],
  displayOrder: 0,
  isFeatured: false,
  isPublished: true,
};

const fieldClass =
  'mt-1 min-h-[40px] w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#406ED5]';
const areaClass =
  'mt-1 w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#406ED5]';

const HallOfFameAdminTab = ({
  token,
  alumniList,
  hofList,
  preselectedAlumniId,
  onClearPreselect,
  onReload,
  onNotify,
  onAuthError,
}) => {
  const [form, setForm] = useState(emptyHofForm);
  const [editingId, setEditingId] = useState(null);
  const [newPortraitFile, setNewPortraitFile] = useState(null);
  const [tenureUploading, setTenureUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const availableExistingAlumni = alumniList.filter((a) => !a.hallOfFameId);

  useEffect(() => {
    if (!preselectedAlumniId) return;
    const match = alumniList.find((a) => a._id === preselectedAlumniId);
    if (!match) return;
    setEditingId(null);
    setForm({
      ...emptyHofForm,
      mode: 'existing',
      alumniId: match._id,
      leadershipPosition: match.formerPosition || '',
      servicePeriod: match.tenure || '',
      personalIntro: match.aboutMe || '',
      careerHighlights: match.professionalJourney || '',
      detailedStory: match.aarogyaJourney || match.aarogyaResponsibilities || '',
      majorAchievements: Array.isArray(match.achievements) ? match.achievements.join('\n') : '',
    });
    onClearPreselect();
  }, [preselectedAlumniId, alumniList, onClearPreselect]);

  const update = (field, value) => setForm((cur) => ({ ...cur, [field]: value }));

  const resetForm = () => {
    setForm(emptyHofForm);
    setEditingId(null);
    setNewPortraitFile(null);
    setError('');
  };

  const startEdit = (entry) => {
    setEditingId(entry._id);
    setError('');
    setForm({
      ...emptyHofForm,
      mode: 'existing',
      alumniId: entry.alumniId?._id || '',
      category: entry.category,
      leadershipPosition: entry.leadershipPosition || entry.alumniId?.formerPosition || '',
      servicePeriod: entry.servicePeriod || '',
      achievementTitle: entry.achievementTitle || '',
      shortDescription: entry.shortDescription || '',
      personalIntro: entry.personalIntro || '',
      detailedStory: entry.detailedStory || '',
      majorAchievements: Array.isArray(entry.majorAchievements)
        ? entry.majorAchievements.join('\n')
        : '',
      careerHighlights: entry.careerHighlights || '',
      tenurePhotos: Array.isArray(entry.tenurePhotos) ? entry.tenurePhotos : [],
      displayOrder: entry.displayOrder ?? 0,
      isFeatured: Boolean(entry.isFeatured),
      isPublished: entry.isPublished !== false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectExisting = (alumniId) => {
    const match = alumniList.find((a) => a._id === alumniId);
    setForm((cur) => ({
      ...cur,
      alumniId,
      leadershipPosition: cur.leadershipPosition || match?.formerPosition || '',
      servicePeriod: cur.servicePeriod || match?.tenure || '',
      careerHighlights: cur.careerHighlights || match?.professionalJourney || '',
      detailedStory: cur.detailedStory || match?.aarogyaJourney || match?.aarogyaResponsibilities || '',
    }));
  };

  const handleAddTenurePhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const validationErr = validateClientImageFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }
    setTenureUploading(true);
    setError('');
    try {
      const uploaded = await alumniApi.adminUploadHallOfFameImage(token, file);
      setForm((cur) => ({
        ...cur,
        tenurePhotos: [...cur.tenurePhotos, { url: uploaded.url, caption: '' }],
      }));
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      setError(err.message || 'Unable to upload tenure photograph.');
    } finally {
      setTenureUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.achievementTitle.trim() || !form.shortDescription.trim()) {
      setError('Achievement title and short description are required.');
      return;
    }

    setSaving(true);
    try {
      const basePayload = {
        category: form.category,
        leadershipPosition: form.leadershipPosition.trim(),
        servicePeriod: form.servicePeriod.trim(),
        achievementTitle: form.achievementTitle.trim(),
        shortDescription: form.shortDescription.trim(),
        personalIntro: form.personalIntro.trim(),
        detailedStory: form.detailedStory.trim(),
        majorAchievements: form.majorAchievements
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean),
        careerHighlights: form.careerHighlights.trim(),
        tenurePhotos: form.tenurePhotos,
        displayOrder: form.displayOrder === '' ? 0 : Number(form.displayOrder),
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
      };

      if (editingId) {
        await alumniApi.adminUpdateHallOfFame(token, editingId, basePayload);
        onNotify('Hall of Fame entry updated.');
      } else if (form.mode === 'existing') {
        if (!form.alumniId) {
          setError('Please select an existing alumnus.');
          setSaving(false);
          return;
        }
        await alumniApi.adminCreateHallOfFame(token, {
          ...basePayload,
          alumniId: form.alumniId,
          approveAlumni: form.approveAlumni,
        });
        onNotify('Added to Hall of Fame.');
      } else {
        if (!form.newFullName.trim()) {
          setError('Full name is required when creating a new Hall of Fame alumnus.');
          setSaving(false);
          return;
        }
        let newProfileImage = form.newProfileImage.trim();
        if (newPortraitFile) {
          const uploaded = await alumniApi.adminUploadAlumniImage(token, newPortraitFile);
          newProfileImage = uploaded.url;
        }
        await alumniApi.adminCreateHallOfFame(token, {
          ...basePayload,
          newAlumni: {
            fullName: form.newFullName.trim(),
            graduationYear: form.newGraduationYear ? Number(form.newGraduationYear) : '',
            department: form.newDepartment.trim(),
            profileImage: newProfileImage,
            formerPosition: form.leadershipPosition.trim(),
            currentCompany: form.newCurrentCompany.trim(),
            currentDesignation: form.newCurrentDesignation.trim(),
          },
        });
        onNotify('Created Hall of Fame profile.');
      }

      resetForm();
      await onReload();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      setError(err.message || 'Unable to save Hall of Fame entry.');
    } finally {
      setSaving(false);
    }
  };

  const toggleFlag = async (entry, type) => {
    try {
      if (type === 'isFeatured') {
        await alumniApi.adminToggleHallOfFameFeatured(token, entry._id, !entry.isFeatured);
      } else {
        await alumniApi.adminToggleHallOfFamePublished(token, entry._id, !entry.isPublished);
      }
      await onReload();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      setError(err.message || 'Unable to update entry.');
    }
  };

  const removeEntry = async (entry) => {
    if (
      !window.confirm(
        `Remove ${entry.alumniId?.fullName || 'this entry'} from the Hall of Fame? Their Alumni Network profile will remain intact.`
      )
    ) {
      return;
    }
    try {
      await alumniApi.adminDeleteHallOfFame(token, entry._id);
      if (editingId === entry._id) resetForm();
      onNotify('Hall of Fame entry removed.');
      await onReload();
    } catch (err) {
      if (err.status === 401 || err.status === 403) return onAuthError();
      setError(err.message || 'Unable to delete entry.');
    }
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)]">
      {/* Form */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-950">
              {editingId ? 'Edit Hall of Fame Entry' : 'Add to Hall of Fame'}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Reuse an existing alumni profile to avoid duplicate personal records.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm font-semibold text-[#406ED5] hover:underline"
            >
              Cancel edit
            </button>
          )}
        </div>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {!editingId && (
            <div className="flex gap-2 rounded-xl border border-gray-200 bg-[#F8FAFD] p-1">
              <button
                type="button"
                onClick={() => update('mode', 'existing')}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  form.mode === 'existing' ? 'bg-[#406ED5] text-white' : 'text-gray-700 hover:bg-white'
                }`}
              >
                Select Existing Alumnus
              </button>
              <button
                type="button"
                onClick={() => update('mode', 'new')}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  form.mode === 'new' ? 'bg-[#406ED5] text-white' : 'text-gray-700 hover:bg-white'
                }`}
              >
                Create New Member
              </button>
            </div>
          )}

          {!editingId && form.mode === 'existing' && (
            <div className="space-y-2 rounded-xl border border-gray-200 bg-[#F8FAFD] p-4">
              <label className="block">
                <span className="text-xs font-bold text-gray-700">Alumnus Profile *</span>
                <select
                  value={form.alumniId}
                  onChange={(e) => handleSelectExisting(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">
                    {availableExistingAlumni.length
                      ? 'Select an alumnus…'
                      : 'No eligible alumni profiles available'}
                  </option>
                  {availableExistingAlumni.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.fullName}
                      {a.graduationYear ? ` · Batch ${a.graduationYear}` : ''}
                      {a.status !== 'approved' ? ` (${a.status})` : ''}
                    </option>
                  ))}
                </select>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={form.approveAlumni}
                  onChange={(e) => update('approveAlumni', e.target.checked)}
                  className="h-4 w-4 accent-[#406ED5]"
                />
                Ensure selected alumnus is approved and publicly visible
              </label>
            </div>
          )}

          {!editingId && form.mode === 'new' && (
            <div className="grid gap-3 rounded-xl border border-gray-200 bg-[#F8FAFD] p-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-xs font-bold text-gray-700">Full Name *</span>
                <input
                  type="text"
                  value={form.newFullName}
                  onChange={(e) => update('newFullName', e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-gray-700">Graduation Year</span>
                <input
                  type="number"
                  min="1980"
                  max="2100"
                  value={form.newGraduationYear}
                  onChange={(e) => update('newGraduationYear', e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-gray-700">Department</span>
                <input
                  list="hof-departments"
                  value={form.newDepartment}
                  onChange={(e) => update('newDepartment', e.target.value)}
                  className={fieldClass}
                />
                <datalist id="hof-departments">
                  {NITJ_DEPARTMENTS.filter((d) => d !== 'Other').map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </label>
              <label className="block">
                <span className="text-xs font-bold text-gray-700">Current Designation</span>
                <input
                  type="text"
                  value={form.newCurrentDesignation}
                  onChange={(e) => update('newCurrentDesignation', e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-gray-700">Current Company</span>
                <input
                  type="text"
                  value={form.newCurrentCompany}
                  onChange={(e) => update('newCurrentCompany', e.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-bold text-gray-700">Profile Photograph</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const err = validateClientImageFile(file);
                    if (err) setError(err);
                    else {
                      setError('');
                      setNewPortraitFile(file);
                    }
                  }}
                  className="mt-1 block w-full text-xs text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#E8F1FF] file:px-3 file:py-1.5 file:font-semibold file:text-[#406ED5]"
                />
              </label>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-bold text-gray-700">Category *</span>
              <select value={form.category} onChange={(e) => update('category', e.target.value)} className={fieldClass}>
                {HALL_OF_FAME_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-bold text-gray-700">Leadership Position</span>
              <input
                type="text"
                placeholder="e.g. Former President"
                value={form.leadershipPosition}
                onChange={(e) => update('leadershipPosition', e.target.value)}
                className={fieldClass}
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-gray-700">Period of Service</span>
              <input
                type="text"
                placeholder="e.g. 2020 – 2022"
                value={form.servicePeriod}
                onChange={(e) => update('servicePeriod', e.target.value)}
                className={fieldClass}
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-gray-700">Display Order</span>
              <input
                type="number"
                min="0"
                value={form.displayOrder}
                onChange={(e) => update('displayOrder', e.target.value)}
                className={fieldClass}
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-bold text-gray-700">Achievement or Contribution Title *</span>
            <input
              type="text"
              required
              placeholder="e.g. Spearheaded Campus Blood Donation Drives"
              value={form.achievementTitle}
              onChange={(e) => update('achievementTitle', e.target.value)}
              className={fieldClass}
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold text-gray-700">Short Description (for card) *</span>
            <textarea
              rows="2"
              required
              value={form.shortDescription}
              onChange={(e) => update('shortDescription', e.target.value)}
              className={areaClass}
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold text-gray-700">Personal Introduction</span>
            <textarea
              rows="2"
              value={form.personalIntro}
              onChange={(e) => update('personalIntro', e.target.value)}
              className={areaClass}
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold text-gray-700">Detailed Contribution to Aarogya</span>
            <textarea
              rows="4"
              value={form.detailedStory}
              onChange={(e) => update('detailedStory', e.target.value)}
              className={areaClass}
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold text-gray-700">Major Achievements (one per line)</span>
            <textarea
              rows="3"
              value={form.majorAchievements}
              onChange={(e) => update('majorAchievements', e.target.value)}
              className={areaClass}
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold text-gray-700">Career Journey</span>
            <textarea
              rows="3"
              value={form.careerHighlights}
              onChange={(e) => update('careerHighlights', e.target.value)}
              className={areaClass}
            />
          </label>

          {/* Tenure Photos */}
          <div className="rounded-xl border border-gray-200 bg-[#F8FAFD] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Tenure Photographs ({form.tenurePhotos.length})
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#E8F1FF] px-3 py-1.5 text-xs font-semibold text-[#406ED5] hover:bg-[#DCE9FF]">
                <IconPlus className="h-4 w-4" aria-hidden="true" />
                {tenureUploading ? 'Uploading…' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={tenureUploading}
                  onChange={handleAddTenurePhoto}
                  className="hidden"
                />
              </label>
            </div>

            {form.tenurePhotos.length > 0 && (
              <div className="mt-3 space-y-2.5">
                {form.tenurePhotos.map((photo, index) => (
                  <div
                    key={`${photo.url}-${index}`}
                    className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-2"
                  >
                    <img
                      src={resolveMediaUrl(photo.url)}
                      alt={`Tenure ${index + 1}`}
                      className="h-14 w-16 shrink-0 rounded object-cover"
                    />
                    <input
                      type="text"
                      placeholder="Photo caption (optional)"
                      value={photo.caption || ''}
                      onChange={(e) =>
                        setForm((cur) => ({
                          ...cur,
                          tenurePhotos: cur.tenurePhotos.map((p, i) =>
                            i === index ? { ...p, caption: e.target.value } : p
                          ),
                        }))
                      }
                      className="min-h-[34px] flex-1 rounded-lg border border-gray-200 px-2.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((cur) => ({
                          ...cur,
                          tenurePhotos: cur.tenurePhotos.filter((_, i) => i !== index),
                        }))
                      }
                      aria-label="Remove photo"
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <IconTrash className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-800">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => update('isFeatured', e.target.checked)}
                className="h-4 w-4 accent-[#406ED5]"
              />
              Featured in Hall of Fame
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-800">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => update('isPublished', e.target.checked)}
                className="h-4 w-4 accent-[#406ED5]"
              />
              Published
            </label>
          </div>

          <button
            type="submit"
            disabled={saving || tenureUploading}
            className="min-h-[44px] w-full rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#162C6B] disabled:opacity-50"
          >
            {saving ? 'Saving…' : editingId ? 'Update Hall of Fame Entry' : 'Save Hall of Fame Entry'}
          </button>
        </form>
      </section>

      {/* Existing Hall of Fame Entries */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="text-xl font-bold text-gray-950">
            Hall of Fame Entries ({hofList.length})
          </h2>
          <Link
            to="/hall-of-fame"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#406ED5] hover:underline"
          >
            Open public page <IconArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {hofList.length === 0 ? (
          <p className="mt-6 text-sm text-gray-500">
            No Hall of Fame entries yet. Use the form to add distinguished alumni or club leaders.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {hofList.map((entry) => {
              const alumnus = entry.alumniId || {};
              return (
                <article
                  key={entry._id}
                  className="rounded-xl border border-gray-200 p-4 transition hover:border-gray-300"
                >
                  <div className="flex items-start gap-3.5">
                    <AlumniPortrait
                      src={alumnus.profileImage}
                      alt={alumnus.fullName}
                      className="h-16 w-14 shrink-0 rounded-lg border border-gray-100"
                      textClassName="text-base"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-gray-950">{alumnus.fullName}</h3>
                          <p className="text-xs font-semibold text-[#406ED5]">{entry.category}</p>
                        </div>
                        <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
                          Order #{entry.displayOrder ?? 0}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-gray-800">
                        {entry.achievementTitle}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            entry.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {entry.isPublished ? 'Published' : 'Hidden'}
                        </span>
                        {entry.isFeatured && (
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                            Featured
                          </span>
                        )}
                        {alumnus.status !== 'approved' && (
                          <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
                            Alumnus: {alumnus.status}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                    <button
                      type="button"
                      onClick={() => startEdit(entry)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#E8F1FF] px-3 py-1.5 text-xs font-semibold text-[#406ED5] hover:bg-[#DCE9FF]"
                    >
                      <IconEdit className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFlag(entry, 'isFeatured')}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      <IconStar className="h-3.5 w-3.5" />
                      {entry.isFeatured ? 'Unfeature' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFlag(entry, 'isPublished')}
                      className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      {entry.isPublished ? 'Hide' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeEntry(entry)}
                      className="ml-auto inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <IconTrash className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default HallOfFameAdminTab;
