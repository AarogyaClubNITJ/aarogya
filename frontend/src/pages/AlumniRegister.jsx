// Route-level page component.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconArrowLeft, IconCircleCheck, IconPhoto } from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import {
  AAROGYA_POSITIONS,
  NITJ_DEPARTMENTS,
  validateClientImageFile,
} from '../utils/alumniConstants';

const SHOW_EXTENDED_SECTIONS = false;

const initialForm = {
  fullName: '',
  graduationYear: '',
  department: '',
  customDepartment: '',
  location: '',
  formerPosition: '',
  customFormerPosition: '',
  tenureStart: '',
  tenureEnd: '',
  aarogyaResponsibilities: '',
  currentCompany: '',
  currentDesignation: '',
  industry: '',
  previousExperience: '',
  aboutMe: '',
  aarogyaJourney: '',
  professionalJourney: '',
  adviceForJuniors: '',
  email: '',
  linkedin: '',
  mobile: '',
  website: '',
  emailPublic: false,
  mobilePublic: false,
  linkedinPublic: false,
  websitePublic: false,
  availableForMentorship: false,
  consentAccepted: false,
};

const inputClass =
  'mt-1.5 min-h-[42px] w-full rounded-[6px] border border-[#E5E7EB] bg-white px-3.5 py-2 text-sm text-[#182230] outline-none transition-colors focus:border-[#173B70]';
const textareaClass =
  'mt-1.5 w-full rounded-[6px] border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-[#182230] outline-none transition-colors focus:border-[#173B70]';

const VisibilityToggle = ({ label, value, onChange, disabled = false }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#E5E7EB] bg-[#F7F9F8] px-4 py-3">
    <div>
      <p className="text-sm font-medium text-[#182230]">{label}</p>
      {disabled && (
        <p className="text-xs text-[#667085]">Enter this contact detail above to choose public visibility.</p>
      )}
    </div>
    <div className="inline-flex rounded-[6px] border border-[#E5E7EB] bg-white p-0.5">
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(true)}
        className={`rounded-[4px] px-3.5 py-1.5 text-xs font-semibold transition-colors ${
          value ? 'bg-[#173B70] text-white' : 'text-[#667085] hover:text-[#182230]'
        } disabled:cursor-not-allowed disabled:opacity-40`}
      >
        Yes
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(false)}
        className={`rounded-[4px] px-3.5 py-1.5 text-xs font-semibold transition-colors ${
          !value ? 'bg-[#182230] text-white' : 'text-[#667085] hover:text-[#182230]'
        } disabled:cursor-not-allowed disabled:opacity-40`}
      >
        No
      </button>
    </div>
  </div>
);

const AlumniRegister = () => {
  const [form, setForm] = useState(initialForm);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const validationError = validateClientImageFile(file);
    if (validationError) {
      setPhotoError(validationError);
      setPhotoFile(null);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
      setPhotoPreview('');
      return;
    }
    setPhotoError('');
    setPhotoFile(file);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const department =
      form.department === 'Other' ? form.customDepartment.trim() : form.department.trim();
    const formerPosition =
      form.formerPosition === 'Other'
        ? form.customFormerPosition.trim()
        : form.formerPosition.trim();

    if (!form.fullName.trim()) {
      setError('Full name is required.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!photoFile) {
      setPhotoError('Please upload your profile photograph.');
      setError('Profile photograph is required.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!form.graduationYear) {
      setError('Graduation year is required.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!department) {
      setError('Department / branch is required.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!form.email.trim()) {
      setError('Email address is required to prevent duplicate registrations and verify your submission.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!form.consentAccepted) {
      setError('Please confirm the publication consent checkbox before submitting.');
      return;
    }

    const body = new FormData();
    body.append('profileImageFile', photoFile);
    body.append('fullName', form.fullName.trim());
    body.append('graduationYear', form.graduationYear);
    body.append('department', department);
    body.append('location', form.location.trim());
    body.append('formerPosition', formerPosition);
    body.append('tenureStart', form.tenureStart);
    body.append('tenureEnd', form.tenureEnd);
    body.append('aarogyaResponsibilities', form.aarogyaResponsibilities.trim());
    body.append('currentCompany', form.currentCompany.trim());
    body.append('currentDesignation', form.currentDesignation.trim());
    body.append('industry', form.industry.trim());
    body.append('previousExperience', form.previousExperience.trim());
    body.append('aboutMe', form.aboutMe.trim());
    body.append('aarogyaJourney', form.aarogyaJourney.trim());
    body.append('professionalJourney', form.professionalJourney.trim());
    body.append('adviceForJuniors', form.adviceForJuniors.trim());
    body.append('email', form.email.trim());
    body.append('linkedin', form.linkedin.trim());
    body.append('mobile', form.mobile.trim());
    body.append('website', form.website.trim());
    body.append('emailPublic', String(form.emailPublic));
    body.append('mobilePublic', String(form.mobilePublic && Boolean(form.mobile.trim())));
    body.append('linkedinPublic', String(form.linkedinPublic && Boolean(form.linkedin.trim())));
    body.append('websitePublic', String(form.websitePublic && Boolean(form.website.trim())));
    body.append('availableForMentorship', String(form.availableForMentorship));
    body.append('consentAccepted', String(form.consentAccepted));

    setSubmitting(true);
    try {
      const response = await alumniApi.register(body);
      setSuccessMessage(
        response.message ||
          'Thank you for registering! Your profile has been submitted and will be published after administrative approval.'
      );
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message || 'Unable to submit registration. Please try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <main className="min-h-screen bg-[#F7F9F8] px-4 py-14 font-Registan sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-[10px] border border-[#E5E7EB] bg-white p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[8px] border border-[#E5E7EB] bg-[#F7F9F8] text-[#159957]">
            <IconCircleCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#173B70] sm:text-3xl">
            Submission Received
          </h1>
          <p className="mt-3 text-base leading-7 text-[#667085]">{successMessage}</p>
          <p className="mt-4 rounded-[8px] border border-[#E5E7EB] bg-[#F7F9F8] px-4 py-3 text-sm text-[#667085]">
            Status: <span className="font-semibold text-[#173B70]">Pending Administrative Review</span>. Only fields you marked as public will appear once your profile is approved.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/alumni"
              className="inline-flex min-h-[40px] items-center rounded-[6px] bg-[#173B70] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#122F5B]"
            >
              Return to Alumni Network
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F9F8] px-4 py-10 font-Registan text-[#182230] sm:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/alumni"
          className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-[#173B70] hover:underline"
        >
          <IconArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Alumni Network
        </Link>

        <header className="mt-4 rounded-[10px] border border-[#E5E7EB] bg-white p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#159957]">
            Alumni Registration
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#173B70] sm:text-4xl">
            Join Our Alumni Network
          </h1>
          <p className="mt-3 text-base leading-7 text-[#667085]">
            Share your time at Aarogya and what you are working on now with NIT Jalandhar students and fellow alumni. Club coordinators review submissions before publishing them.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-[8px] border border-[#173B70] bg-white px-5 py-4 text-sm font-medium text-[#182230]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
          {/* Section 1: Basic Information */}
          <section className="rounded-[10px] border border-[#E5E7EB] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#182230]">1. Basic Information</h2>
            <p className="mt-1 text-sm text-[#667085]">Essential details for your alumni directory card.</p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-[#182230]">
                  Full Name <span className="text-red-600">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className={inputClass}
                />
              </label>

              <div className="sm:col-span-2">
                <span className="block text-sm font-medium text-[#182230]">
                  Profile Photograph <span className="text-red-600">*</span>
                </span>
                <div className="mt-2 flex flex-col gap-4 rounded-[8px] border border-dashed border-[#E5E7EB] bg-[#F7F9F8] p-4 sm:flex-row sm:items-center">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-[#E5E7EB] bg-white text-[#173B70]">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Profile preview" className="h-full w-full object-cover" />
                    ) : (
                      <IconPhoto className="h-8 w-8 text-[#667085]" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      className="block w-full text-sm text-[#667085] file:mr-4 file:rounded-[6px] file:border file:border-[#E5E7EB] file:bg-white file:px-4 file:py-2 file:text-sm file:font-medium file:text-[#173B70] hover:file:border-[#173B70]"
                    />
                    <p className="mt-1.5 text-xs text-[#667085]">
                      JPG, PNG, or WebP format. Maximum file size: 5 MB.
                    </p>
                    {photoError && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                        {photoError}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <label className="block">
                <span className="text-sm font-medium text-[#182230]">
                  Graduation Year <span className="text-red-600">*</span>
                </span>
                <input
                  type="number"
                  required
                  min="1980"
                  max="2100"
                  value={form.graduationYear}
                  onChange={(e) => update('graduationYear', e.target.value)}
                  placeholder="e.g. 2023"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[#182230]">
                  Department / Branch <span className="text-red-600">*</span>
                </span>
                <select
                  required
                  value={form.department}
                  onChange={(e) => update('department', e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select department</option>
                  {NITJ_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </label>

              {form.department === 'Other' && (
                <label className="block sm:col-span-2">
                  <span className="text-sm font-medium text-[#182230]">
                    Specify Department / Branch <span className="text-red-600">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={form.customDepartment}
                    onChange={(e) => update('customDepartment', e.target.value)}
                    placeholder="Enter your academic department"
                    className={inputClass}
                  />
                </label>
              )}

              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-[#182230]">
                  Current Location <span className="font-normal text-[#667085]">(optional)</span>
                </span>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => update('location', e.target.value)}
                  placeholder="e.g. Bengaluru, India"
                  className={inputClass}
                />
              </label>
            </div>
          </section>

          {/* Optional detailed association fields are kept in the payload for existing records,
              but are not shown in the shorter registration form. */}
          {SHOW_EXTENDED_SECTIONS && (
          <section className="rounded-[10px] border border-[#E5E7EB] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#182230]">2. Aarogya Association</h2>
            <p className="mt-1 text-sm text-[#667085]">Your role and involvement during your time at Aarogya NITJ.</p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-[#182230]">Former Position in Aarogya</span>
                <select
                  value={form.formerPosition}
                  onChange={(e) => update('formerPosition', e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select position</option>
                  {AAROGYA_POSITIONS.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </label>

              {form.formerPosition === 'Other' && (
                <label className="block sm:col-span-2">
                  <span className="text-sm font-medium text-[#182230]">Specify Former Position</span>
                  <input
                    type="text"
                    value={form.customFormerPosition}
                    onChange={(e) => update('customFormerPosition', e.target.value)}
                    placeholder="Enter your club role"
                    className={inputClass}
                  />
                </label>
              )}

              <label className="block">
                <span className="text-sm font-medium text-[#182230]">Year of Joining</span>
                <input
                  type="number"
                  min="1980"
                  max="2100"
                  value={form.tenureStart}
                  onChange={(e) => update('tenureStart', e.target.value)}
                  placeholder="e.g. 2019"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[#182230]">Year of Leaving</span>
                <input
                  type="number"
                  min="1980"
                  max="2100"
                  value={form.tenureEnd}
                  onChange={(e) => update('tenureEnd', e.target.value)}
                  placeholder="e.g. 2023"
                  className={inputClass}
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-[#182230]">
                  Responsibilities &amp; Contributions
                </span>
                <textarea
                  rows="3"
                  value={form.aarogyaResponsibilities}
                  onChange={(e) => update('aarogyaResponsibilities', e.target.value)}
                  placeholder="Describe the initiatives, camps, or teams you contributed to at Aarogya."
                  className={textareaClass}
                />
              </label>
            </div>
          </section>
          )}

          {/* Section 2: Current Work */}
          <section className="rounded-[10px] border border-[#E5E7EB] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#182230]">2. Current Work</h2>
            <p className="mt-1 text-sm text-[#667085]">Tell us where you are working now.</p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-[#182230]">Current Company / Organisation</span>
                <input
                  type="text"
                  value={form.currentCompany}
                  onChange={(e) => update('currentCompany', e.target.value)}
                  placeholder="e.g. ABC Technologies"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[#182230]">Current Designation</span>
                <input
                  type="text"
                  value={form.currentDesignation}
                  onChange={(e) => update('currentDesignation', e.target.value)}
                  placeholder="e.g. Software Engineer"
                  className={inputClass}
                />
              </label>

              <label className="hidden sm:col-span-2">
                <span className="text-sm font-medium text-[#182230]">Industry</span>
                <input
                  type="text"
                  value={form.industry}
                  onChange={(e) => update('industry', e.target.value)}
                  placeholder="e.g. Information Technology, Healthcare, Consulting"
                  className={inputClass}
                />
              </label>

              <label className="hidden sm:col-span-2">
                <span className="text-sm font-medium text-[#182230]">
                  Previous Professional Experience{' '}
                  <span className="font-normal text-[#667085]">(optional)</span>
                </span>
                <textarea
                  rows="3"
                  value={form.previousExperience}
                  onChange={(e) => update('previousExperience', e.target.value)}
                  placeholder="List previous organisations or roles, if you would like to share them."
                  className={textareaClass}
                />
              </label>
            </div>
          </section>

          {SHOW_EXTENDED_SECTIONS && (
          <section className="rounded-[10px] border border-[#E5E7EB] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#182230]">4. Introduction &amp; Reflections</h2>
            <p className="mt-1 text-sm text-[#667085]">
              Empty sections will automatically be omitted from your public profile.
            </p>

            <div className="mt-5 space-y-5">
              <label className="block">
                <span className="text-sm font-medium text-[#182230]">About Me</span>
                <textarea
                  rows="3"
                  value={form.aboutMe}
                  onChange={(e) => update('aboutMe', e.target.value)}
                  placeholder="Write a brief introduction about yourself."
                  className={textareaClass}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[#182230]">My Journey at Aarogya</span>
                <textarea
                  rows="3"
                  value={form.aarogyaJourney}
                  onChange={(e) => update('aarogyaJourney', e.target.value)}
                  placeholder="Share memorable experiences or milestones from your Aarogya days."
                  className={textareaClass}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[#182230]">Professional Journey</span>
                <textarea
                  rows="3"
                  value={form.professionalJourney}
                  onChange={(e) => update('professionalJourney', e.target.value)}
                  placeholder="Share highlights from your career path or key professional achievements."
                  className={textareaClass}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[#182230]">Advice for Juniors</span>
                <textarea
                  rows="3"
                  value={form.adviceForJuniors}
                  onChange={(e) => update('adviceForJuniors', e.target.value)}
                  placeholder="Any guidance or perspective you would like to pass on to current students."
                  className={textareaClass}
                />
              </label>
            </div>
          </section>
          )}

          {/* Section 3: Contact Information */}
          <section className="rounded-[10px] border border-[#E5E7EB] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#182230]">3. Contact Information</h2>
            <p className="mt-1 text-sm text-[#667085]">
              Your email helps us verify submissions and prevent duplicates. Public visibility is strictly controlled below.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-[#182230]">
                  Email Address <span className="text-red-600">*</span>
                </span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </label>

              <label className="hidden">
                <span className="text-sm font-medium text-[#182230]">Mobile Number</span>
                <input
                  type="tel"
                  value={form.mobile}
                  onChange={(e) => update('mobile', e.target.value)}
                  placeholder="e.g. +91 9876543210"
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[#182230]">LinkedIn URL</span>
                <input
                  type="url"
                  value={form.linkedin}
                  onChange={(e) => update('linkedin', e.target.value)}
                  placeholder="https://www.linkedin.com/in/your-profile"
                  className={inputClass}
                />
              </label>

              <label className="hidden">
                <span className="text-sm font-medium text-[#182230]">Personal Website</span>
                <input
                  type="url"
                  value={form.website}
                  onChange={(e) => update('website', e.target.value)}
                  placeholder="https://yourwebsite.com"
                  className={inputClass}
                />
              </label>
            </div>
          </section>

          {/* Keep consent visible; detailed privacy choices use their safe defaults. */}
          <section className="rounded-[10px] border border-[#E5E7EB] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-[#182230]">Consent</h2>
            <div className="hidden mt-5 space-y-3">
              <VisibilityToggle
                label="Show my email publicly"
                value={form.emailPublic}
                onChange={(val) => update('emailPublic', val)}
              />
              <VisibilityToggle
                label="Show my mobile number publicly"
                value={form.mobilePublic}
                disabled={!form.mobile.trim()}
                onChange={(val) => update('mobilePublic', val)}
              />
              <VisibilityToggle
                label="Show my LinkedIn publicly"
                value={form.linkedinPublic}
                disabled={!form.linkedin.trim()}
                onChange={(val) => update('linkedinPublic', val)}
              />
              <VisibilityToggle
                label="Show my personal website publicly"
                value={form.websitePublic}
                disabled={!form.website.trim()}
                onChange={(val) => update('websitePublic', val)}
              />
              <VisibilityToggle
                label="Available to mentor current NITJ students"
                value={form.availableForMentorship}
                onChange={(val) => update('availableForMentorship', val)}
              />
            </div>

            <label className="mt-6 flex items-start gap-3 rounded-[8px] border border-[#E5E7EB] bg-[#F7F9F8] p-4">
              <input
                type="checkbox"
                checked={form.consentAccepted}
                onChange={(e) => update('consentAccepted', e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#173B70]"
              />
              <span className="text-sm font-medium leading-6 text-[#182230]">
                I agree to the publication of the information I have selected for public display on the Aarogya NITJ website.
              </span>
            </label>
          </section>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Link
              to="/alumni"
              className="inline-flex min-h-[42px] items-center rounded-[6px] border border-[#E5E7EB] bg-white px-5 py-2 text-sm font-medium text-[#182230] transition-colors hover:border-[#173B70] hover:text-[#173B70]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[42px] items-center rounded-[6px] bg-[#159957] px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-[#128048] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Submitting profile…' : 'Submit Registration'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default AlumniRegister;
