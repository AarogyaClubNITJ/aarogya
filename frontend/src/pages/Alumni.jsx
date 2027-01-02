import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Marquee from 'react-fast-marquee';
import {
  IconArrowLeft,
  IconBrandLinkedin,
  IconChevronDown,
  IconExternalLink,
  IconMail,
  IconMapPin,
  IconPhone,
  IconSearch,
  IconWorld,
  IconX,
} from '@tabler/icons-react';
import { alumniApi } from '../utils/alumniApi';
import { formatBatchLabel, isValidExternalUrl } from '../utils/alumniConstants';
import { AlumniPortrait, CompanyLogo } from '../components/AlumniShared';

const COMPANY_LOGO_META = {
  'accenture-logo-500x281.webp': { name: 'Accenture', match: ['accenture'] },
  'amazon_logo.svg.webp': { name: 'Amazon', match: ['amazon'] },
  'cipla_logo.svg.webp': { name: 'Cipla', match: ['cipla'] },
  'hindustan_petroleum_logo.svg.webp': { name: 'Hindustan Petroleum', match: ['hindustan petroleum', 'hpcl'] },
  'images (2).webp': { name: 'Siemens Energy', match: ['siemens'] },
  'jindal-stainless.webp': { name: 'Jindal Stainless', match: ['jindal stainless', 'jindal'] },
  'jsw_group_logo.svg': { name: 'JSW Group', match: ['jsw'] },
  'l&t.webp': { name: 'Larsen & Toubro', match: ['larsen', 'l&t', 'toubro'] },
  'powergrid_new_logo.webp': { name: 'Power Grid', match: ['power grid', 'powergrid'] },
  'reliance-industries-limited-logo.webp': { name: 'Reliance Industries', match: ['reliance'] },
  'sun-pharma.svg': { name: 'Sun Pharma', match: ['sun pharma'] },
  'tata-logo-500x281.webp': { name: 'Tata', match: ['tata'] },
};

const companyLogos = Object.entries(
  import.meta.glob(
    '../assets/companies/*.{png,jpg,jpeg,svg,webp,avif,gif,PNG,JPG,JPEG,SVG,WEBP,AVIF,GIF}',
    { eager: true, import: 'default' }
  )
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, src]) => {
    const filename = path.split('/').pop() || '';
    const meta = COMPANY_LOGO_META[filename.toLowerCase()];
    const fallbackName = filename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Company';
    return {
      key: path,
      src,
      alt: meta?.name || fallbackName,
      companyName: meta?.name || fallbackName,
      matchKeywords: meta?.match || [fallbackName.toLowerCase()],
    };
  });

const resolveCompanyFilterValue = (logo, availableCompanies = []) => {
  const matched = availableCompanies.find((company) => {
    const lower = String(company || '').toLowerCase();
    return logo.matchKeywords.some((kw) => lower.includes(kw));
  });
  return matched || logo.companyName;
};

const DirectorySkeleton = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3" aria-label="Loading alumni profiles">
    {Array.from({ length: 6 }).map((_, idx) => (
      <div
        key={idx}
        className="flex flex-col rounded-3xl border border-[#E5EAF0] bg-white p-5 animate-pulse motion-reduce:animate-none"
      >
        <div className="aspect-square w-full rounded-2xl bg-[#E5EAF0]" />
        <div className="mt-4 space-y-2.5">
          <div className="h-5 w-2/3 rounded bg-[#E5EAF0]" />
          <div className="h-4 w-3/4 rounded bg-[#F7F9FC]" />
          <div className="h-3.5 w-1/2 rounded bg-[#F7F9FC]" />
        </div>
      </div>
    ))}
  </div>
);

const AlumniCard = ({ alumni, onViewProfile }) => {
  const displayName = alumni.fullName || alumni.name || 'Aarogya Alumnus';
  const batchText = formatBatchLabel(alumni.graduationYear);
  const deptAndBatch = [alumni.department, batchText].filter(Boolean).join(' · ');
  const formerPos = alumni.formerPosition || alumni.aarogyaRole || '';
  const workLine = [alumni.currentDesignation, alumni.currentCompany].filter(Boolean).join(' · ');
  const linkedinHref = alumni.linkedin || alumni.linkedinUrl || '';
  const hasLinkedIn = isValidExternalUrl(linkedinHref);
  const hasEmail = Boolean(alumni.email);

  return (
    <article className="flex h-full flex-col rounded-3xl border border-[#E5E7EB] bg-white p-5">
      <div className="aspect-square w-full overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F7F9F8]">
        <AlumniPortrait
          src={alumni.profileImage}
          alt={displayName}
          className="h-full w-full"
          textClassName="text-[28px]"
        />
      </div>

      <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <h3 className="text-[18px] font-semibold leading-snug text-[#182230]">{displayName}</h3>

          {workLine ? (
            <div className="flex items-center gap-2 text-[14px] font-medium leading-snug text-[#19378C]">
              {alumni.companyLogo && (
                <CompanyLogo
                  src={alumni.companyLogo}
                  companyName={alumni.currentCompany}
                  className="h-5 w-5"
                />
              )}
              <span className="truncate">{workLine}</span>
            </div>
          ) : (
            formerPos && (
              <p className="text-[14px] font-medium leading-snug text-[#19378C]">
                Former {formerPos}, Aarogya NITJ
              </p>
            )
          )}

          {deptAndBatch && (
            <p className="text-[13px] font-normal leading-snug text-[#667085]">{deptAndBatch}</p>
          )}

          {workLine && formerPos && (
            <p className="pt-0.5 text-[13px] font-medium leading-snug text-[#667085]">
              Former {formerPos}, Aarogya NITJ
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {hasLinkedIn && (
              <a
                href={linkedinHref}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${displayName}'s LinkedIn profile`}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#182230] transition-colors hover:border-[#17399D] hover:text-[#17399D]"
              >
                <IconBrandLinkedin className="h-4 w-4 text-[#19378C]" aria-hidden="true" />
                LinkedIn
              </a>
            )}
            {hasEmail && (
              <a
                href={`mailto:${alumni.email}`}
                aria-label={`Email ${displayName}`}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#182230] transition-colors hover:border-[#17399D] hover:text-[#17399D]"
              >
                <IconMail className="h-4 w-4 text-[#19378C]" aria-hidden="true" />
                Email
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onViewProfile(alumni)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F4F7FF] px-3.5 py-1.5 text-[13px] font-medium text-[#19378C] transition-colors hover:border-[#17399D] hover:bg-[#17399D] hover:text-white"
          >
            <span>Profile</span>
            <IconExternalLink className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};

export const AlumniProfileSections = ({ alumni }) => {
  if (!alumni) return null;
  const displayName = alumni.fullName || alumni.name || 'Aarogya Alumnus';
  const connect = alumni.connect || {};
  const hasLinkedin = isValidExternalUrl(connect.linkedin);
  const hasWebsite = isValidExternalUrl(connect.website);
  const hasEmail = Boolean(connect.email);
  const hasMobile = Boolean(connect.mobile);
  const hasConnectSection = hasLinkedin || hasWebsite || hasEmail || hasMobile;

  const formerPos = alumni.formerPosition || alumni.aarogyaRole || '';
  const hasAarogyaJourney = Boolean(
    formerPos ||
      alumni.tenure ||
      alumni.aarogyaResponsibilities ||
      alumni.aarogyaJourney ||
      (alumni.achievements && alumni.achievements.length > 0)
  );

  const hasProfessionalJourney = Boolean(
    alumni.currentCompany ||
      alumni.currentDesignation ||
      alumni.industry ||
      alumni.previousExperience ||
      alumni.professionalJourney
  );

  return (
    <div className="space-y-5 font-Registan">
      {/* 1. Profile Header */}
      <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <div className="h-36 w-36 shrink-0 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F7F9F8] sm:h-40 sm:w-40">
            <AlumniPortrait
              src={alumni.profileImage}
              alt={displayName}
              className="h-full w-full"
              textClassName="text-[28px]"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-[28px] font-semibold leading-tight text-[#182230]">{displayName}</h2>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[14px] font-normal text-[#667085]">
              {alumni.department && <span>{alumni.department}</span>}
              {alumni.graduationYear && (
                <span className="rounded-xl border border-[#E5E7EB] bg-[#F7F9F8] px-2.5 py-0.5 text-[13px] font-medium text-[#19378C]">
                  Batch {alumni.graduationYear}
                </span>
              )}
              {alumni.location && (
                <span className="inline-flex items-center gap-1">
                  <IconMapPin className="h-4 w-4 text-[#19378C]" aria-hidden="true" />
                  {alumni.location}
                </span>
              )}
            </div>

            {(formerPos || alumni.tenure) && (
              <div className="mt-4 border-l-2 border-[#19378C] pl-3">
                {formerPos && (
                  <p className="text-[14px] font-medium text-[#19378C]">
                    Former {formerPos}, Aarogya NITJ
                  </p>
                )}
                {alumni.tenure && (
                  <p className="mt-0.5 text-[13px] font-normal text-[#667085]">
                    Tenure: {alumni.tenure}
                  </p>
                )}
              </div>
            )}

            {(alumni.currentDesignation || alumni.currentCompany) && (
              <div className="mt-4 flex items-center gap-2.5">
                {alumni.companyLogo && (
                  <CompanyLogo
                    src={alumni.companyLogo}
                    companyName={alumni.currentCompany}
                    className="h-6 w-6"
                  />
                )}
                <div>
                  {alumni.currentDesignation && (
                    <p className="text-[14px] font-semibold text-[#182230]">
                      {alumni.currentDesignation}
                    </p>
                  )}
                  {alumni.currentCompany && (
                    <p className="text-[13px] font-normal text-[#667085]">
                      {alumni.currentCompany}
                    </p>
                  )}
                </div>
              </div>
            )}

            {hasConnectSection && (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-[#E5E7EB] pt-4">
                {hasLinkedin && (
                  <a
                    href={connect.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-2 rounded-xl bg-[#19378C] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#19378C]"
                  >
                    <IconBrandLinkedin className="h-4 w-4" aria-hidden="true" />
                    LinkedIn
                  </a>
                )}
                {hasEmail && (
                  <a
                    href={`mailto:${connect.email}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#182230] transition-colors hover:border-[#19378C] hover:text-[#19378C]"
                  >
                    <IconMail className="h-4 w-4 text-[#19378C]" aria-hidden="true" />
                    Email
                  </a>
                )}
                {hasMobile && (
                  <a
                    href={`tel:${connect.mobile}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#182230] transition-colors hover:border-[#19378C] hover:text-[#19378C]"
                  >
                    <IconPhone className="h-4 w-4 text-[#19378C]" aria-hidden="true" />
                    {connect.mobile}
                  </a>
                )}
                {hasWebsite && (
                  <a
                    href={connect.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#182230] transition-colors hover:border-[#19378C] hover:text-[#19378C]"
                  >
                    <IconWorld className="h-4 w-4 text-[#19378C]" aria-hidden="true" />
                    Website
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. About Me */}
      {alumni.aboutMe && (
        <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6">
          <h3 className="text-[18px] font-semibold text-[#182230]">About Me</h3>
          <p className="mt-2.5 whitespace-pre-line text-[14px] font-normal leading-relaxed text-[#667085]">
            {alumni.aboutMe}
          </p>
        </section>
      )}

      {/* 3. My Journey at Aarogya */}
      {hasAarogyaJourney && (
        <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6">
          <h3 className="text-[18px] font-semibold text-[#182230]">My Journey at Aarogya</h3>
          {(formerPos || alumni.tenure) && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {formerPos && (
                <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F9F8] p-3.5">
                  <p className="text-[13px] font-medium text-[#667085]">Position Held</p>
                  <p className="mt-1 text-[14px] font-semibold text-[#182230]">{formerPos}</p>
                </div>
              )}
              {alumni.tenure && (
                <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F9F8] p-3.5">
                  <p className="text-[13px] font-medium text-[#667085]">Tenure</p>
                  <p className="mt-1 text-[14px] font-semibold text-[#182230]">{alumni.tenure}</p>
                </div>
              )}
            </div>
          )}

          {alumni.aarogyaResponsibilities && (
            <div className="mt-4">
              <h4 className="text-[14px] font-semibold text-[#19378C]">
                Responsibilities &amp; Contributions
              </h4>
              <p className="mt-1.5 whitespace-pre-line text-[14px] font-normal leading-relaxed text-[#667085]">
                {alumni.aarogyaResponsibilities}
              </p>
            </div>
          )}

          {alumni.aarogyaJourney && (
            <div className="mt-4">
              <h4 className="text-[14px] font-semibold text-[#19378C]">Memorable Experiences</h4>
              <p className="mt-1.5 whitespace-pre-line text-[14px] font-normal leading-relaxed text-[#667085]">
                {alumni.aarogyaJourney}
              </p>
            </div>
          )}

          {alumni.achievements?.length > 0 && (
            <div className="mt-4">
              <h4 className="text-[14px] font-semibold text-[#19378C]">Key Highlights</h4>
              <ul className="mt-2 space-y-2 text-[14px] font-normal text-[#667085]">
                {alumni.achievements.map((item, idx) => (
                  <li key={idx} className="border-l-2 border-[#159957] pl-3 leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* 4. Professional Journey */}
      {hasProfessionalJourney && (
        <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6">
          <h3 className="text-[18px] font-semibold text-[#182230]">Professional Journey</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {alumni.currentCompany && (
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F9F8] p-3.5">
                <p className="text-[13px] font-medium text-[#667085]">Current Organisation</p>
                <p className="mt-1 text-[14px] font-semibold text-[#182230]">{alumni.currentCompany}</p>
              </div>
            )}
            {alumni.currentDesignation && (
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F9F8] p-3.5">
                <p className="text-[13px] font-medium text-[#667085]">Current Role</p>
                <p className="mt-1 text-[14px] font-semibold text-[#182230]">
                  {alumni.currentDesignation}
                </p>
              </div>
            )}
            {alumni.industry && (
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F9F8] p-3.5">
                <p className="text-[13px] font-medium text-[#667085]">Industry</p>
                <p className="mt-1 text-[14px] font-semibold text-[#182230]">{alumni.industry}</p>
              </div>
            )}
          </div>

          {alumni.previousExperience && (
            <div className="mt-4">
              <h4 className="text-[14px] font-semibold text-[#19378C]">
                Previous Organisations &amp; Experience
              </h4>
              <p className="mt-1.5 whitespace-pre-line text-[14px] font-normal leading-relaxed text-[#667085]">
                {alumni.previousExperience}
              </p>
            </div>
          )}

          {alumni.professionalJourney && (
            <div className="mt-4">
              <h4 className="text-[14px] font-semibold text-[#19378C]">Career Notes</h4>
              <p className="mt-1.5 whitespace-pre-line text-[14px] font-normal leading-relaxed text-[#667085]">
                {alumni.professionalJourney}
              </p>
            </div>
          )}
        </section>
      )}

      {/* 5. Advice for Juniors */}
      {alumni.adviceForJuniors && (
        <section className="rounded-3xl border border-[#E5E7EB] bg-[#F7F9F8] p-6">
          <h3 className="text-[18px] font-semibold text-[#182230]">Advice for Juniors</h3>
          <blockquote className="mt-3 whitespace-pre-line border-l-2 border-[#19378C] pl-4 text-[14px] font-normal leading-relaxed text-[#182230]">
            {alumni.adviceForJuniors}
          </blockquote>
        </section>
      )}

      {/* 6. Connect */}
      {hasConnectSection && (
        <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6">
          <h3 className="text-[18px] font-semibold text-[#182230]">Connect</h3>
          <p className="mt-1 text-[13px] font-normal text-[#667085]">
            Contact details shared publicly by {displayName}.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {hasLinkedin && (
              <a
                href={connect.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-[14px] font-medium text-[#182230] transition-colors hover:border-[#19378C] hover:text-[#19378C]"
              >
                <IconBrandLinkedin className="h-4 w-4 shrink-0 text-[#19378C]" aria-hidden="true" />
                <span className="truncate">LinkedIn Profile</span>
              </a>
            )}
            {hasEmail && (
              <a
                href={`mailto:${connect.email}`}
                className="flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-[14px] font-medium text-[#182230] transition-colors hover:border-[#19378C] hover:text-[#19378C]"
              >
                <IconMail className="h-4 w-4 shrink-0 text-[#19378C]" aria-hidden="true" />
                <span className="truncate">{connect.email}</span>
              </a>
            )}
            {hasMobile && (
              <a
                href={`tel:${connect.mobile}`}
                className="flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-[14px] font-medium text-[#182230] transition-colors hover:border-[#19378C] hover:text-[#19378C]"
              >
                <IconPhone className="h-4 w-4 shrink-0 text-[#19378C]" aria-hidden="true" />
                <span className="truncate">{connect.mobile}</span>
              </a>
            )}
            {hasWebsite && (
              <a
                href={connect.website}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-[14px] font-medium text-[#182230] transition-colors hover:border-[#19378C] hover:text-[#19378C]"
              >
                <IconWorld className="h-4 w-4 shrink-0 text-[#19378C]" aria-hidden="true" />
                <span className="truncate">{connect.website}</span>
              </a>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export const AlumniProfileModal = ({ summaryAlumni, onClose }) => {
  const [fullProfile, setFullProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!summaryAlumni?._id) return;
    setLoading(true);
    setError('');
    alumniApi
      .getById(summaryAlumni._id)
      .then((res) => setFullProfile(res.item))
      .catch((err) => setError(err.message || 'Unable to load full alumni details.'))
      .finally(() => setLoading(false));
  }, [summaryAlumni]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const profileData = fullProfile || summaryAlumni;
  const displayName = profileData?.fullName || profileData?.name || 'Alumni Profile';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#182230]/60 p-3 font-Registan sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${displayName} profile`}
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
          <h2 className="text-[18px] font-semibold text-[#182230]">{displayName}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close alumni profile popup"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#667085] transition-colors hover:border-[#19378C] hover:text-[#19378C]"
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-[#F7F9F8] p-5 sm:p-6">
          {loading && !fullProfile && (
            <div className="mb-4 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 text-[14px] font-medium text-[#19378C]">
              Loading complete profile details…
            </div>
          )}
          {error && (
            <div role="alert" className="mb-4 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 text-[14px] font-medium text-[#182230]">
              {error}
            </div>
          )}
          <AlumniProfileSections alumni={profileData} />
        </div>
      </div>
    </div>
  );
};

export const AlumniPage = () => {
  const [directory, setDirectory] = useState({
    items: [],
    pagination: { page: 1, total: 0, totalPages: 1 },
    stats: { totalAlumni: 0, batchesCount: 0, companiesCount: 0, mentorsCount: 0 },
    filters: { graduationYears: [], departments: [], companies: [], formerPositions: [] },
  });
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    graduationYear: '',
    department: '',
    currentCompany: '',
    formerPosition: '',
    page: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAlumni, setSelectedAlumni] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((current) =>
        current.search === searchInput ? current : { ...current, search: searchInput, page: 1 }
      );
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadDirectory = useCallback(() => {
    setLoading(true);
    setError('');
    alumniApi
      .list({ ...filters, limit: 12 })
      .then((data) => setDirectory(data))
      .catch((err) => setError(err.message || 'Unable to load alumni directory.'))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value, page: 1 }));
  };

  const handleCompanyLogoClick = (logo) => {
    const targetValue = resolveCompanyFilterValue(logo, directory.filters?.companies || []);
    setFilters((current) => {
      const nextValue =
        current.currentCompany.toLowerCase() === targetValue.toLowerCase() ? '' : targetValue;
      return { ...current, currentCompany: nextValue, page: 1 };
    });
    const section = document.getElementById('alumni-directory');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setFilters({
      search: '',
      graduationYear: '',
      department: '',
      currentCompany: '',
      formerPosition: '',
      page: 1,
    });
  };

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.graduationYear ||
      filters.department ||
      filters.currentCompany ||
      filters.formerPosition
  );

  const { stats, filters: filterOptions, items, pagination } = directory;
  const isDirectoryEmpty = !loading && !error && stats?.totalAlumni === 0 && !hasActiveFilters;
  const featuredItems = items.filter((item) => item.isFeatured);
  const regularItems = items.filter((item) => !item.isFeatured);

  const filterSelects = [
    {
      key: 'graduationYear',
      label: 'Filter by graduation year',
      placeholder: 'All Batches',
      value: filters.graduationYear,
      options: (filterOptions.graduationYears || []).map((year) => ({
        value: year,
        label: `Batch ${year}`,
      })),
    },
    {
      key: 'department',
      label: 'Filter by department',
      placeholder: 'All Departments',
      value: filters.department,
      options: (filterOptions.departments || []).map((dept) => ({
        value: dept,
        label: dept,
      })),
    },
    {
      key: 'currentCompany',
      label: 'Filter by company',
      placeholder: 'All Organisations',
      value: filters.currentCompany,
      options: (filterOptions.companies || []).map((company) => ({
        value: company,
        label: company,
      })),
    },
    {
      key: 'formerPosition',
      label: 'Filter by Aarogya position',
      placeholder: 'All Club Roles',
      value: filters.formerPosition,
      options: (filterOptions.formerPositions || []).map((pos) => ({
        value: pos,
        label: pos,
      })),
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7F9FC] font-Registan text-[#19378C]">
      {/* Institutional Alumni Header */}
      <section className="border-b border-[#E5EAF0] bg-white">
        <div className="mx-auto max-w-3xl px-4 pb-4 pt-5 text-center sm:px-6 sm:pb-5 sm:pt-7 lg:px-8 lg:pb-6 lg:pt-8">
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[#19378C]">
            Aarogya Alumni Network
          </h1>
          <p className="mt-1.5 text-[14px] font-normal leading-relaxed text-[#718096]">
           The People Who Made Aarogya What It Is
          </p>
        </div>
      </section>

      {/* Senior Placement Company Logo Showcase */}
      {companyLogos.length > 0 && (
        <section
          aria-label="Companies where our seniors are placed"
          className="w-full overflow-hidden border-b border-[#E5EAF0] bg-[#F7F9FC] py-3.5 sm:py-4"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-2.5 flex items-center gap-3 sm:mb-3 sm:gap-5">
              <span className="h-px flex-1 bg-[#E5EAF0]" aria-hidden="true" />
              <div className="shrink-0 text-center">
                <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#17399D]">
                  Where Our Seniors Work
                </p>
              </div>
              <span className="h-px flex-1 bg-[#E5EAF0]" aria-hidden="true" />
            </div>

            <div className="relative overflow-hidden">
              <Marquee autoFill pauseOnHover speed={26} gradient={false}>
                {companyLogos.map((logo) => {
                  const targetValue = resolveCompanyFilterValue(logo, filterOptions.companies || []);
                  const hasCompanyFilter = Boolean(filters.currentCompany);
                  const isActive =
                    hasCompanyFilter &&
                    filters.currentCompany.toLowerCase() === targetValue.toLowerCase();
                  return (
                    <div key={logo.key} className="group flex items-center">
                      <button
                        type="button"
                        onClick={() => handleCompanyLogoClick(logo)}
                        aria-pressed={isActive}
                        aria-label={logo.companyName}
                        className={`relative flex h-11 w-28 shrink-0 items-center justify-center px-3 transition-opacity duration-200 cursor-pointer focus-visible:outline-none sm:h-12 sm:w-36 sm:px-4 md:h-12 md:w-40 md:px-5 ${
                          hasCompanyFilter
                            ? isActive
                              ? 'opacity-100'
                              : 'opacity-40 hover:opacity-85'
                            : 'opacity-85 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={logo.src}
                          alt={logo.alt}
                          loading="lazy"
                          decoding="async"
                          className="h-auto max-h-8 w-auto max-w-[92px] select-none object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-[1.03] sm:max-h-9 sm:max-w-[116px] md:max-h-10 md:max-w-[124px]"
                        />
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 left-1/2 h-[2px] w-10 -translate-x-1/2 rounded-full bg-[#17399D]"
                          />
                        )}
                      </button>
                      <span className="h-4 w-px shrink-0 bg-[#E5EAF0] sm:h-5" aria-hidden="true" />
                    </div>
                  );
                })}
              </Marquee>
            </div>
          </div>
        </section>
      )}

      {/* Search, Filters & Alumni Directory */}
      <section id="alumni-directory" aria-label="Alumni Directory" className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6 scroll-mt-24">
        {!isDirectoryEmpty && !error && (
          <div className="mb-4 rounded-3xl border border-[#E5EAF0] bg-white p-3.5 sm:mb-5 sm:p-4">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4 xl:grid-cols-12">
              <label className="group relative block sm:col-span-2 lg:col-span-4 xl:col-span-4">
                <span className="sr-only">Search by alumni name</span>
                <IconSearch
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569] transition-colors group-focus-within:text-[#19378C]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by alumni name"
                  className="h-[40px] w-full rounded-xl border border-[#E5EAF0] bg-white pl-10 pr-9 text-[14px] font-normal text-[#19378C] placeholder:text-[#475569] transition-colors hover:border-[#17399D]/50 focus:border-[#19378C] focus:outline-none focus:ring-2 focus:ring-[#19378C]/15 sm:h-[42px]"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput('')}
                    aria-label="Clear search query"
                    className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-[#475569] transition-colors hover:text-[#19378C]"
                  >
                    <IconX className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </label>

              {filterSelects.map((selectConfig) => (
                <div key={selectConfig.key} className="group relative xl:col-span-2">
                  <select
                    aria-label={selectConfig.label}
                    value={selectConfig.value}
                    onChange={(e) => updateFilter(selectConfig.key, e.target.value)}
                    className={`h-[40px] w-full cursor-pointer appearance-none rounded-xl border border-[#E5EAF0] bg-white pl-3.5 pr-9 text-[14px] transition-colors hover:border-[#17399D]/50 focus:border-[#19378C] focus:outline-none focus:ring-2 focus:ring-[#19378C]/15 sm:h-[42px] ${
                      selectConfig.value ? 'font-semibold text-[#19378C]' : 'font-medium text-[#334155]'
                    }`}
                  >
                    <option value="" className="text-[#334155]">
                      {selectConfig.placeholder}
                    </option>
                    {selectConfig.options.map((opt) => (
                      <option key={opt.value} value={opt.value} className="text-[#19378C]">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <IconChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569] transition-colors group-focus-within:text-[#19378C]"
                    aria-hidden="true"
                  />
                </div>
              ))}
            </div>

            {hasActiveFilters && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5EAF0] pt-3 sm:mt-3.5 sm:pt-3.5">
                <p className="text-[13px] font-normal text-[#718096]">
                  Showing {pagination.total} matching {pagination.total === 1 ? 'profile' : 'profiles'}
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3 py-1.5 text-[13px] font-medium text-[#19378C] transition-colors hover:border-[#17399D] hover:bg-white"
                >
                  <IconX className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear filters
                </button>
              </div>
            )}
          </div>
        )}

        {loading && <DirectorySkeleton />}

        {!loading && error && (
          <div role="alert" className="rounded-3xl border border-[#E5EAF0] bg-white px-5 py-7 text-center sm:px-6 sm:py-8">
            <p className="text-[14px] font-medium text-[#19378C]">
              Unable to load the alumni directory right now.
            </p>
            <p className="mt-1.5 text-[13px] font-normal text-[#718096]">{error}</p>
            <button
              type="button"
              onClick={loadDirectory}
              className="mt-4 inline-flex min-h-[38px] w-fit items-center rounded-xl bg-[#19378C] px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#17399D] sm:min-h-[40px] sm:px-5"
            >
              Try Again
            </button>
          </div>
        )}

        {isDirectoryEmpty && (
          <div className="mx-auto max-w-2xl rounded-3xl border border-[#E5EAF0] border-l-4 border-l-[#19378C] bg-white p-5 sm:p-6">
            <h2 className="text-[18px] font-semibold text-[#19378C]">
              No alumni profiles are published yet.
            </h2>
            <p className="mt-2 text-[14px] font-normal leading-relaxed text-[#718096]">
              Verified alumni profiles approved by club coordinators will appear in this directory.
            </p>
          </div>
        )}

        {!loading && !error && !isDirectoryEmpty && items.length === 0 && (
          <div className="rounded-3xl border border-[#E5EAF0] bg-white px-5 py-8 text-center sm:px-6 sm:py-10">
            <p className="text-[14px] font-medium text-[#19378C]">
              No alumni profiles match your search criteria.
            </p>
            <p className="mt-1.5 text-[13px] font-normal text-[#718096]">
              Adjust or clear your filters to view all registered alumni.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex min-h-[38px] w-fit items-center rounded-xl border border-[#19378C] bg-white px-4 py-2 text-[14px] font-medium text-[#19378C] transition-colors hover:bg-[#19378C] hover:text-white sm:min-h-[40px] sm:px-5"
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="space-y-6 sm:space-y-8">
            {featuredItems.length > 0 && (
              <div>
                <div className="mb-3 flex items-center gap-2.5 sm:mb-4">
                  <span className="h-[2px] w-6 rounded-full bg-[#B89B62]" aria-hidden="true" />
                  <h2 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#19378C]">
                    Featured Alumni
                  </h2>
                  <span className="h-px flex-1 bg-[#E5EAF0]" aria-hidden="true" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                  {featuredItems.map((alumni) => (
                    <AlumniCard
                      key={alumni._id}
                      alumni={alumni}
                      onViewProfile={setSelectedAlumni}
                    />
                  ))}
                </div>
              </div>
            )}

            {regularItems.length > 0 && (
              <div>
                {featuredItems.length > 0 && (
                  <div className="mb-3 flex items-center gap-2.5 sm:mb-4">
                    <h2 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#718096]">
                      Alumni Directory
                    </h2>
                    <span className="h-px flex-1 bg-[#E5EAF0]" aria-hidden="true" />
                  </div>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                  {regularItems.map((alumni) => (
                    <AlumniCard
                      key={alumni._id}
                      alumni={alumni}
                      onViewProfile={setSelectedAlumni}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {!loading && !error && pagination?.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3 sm:mt-7 sm:gap-4">
            <button
              type="button"
              disabled={filters.page <= 1}
              onClick={() => setFilters((current) => ({ ...current, page: current.page - 1 }))}
              className="min-h-[38px] rounded-xl border border-[#E5EAF0] bg-white px-4 py-2 text-[13px] font-medium text-[#19378C] transition-colors hover:border-[#19378C] hover:text-[#19378C] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-[13px] font-normal text-[#718096]">
              Page {filters.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={filters.page >= pagination.totalPages}
              onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))}
              className="min-h-[38px] rounded-xl border border-[#E5EAF0] bg-white px-4 py-2 text-[13px] font-medium text-[#19378C] transition-colors hover:border-[#19378C] hover:text-[#19378C] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>

      {selectedAlumni && (
        <AlumniProfileModal
          summaryAlumni={selectedAlumni}
          onClose={() => setSelectedAlumni(null)}
        />
      )}
    </main>
  );
};

export const AlumniDetailPage = () => {
  const { id } = useParams();
  const [alumni, setAlumni] = useState(null);
  const [state, setState] = useState({ loading: true, error: '' });

  useEffect(() => {
    setState({ loading: true, error: '' });
    alumniApi
      .getById(id)
      .then((data) => setAlumni(data.item))
      .catch((err) => setState({ loading: false, error: err.message || 'Profile not found.' }))
      .finally(() => setState((current) => ({ ...current, loading: false })));
  }, [id]);

  if (state.loading) {
    return (
      <main className="min-h-screen bg-[#F7F9F8] px-4 py-10 font-Registan sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl animate-pulse space-y-6">
          <div className="h-5 w-40 rounded bg-[#E5E7EB]" />
          <div className="h-48 rounded-3xl border border-[#E5E7EB] bg-white" />
        </div>
      </main>
    );
  }

  if (state.error || !alumni) {
    return (
      <main className="min-h-screen bg-[#F7F9F8] px-4 py-14 font-Registan sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-3xl border border-[#E5E7EB] bg-white p-8 text-center">
          <h1 className="text-[28px] font-semibold text-[#182230]">Alumni Profile Unavailable</h1>
          <p className="mt-2 text-[14px] font-normal text-[#667085]">
            {state.error || 'This profile could not be found or is not publicly available.'}
          </p>
          <Link
            to="/alumni"
            className="mt-6 inline-flex min-h-[40px] items-center rounded-xl bg-[#19378C] px-5 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#19378C]"
          >
            Back to Alumni Network
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F9F8] px-4 py-10 font-Registan text-[#182230] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          to="/alumni"
          className="inline-flex min-h-[36px] items-center gap-1.5 text-[14px] font-medium text-[#19378C] hover:underline"
        >
          <IconArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Alumni Network
        </Link>
        <AlumniProfileSections alumni={alumni} />
      </div>
    </main>
  );
};

export default AlumniPage;
