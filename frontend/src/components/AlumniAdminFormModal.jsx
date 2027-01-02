import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconX } from '@tabler/icons-react';
import { alumniApi, resolveMediaUrl } from '../utils/alumniApi';
import {
  AAROGYA_POSITIONS,
  NITJ_DEPARTMENTS,
  validateClientImageFile,
} from '../utils/alumniConstants';
import { AlumniPortrait } from './AlumniShared';

const emptyAlumniForm = {
  fullName: '',
  profileImage: '',
  graduationYear: '',
  department: '',
  location: '',
  formerPosition: '',
  tenureStart: '',
  tenureEnd: '',
  tenure: '',
  aarogyaResponsibilities: '',
  currentCompany: '',
  companyLogo: '',
  currentDesignation: '',
  industry: '',
  previousExperience: '',
  aboutMe: '',
  aarogyaJourney: '',
  professionalJourney: '',
  adviceForJuniors: '',
  achievements: '',
  email: '',
  emailPublic: false,
  mobile: '',
  mobilePublic: false,
  linkedin: '',
  linkedinPublic: false,
  website: '',
  websitePublic: false,
  status: 'approved',
  isPublic: true,
  isFeatured: false,
  availableForMentorship: false,
  displayOrder: 0,
  rejectionReason: '',
};

const fieldClass =
  'mt-1.5 min-h-[42px] w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-3.5 text-[14px] text-slate-900 outline-none transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:ring-4 focus:ring-[#1D4ED8]/10';
const areaClass =
  'mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-[14px] text-slate-900 outline-none transition-all hover:border-blue-300 focus:border-[#1D4ED8] focus:bg-white focus:ring-4 focus:ring-[#1D4ED8]/10';

const toFormState = (item) => {
  if (!item) return emptyAlumniForm;
  return {
    ...emptyAlumniForm,
    ...item,
    graduationYear: item.graduationYear ?? '',
    tenureStart: item.tenureStart ?? '',
    tenureEnd: item.tenureEnd ?? '',
    displayOrder: item.displayOrder ?? 0,
    achievements: Array.isArray(item.achievements) ? item.achievements.join('\n') : '',
  };
};

const AlumniAdminFormModal = ({ token, item, existingCompanies = [], onClose, onSaved, onAuthError }) => {
  const isEditing = Boolean(item?._id);
  const [form, setForm] = useState(() => toFormState(item));
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(toFormState(item));
    setPhotoFile(null);
    setPhotoPreview('');
    setLogoFile(null);
    setLogoPreview('');
    setError('');
  }, [item]);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [photoPreview, logoPreview]);

  const update = (field, value) => setForm((cur) => ({ ...cur, [field]: value }));

  const handleFileSelect = (event, type) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const err = validateClientImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    if (type === 'profile') {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    } else {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.fullName.trim()) {
      setError('Full name is required.');
      return;
    }

    setSaving(true);
    try {
      let profileImage = form.profileImage;
      if (photoFile) {
        const uploaded = await alumniApi.adminUploadAlumniImage(token, photoFile);
        profileImage = uploaded.url;
      }
      let companyLogo = form.companyLogo;
      if (logoFile) {
        const uploadedLogo = await alumniApi.adminUploadAlumniImage(token, logoFile);
        companyLogo = uploadedLogo.url;
      }

      const payload = {
        ...form,
        profileImage,
        companyLogo,
        graduationYear: form.graduationYear === '' ? '' : Number(form.graduationYear),
        tenureStart: form.tenureStart === '' ? '' : Number(form.tenureStart),
        tenureEnd: form.tenureEnd === '' ? '' : Number(form.tenureEnd),
        displayOrder: form.displayOrder === '' ? 0 : Number(form.displayOrder),
        achievements: form.achievements
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean),
      };

      if (isEditing) {
        await alumniApi.adminUpdate(token, item._id, payload);
      } else {
        await alumniApi.adminCreate(token, payload);
      }
      onSaved(isEditing ? 'Alumni profile updated.' : 'Alumni profile created.');
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        onAuthError();
        return;
      }
      setError(err.message || 'Unable to save alumni profile.');
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 !m-0 flex items-center justify-center overflow-y-auto bg-slate-900/45 p-3 font-sans backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit alumni profile' : 'Create alumni profile'}
    >
      <div className="mx-auto flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lift">
        <div className="h-1 w-full shrink-0 bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]" />
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="font-display text-[19px] font-bold text-[#1E3A8A]">
            {isEditing ? `Edit Profile · ${item.fullName}` : 'Add Alumni Profile'}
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

        <form onSubmit={handleSubmit} className="min-h-0 flex-1 space-y-6 overflow-y-auto p-6">
          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Photo + Basic */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 flex flex-wrap items-center gap-4 rounded-2xl border border-[#E5EAF0] bg-[#F7F9FC] p-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white">
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
                ) : (
                  <AlumniPortrait src={form.profileImage} alt={form.fullName} className="h-full w-full" textClassName="text-[18px]" />
                )}
              </div>
              <div className="min-w-[200px] flex-1 space-y-2">
                <span className="block text-[13px] font-semibold uppercase tracking-[0.12em] text-[#17399D]">
                  Profile Photograph (Cloudinary)
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileSelect(e, 'profile')}
                  className="block w-full text-[13px] text-[#718096] file:mr-3 file:rounded-xl file:border file:border-[#E5EAF0] file:bg-white file:px-3 file:py-1.5 file:text-[13px] file:font-medium file:text-[#19378C]"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={form.profileImage}
                    onChange={(e) => update('profileImage', e.target.value)}
                    placeholder="Or paste image URL"
                    className="min-h-[38px] flex-1 rounded-xl border border-[#E5EAF0] bg-white px-3 text-[13px] text-[#19378C] outline-none focus:border-[#19378C]"
                  />
                  {(form.profileImage || photoPreview) && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoFile(null);
                        setPhotoPreview('');
                        update('profileImage', '');
                      }}
                      className="rounded-xl border border-[#E5EAF0] bg-white px-3 py-1.5 text-[13px] font-medium text-[#718096] hover:border-[#19378C] hover:text-[#19378C]"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            <label className="block">
              <span className="text-[13px] font-medium text-[#19378C]">Full Name *</span>
              <input required type="text" value={form.fullName} onChange={(e) => update('fullName', e.target.value)} className={fieldClass} />
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-[#19378C]">Graduation Year</span>
              <input type="number" min="1980" max="2100" value={form.graduationYear} onChange={(e) => update('graduationYear', e.target.value)} className={fieldClass} />
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-[#19378C]">Department / Branch</span>
              <input
                list="nitj-departments"
                value={form.department}
                onChange={(e) => update('department', e.target.value)}
                className={fieldClass}
              />
              <datalist id="nitj-departments">
                {NITJ_DEPARTMENTS.filter((d) => d !== 'Other').map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </label>

              <label className="hidden">
              <span className="text-[13px] font-medium text-[#19378C]">Current Location</span>
              <input type="text" value={form.location} onChange={(e) => update('location', e.target.value)} className={fieldClass} />
            </label>
          </div>

          {/* Aarogya & Career */}
          <div className="grid gap-4 border-t border-[#E5EAF0] pt-5 sm:grid-cols-2">
            <label className="hidden">
              <span className="text-[13px] font-medium text-[#19378C]">Former Aarogya Position</span>
              <input
                list="aarogya-positions"
                value={form.formerPosition}
                onChange={(e) => update('formerPosition', e.target.value)}
                className={fieldClass}
              />
              <datalist id="aarogya-positions">
                {AAROGYA_POSITIONS.filter((p) => p !== 'Other').map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </label>

            <div className="hidden grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[13px] font-medium text-[#19378C]">Year Joined</span>
                <input type="number" min="1980" max="2100" value={form.tenureStart} onChange={(e) => update('tenureStart', e.target.value)} className={fieldClass} />
              </label>
              <label className="block">
                <span className="text-[13px] font-medium text-[#19378C]">Year Left</span>
                <input type="number" min="1980" max="2100" value={form.tenureEnd} onChange={(e) => update('tenureEnd', e.target.value)} className={fieldClass} />
              </label>
            </div>

            <label className="block">
              <span className="text-[13px] font-semibold text-slate-700">Current Company</span>
              <input
                list="existing-alumni-companies"
                type="text"
                value={form.currentCompany}
                onChange={(e) => update('currentCompany', e.target.value)}
                placeholder="Select existing or type new company"
                className={fieldClass}
              />
              <datalist id="existing-alumni-companies">
                {existingCompanies.map((company) => (
                  <option key={company} value={company} />
                ))}
              </datalist>
            </label>

            <label className="block">
              <span className="text-[13px] font-semibold text-slate-700">Current Designation</span>
              <input
                type="text"
                value={form.currentDesignation}
                onChange={(e) => update('currentDesignation', e.target.value)}
                placeholder="e.g. Software Engineer"
                className={fieldClass}
              />
            </label>

            <label className="hidden">
              <span className="text-[13px] font-medium text-[#19378C]">Industry</span>
              <input type="text" value={form.industry} onChange={(e) => update('industry', e.target.value)} className={fieldClass} />
            </label>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-4 rounded-2xl border border-blue-100 bg-[#EFF6FF]/60 p-4">
              <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm">
                {logoPreview || form.companyLogo ? (
                  <img
                    src={logoPreview || resolveMediaUrl(form.companyLogo)}
                    alt="Company logo preview"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-center text-[10px] font-semibold leading-tight text-slate-400">
                    No Logo
                  </span>
                )}
              </div>
              <div className="min-w-[200px] flex-1 space-y-2">
                <div>
                  <span className="block text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#1D4ED8]">
                    Company Logo (Optional · For New Companies)
                  </span>
                  <p className="mt-0.5 text-[12px] text-slate-500">
                    Matching an existing company groups them under that section automatically. For a new company, upload its logo to create a new card on /alumni.
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileSelect(e, 'logo')}
                  className="block w-full text-[13px] text-slate-600 file:mr-3 file:rounded-full file:border file:border-blue-200 file:bg-white file:px-3.5 file:py-1.5 file:text-[12.5px] file:font-semibold file:text-[#1D4ED8] hover:file:bg-blue-50"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={form.companyLogo}
                    onChange={(e) => {
                      if (logoPreview) URL.revokeObjectURL(logoPreview);
                      setLogoFile(null);
                      setLogoPreview('');
                      update('companyLogo', e.target.value);
                    }}
                    placeholder="Or paste company logo URL (https://...)"
                    className="min-h-[38px] flex-1 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                  />
                  {(form.companyLogo || logoPreview) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (logoPreview) URL.revokeObjectURL(logoPreview);
                        setLogoFile(null);
                        setLogoPreview('');
                        update('companyLogo', '');
                      }}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[12.5px] font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-[#FFF1F2] hover:text-[#E11D48]"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            <label className="hidden sm:col-span-2">
              <span className="text-[13px] font-medium text-[#19378C]">Aarogya Responsibilities &amp; Contributions</span>
              <textarea rows="2" value={form.aarogyaResponsibilities} onChange={(e) => update('aarogyaResponsibilities', e.target.value)} className={areaClass} />
            </label>

            <label className="hidden sm:col-span-2">
              <span className="text-[13px] font-medium text-[#19378C]">Previous Experience</span>
              <textarea rows="2" value={form.previousExperience} onChange={(e) => update('previousExperience', e.target.value)} className={areaClass} />
            </label>

            <label className="hidden sm:col-span-2">
              <span className="text-[13px] font-medium text-[#19378C]">About Me</span>
              <textarea rows="2" value={form.aboutMe} onChange={(e) => update('aboutMe', e.target.value)} className={areaClass} />
            </label>

            <label className="hidden sm:col-span-2">
              <span className="text-[13px] font-medium text-[#19378C]">My Journey at Aarogya</span>
              <textarea rows="2" value={form.aarogyaJourney} onChange={(e) => update('aarogyaJourney', e.target.value)} className={areaClass} />
            </label>

            <label className="hidden sm:col-span-2">
              <span className="text-[13px] font-medium text-[#19378C]">Professional Journey</span>
              <textarea rows="2" value={form.professionalJourney} onChange={(e) => update('professionalJourney', e.target.value)} className={areaClass} />
            </label>

            <label className="hidden sm:col-span-2">
              <span className="text-[13px] font-medium text-[#19378C]">Advice for Juniors</span>
              <textarea rows="2" value={form.adviceForJuniors} onChange={(e) => update('adviceForJuniors', e.target.value)} className={areaClass} />
            </label>

            <label className="hidden sm:col-span-2">
              <span className="text-[13px] font-medium text-[#19378C]">Key Highlights / Achievements (one per line)</span>
              <textarea rows="2" value={form.achievements} onChange={(e) => update('achievements', e.target.value)} className={areaClass} />
            </label>
          </div>

          {/* Contact & Privacy */}
          <div className="grid gap-4 border-t border-[#E5EAF0] pt-5 sm:grid-cols-2">
            <div>
              <label className="block">
                <span className="text-[13px] font-medium text-[#19378C]">Email</span>
                <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className={fieldClass} />
              </label>
              <label className="mt-2 inline-flex items-center gap-2 text-[13px] font-medium text-[#718096]">
                <input type="checkbox" checked={form.emailPublic} onChange={(e) => update('emailPublic', e.target.checked)} className="h-4 w-4 accent-[#19378C]" />
                Show email publicly
              </label>
            </div>

            <div className="hidden">
              <label className="block">
                <span className="text-[13px] font-medium text-[#19378C]">Mobile Number</span>
                <input type="tel" value={form.mobile} onChange={(e) => update('mobile', e.target.value)} className={fieldClass} />
              </label>
              <label className="mt-2 inline-flex items-center gap-2 text-[13px] font-medium text-[#718096]">
                <input type="checkbox" checked={form.mobilePublic} onChange={(e) => update('mobilePublic', e.target.checked)} className="h-4 w-4 accent-[#19378C]" />
                Show mobile publicly
              </label>
            </div>

            <div>
              <label className="block">
                <span className="text-[13px] font-medium text-[#19378C]">LinkedIn URL</span>
                <input type="url" value={form.linkedin} onChange={(e) => update('linkedin', e.target.value)} className={fieldClass} />
              </label>
              <label className="mt-2 inline-flex items-center gap-2 text-[13px] font-medium text-[#718096]">
                <input type="checkbox" checked={form.linkedinPublic} onChange={(e) => update('linkedinPublic', e.target.checked)} className="h-4 w-4 accent-[#19378C]" />
                Show LinkedIn publicly
              </label>
            </div>

            <div className="hidden">
              <label className="block">
                <span className="text-[13px] font-medium text-[#19378C]">Personal Website</span>
                <input type="url" value={form.website} onChange={(e) => update('website', e.target.value)} className={fieldClass} />
              </label>
              <label className="mt-2 inline-flex items-center gap-2 text-[13px] font-medium text-[#718096]">
                <input type="checkbox" checked={form.websitePublic} onChange={(e) => update('websitePublic', e.target.checked)} className="h-4 w-4 accent-[#19378C]" />
                Show website publicly
              </label>
            </div>
          </div>

          {/* Admin Publishing Controls */}
          <div className="grid gap-4 border-t border-[#E5EAF0] pt-5 sm:grid-cols-3">
            <label className="block">
              <span className="text-[13px] font-medium text-[#19378C]">Moderation Status</span>
              <select value={form.status} onChange={(e) => update('status', e.target.value)} className={fieldClass}>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </label>

            <label className="block">
              <span className="text-[13px] font-medium text-[#19378C]">Display Order</span>
              <input type="number" min="0" value={form.displayOrder} onChange={(e) => update('displayOrder', e.target.value)} className={fieldClass} />
            </label>

            <div className="flex flex-col justify-end gap-2 pb-1">
              <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[#19378C]">
                <input type="checkbox" checked={form.isPublic} onChange={(e) => update('isPublic', e.target.checked)} className="h-4 w-4 accent-[#19378C]" />
                Visible on public site
              </label>
              <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[#19378C]">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => update('isFeatured', e.target.checked)} className="h-4 w-4 accent-[#19378C]" />
                Featured alumnus
              </label>
              <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[#19378C]">
                <input type="checkbox" checked={form.availableForMentorship} onChange={(e) => update('availableForMentorship', e.target.checked)} className="h-4 w-4 accent-[#19378C]" />
                Available mentor
              </label>
            </div>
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
              {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default AlumniAdminFormModal;
