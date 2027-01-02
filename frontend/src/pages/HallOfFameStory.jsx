import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  IconArrowLeft,
  IconBrandLinkedin,
  IconMail,
  IconPhone,
  IconWorld,
  IconX,
} from '@tabler/icons-react';
import { alumniApi, resolveMediaUrl } from '../utils/alumniApi';
import { formatBatchLabel, isValidExternalUrl } from '../utils/alumniConstants';
import { AlumniPortrait, CompanyLogo } from '../components/AlumniShared';

const HallOfFameStory = () => {
  const { id } = useParams();
  const [story, setStory] = useState(null);
  const [state, setState] = useState({ loading: true, error: '' });
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  useEffect(() => {
    setState({ loading: true, error: '' });
    alumniApi
      .getHallOfFameById(id)
      .then((res) => setStory(res.item))
      .catch((err) => setState({ loading: false, error: err.message || 'Story not found.' }))
      .finally(() => setState((current) => ({ ...current, loading: false })));
  }, [id]);

  if (state.loading) {
    return (
      <main className="min-h-screen bg-[#F8FAFC] px-4 py-12 font-Registan sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl animate-pulse space-y-6 motion-reduce:animate-none">
          <div className="h-5 w-44 rounded bg-gray-200" />
          <div className="h-72 rounded-2xl bg-white" />
        </div>
      </main>
    );
  }

  if (state.error || !story) {
    return (
      <main className="min-h-screen bg-[#F8FAFC] px-4 py-16 font-Registan sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl border-l-4 border-[#17399D] bg-white p-8 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
          <h1 className="text-2xl font-semibold text-gray-900">Profile Unavailable</h1>
          <p className="mt-2 text-sm text-gray-600">
            {state.error || 'This Hall of Fame story could not be found.'}
          </p>
          <Link
            to="/hall-of-fame"
            className="mt-6 inline-flex min-h-[40px] items-center rounded-lg bg-[#17399D] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#17399D]"
          >
            Back to Hall of Fame
          </Link>
        </div>
      </main>
    );
  }

  const connect = story.connect || {};
  const hasLinkedin = isValidExternalUrl(connect.linkedin);
  const hasWebsite = isValidExternalUrl(connect.website);
  const hasEmail = Boolean(connect.email);
  const hasMobile = Boolean(connect.mobile);
  const hasAnyConnect = hasLinkedin || hasWebsite || hasEmail || hasMobile;

  const hasCareer = Boolean(
    story.careerHighlights ||
      story.currentCompany ||
      story.currentDesignation ||
      story.previousExperience
  );

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-10 font-Registan text-gray-900 sm:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/hall-of-fame"
            className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-[#17399D] hover:underline"
          >
            <IconArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Hall of Fame
          </Link>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/alumni"
              className="inline-flex min-h-[36px] items-center rounded-full border border-gray-300 bg-white px-4 py-1.5 text-xs font-medium text-gray-800 transition hover:border-[#17399D] hover:text-[#17399D]"
            >
              Explore Alumni
            </Link>
            {story.alumniId && (
              <Link
                to={`/alumni/${story.alumniId}`}
                className="inline-flex min-h-[36px] items-center rounded-full bg-gray-100 px-4 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-[#17399D] hover:text-white"
              >
                Full Alumni Profile
              </Link>
            )}
          </div>
        </div>

        {/* Profile Header Card */}
        <article className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] sm:p-8">
          <div className="grid items-start gap-8 md:grid-cols-[240px_1fr]">
            <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#EEF3FB]">
              <AlumniPortrait
                src={story.profileImage}
                alt={story.fullName}
                className="h-full w-full"
                textClassName="text-4xl"
              />
            </div>

            <div>
              <span className="rounded-full bg-[#E8F1FF] px-3 py-1 text-xs font-medium text-[#17399D]">
                {story.category}
              </span>

              <h1 className="mt-3 text-3xl font-semibold text-gray-900 sm:text-4xl">
                {story.fullName}
              </h1>

              <p className="mt-1.5 text-sm text-gray-600">
                {[
                  formatBatchLabel(story.graduationYear),
                  story.department,
                  story.servicePeriod ? `Service Period: ${story.servicePeriod}` : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>

              {story.leadershipPosition && (
                <p className="mt-3 text-base font-medium text-[#17399D]">
                  {story.leadershipPosition}, Aarogya NITJ
                </p>
              )}

              {story.achievementTitle && (
                <h2 className="mt-4 text-xl font-semibold text-gray-900">
                  {story.achievementTitle}
                </h2>
              )}

              {story.shortDescription && (
                <blockquote className="mt-2.5 border-l-2 border-[#17399D] pl-4 text-base leading-7 text-gray-700">
                  &ldquo;{story.shortDescription}&rdquo;
                </blockquote>
              )}

              {hasAnyConnect && (
                <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                  {hasLinkedin && (
                    <a
                      href={connect.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-2 rounded-full bg-[#17399D] px-4 py-1.5 text-xs font-medium text-white transition hover:bg-[#17399D]"
                    >
                      <IconBrandLinkedin className="h-3.5 w-3.5" aria-hidden="true" />
                      LinkedIn
                    </a>
                  )}
                  {hasEmail && (
                    <a
                      href={`mailto:${connect.email}`}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gray-100 px-3.5 py-1.5 text-xs font-medium text-gray-800 transition hover:bg-[#E8F1FF] hover:text-[#17399D]"
                    >
                      <IconMail className="h-3.5 w-3.5 text-[#17399D]" aria-hidden="true" />
                      Email
                    </a>
                  )}
                  {hasMobile && (
                    <a
                      href={`tel:${connect.mobile}`}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gray-100 px-3.5 py-1.5 text-xs font-medium text-gray-800 transition hover:bg-[#E8F1FF] hover:text-[#17399D]"
                    >
                      <IconPhone className="h-3.5 w-3.5 text-[#17399D]" aria-hidden="true" />
                      {connect.mobile}
                    </a>
                  )}
                  {hasWebsite && (
                    <a
                      href={connect.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gray-100 px-3.5 py-1.5 text-xs font-medium text-gray-800 transition hover:bg-[#E8F1FF] hover:text-[#17399D]"
                    >
                      <IconWorld className="h-3.5 w-3.5 text-[#17399D]" aria-hidden="true" />
                      Website
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </article>

        {story.personalIntro && (
          <section className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">Personal Introduction</h2>
            <p className="mt-2.5 whitespace-pre-line text-base leading-7 text-gray-700">
              {story.personalIntro}
            </p>
          </section>
        )}

        {story.detailedStory && (
          <section className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">Contribution to Aarogya</h2>
            <p className="mt-2.5 whitespace-pre-line text-base leading-7 text-gray-700">
              {story.detailedStory}
            </p>
          </section>
        )}

        {story.majorAchievements?.length > 0 && (
          <section className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">Major Achievements</h2>
            <ul className="mt-3 space-y-2.5 text-gray-700">
              {story.majorAchievements.map((item, idx) => (
                <li key={idx} className="border-l-2 border-[#17399D] pl-4 leading-7">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        )}

        {hasCareer && (
          <section className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">Professional Journey</h2>

            {(story.currentDesignation || story.currentCompany) && (
              <div className="mt-4 inline-flex items-center gap-3 rounded-xl bg-[#F8FAFC] px-4 py-2.5">
                {story.companyLogo && (
                  <CompanyLogo
                    src={story.companyLogo}
                    companyName={story.currentCompany}
                    className="h-6 w-6"
                  />
                )}
                <div>
                  {story.currentDesignation && (
                    <p className="text-sm font-semibold text-gray-900">{story.currentDesignation}</p>
                  )}
                  {story.currentCompany && (
                    <p className="text-sm text-gray-600">{story.currentCompany}</p>
                  )}
                </div>
              </div>
            )}

            {story.careerHighlights && (
              <p className="mt-4 whitespace-pre-line text-base leading-7 text-gray-700">
                {story.careerHighlights}
              </p>
            )}

            {story.previousExperience && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-[#17399D]">Earlier Experience</h3>
                <p className="mt-1.5 whitespace-pre-line text-base leading-7 text-gray-700">
                  {story.previousExperience}
                </p>
              </div>
            )}
          </section>
        )}

        {story.tenurePhotos?.length > 0 && (
          <section className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] sm:p-8">
            <h2 className="text-xl font-semibold text-gray-900">Photographs from Their Tenure</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {story.tenurePhotos.map((photo, idx) => (
                <figure
                  key={photo._id || idx}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-[#F8FAFC]"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(photo)}
                    className="block w-full overflow-hidden text-left focus:outline-none focus:ring-2 focus:ring-[#17399D]"
                  >
                    <img
                      src={resolveMediaUrl(photo.url)}
                      alt={photo.caption || `${story.fullName} photograph ${idx + 1}`}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition duration-300 hover:scale-[1.02] motion-reduce:transition-none"
                    />
                  </button>
                  {photo.caption && (
                    <figcaption className="px-3.5 py-2 text-xs text-gray-600">
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>

      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 font-Registan"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-white p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close photograph"
              className="absolute right-4 top-4 rounded-full bg-white/95 p-2 text-gray-800 shadow hover:bg-white"
            >
              <IconX className="h-5 w-5" />
            </button>
            <img
              src={resolveMediaUrl(lightboxPhoto.url)}
              alt={lightboxPhoto.caption || 'Tenure photograph'}
              className="max-h-[75vh] w-full rounded-xl object-contain"
            />
            {lightboxPhoto.caption && (
              <p className="px-2 pt-3 text-sm text-gray-700">{lightboxPhoto.caption}</p>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default HallOfFameStory;
