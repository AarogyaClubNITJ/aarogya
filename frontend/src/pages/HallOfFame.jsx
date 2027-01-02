import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconExternalLink } from '@tabler/icons-react';
import heroPhoto from '../assets/whatwedo/healthcamp.webp';
import { alumniApi } from '../utils/alumniApi';
import { formatBatchLabel } from '../utils/alumniConstants';
import { AlumniPortrait } from '../components/AlumniShared';

const HallOfFameSkeleton = () => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading Hall of Fame">
    {Array.from({ length: 3 }).map((_, idx) => (
      <div
        key={idx}
        className="flex flex-col rounded-2xl border border-gray-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)] animate-pulse motion-reduce:animate-none"
      >
        <div className="aspect-square w-full rounded-xl bg-gray-200" />
        <div className="mt-4 space-y-2 px-1">
          <div className="h-5 w-2/3 rounded bg-gray-200" />
          <div className="h-4 w-3/4 rounded bg-gray-100" />
          <div className="h-12 w-full rounded bg-gray-100" />
        </div>
      </div>
    ))}
  </div>
);

const FeaturedHonoureeCard = ({ entry }) => {
  const batchAndDept = [formatBatchLabel(entry.graduationYear), entry.department]
    .filter(Boolean)
    .join(' · ');
  const positionText = entry.leadershipPosition
    ? `${entry.leadershipPosition}, Aarogya NITJ`
    : 'Aarogya NITJ';

  return (
    <article className="grid overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)] transition-all duration-200 hover:border-[#17399D]/45 hover:shadow-[0_6px_20px_rgba(64,110,213,0.09)] motion-reduce:transition-none sm:grid-cols-[220px_1fr] sm:gap-6">
      <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#EEF3FB]">
        <AlumniPortrait
          src={entry.profileImage}
          alt={entry.fullName}
          className="h-full w-full"
          textClassName="text-4xl"
        />
      </div>

      <div className="mt-4 flex flex-col justify-between px-1 sm:mt-0 sm:py-1">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[#E8F1FF] px-3 py-1 text-xs font-medium text-[#17399D]">
              {entry.category}
            </span>
            {entry.servicePeriod && (
              <span className="text-xs text-gray-500">Service: {entry.servicePeriod}</span>
            )}
          </div>

          <h3 className="mt-3 text-xl font-semibold text-gray-900 sm:text-2xl">
            {entry.fullName}
          </h3>
          {batchAndDept && <p className="mt-0.5 text-sm text-gray-500">{batchAndDept}</p>}

          <p className="mt-2 text-sm font-medium text-[#17399D]">{positionText}</p>

          {entry.achievementTitle && (
            <h4 className="mt-3 text-base font-semibold text-gray-900">
              {entry.achievementTitle}
            </h4>
          )}

          {entry.shortDescription && (
            <p className="mt-1.5 text-sm leading-6 text-gray-600">{entry.shortDescription}</p>
          )}
        </div>

        <div className="mt-5 flex justify-end">
          <Link
            to={`/hall-of-fame/${entry._id}`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gray-100 px-4 py-1.5 text-sm text-gray-700 transition hover:bg-[#17399D] hover:text-white"
          >
            <span>Read Story</span>
            <IconExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
};

const HallOfFameCard = ({ entry }) => {
  const batchAndDept = [formatBatchLabel(entry.graduationYear), entry.department]
    .filter(Boolean)
    .join(' · ');
  const positionText = entry.leadershipPosition
    ? `${entry.leadershipPosition}, Aarogya NITJ`
    : 'Aarogya NITJ';

  return (
    <article className="flex h-full flex-col rounded-2xl border border-gray-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.05)] transition-all duration-200 hover:border-[#17399D]/45 hover:shadow-[0_6px_20px_rgba(64,110,213,0.09)] motion-reduce:transition-none">
      <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#EEF3FB]">
        <AlumniPortrait
          src={entry.profileImage}
          alt={entry.fullName}
          className="h-full w-full"
          textClassName="text-4xl"
        />
      </div>

      <div className="mt-4 flex flex-1 flex-col px-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#E8F1FF] px-2.5 py-0.5 text-xs font-medium text-[#17399D]">
            {entry.category}
          </span>
          {entry.servicePeriod && (
            <span className="text-xs text-gray-500">{entry.servicePeriod}</span>
          )}
        </div>

        <h3 className="mt-3 text-lg font-semibold leading-snug text-gray-900">
          {entry.fullName}
        </h3>
        {batchAndDept && <p className="mt-0.5 text-sm text-gray-500">{batchAndDept}</p>}

        <p className="mt-2 text-sm text-[#17399D]">{positionText}</p>

        {entry.achievementTitle && (
          <h4 className="mt-2.5 text-sm font-semibold text-gray-900">
            {entry.achievementTitle}
          </h4>
        )}

        {entry.shortDescription && (
          <p className="mt-1 line-clamp-3 text-sm leading-6 text-gray-600">
            {entry.shortDescription}
          </p>
        )}

        <div className="mt-auto flex items-center justify-end pt-5">
          <Link
            to={`/hall-of-fame/${entry._id}`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gray-100 px-3.5 py-1.5 text-sm text-gray-700 transition hover:bg-[#17399D] hover:text-white"
          >
            <span>Read Story</span>
            <IconExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
};

const HallOfFame = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHallOfFame = useCallback(() => {
    setLoading(true);
    setError('');
    alumniApi
      .listHallOfFame()
      .then((res) => setItems(res.items || []))
      .catch((err) => setError(err.message || 'Unable to load Hall of Fame.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadHallOfFame();
  }, [loadHallOfFame]);

  const featuredItems = items.filter((item) => item.isFeatured);
  const remainingItems = items.filter((item) => !item.isFeatured);

  return (
    <main className="min-h-screen bg-[#F8FAFC] font-Registan text-gray-900">
      {/* Page Intro — Consistent with Alumni Network */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-5xl">
                The Hall of Fame
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
                Students who led campus blood donation drives, organised health checkup camps, and built ongoing student-health initiatives at NIT Jalandhar. Read what they worked on during their tenure and what they are doing now.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/alumni"
                  className="inline-flex min-h-[42px] items-center rounded-lg bg-[#17399D] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#17399D]"
                >
                  Explore Alumni
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-3 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
              <img
                src={heroPhoto}
                alt="Aarogya NITJ health checkup camp on campus"
                className="aspect-[16/10] w-full rounded-xl object-cover"
              />
              <p className="mt-2.5 px-1 text-xs text-gray-500">
                Campus health checkup camp organised by Aarogya NITJ volunteers
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        {loading && <HallOfFameSkeleton />}

        {!loading && error && (
          <div role="alert" className="py-8 text-center">
            <p className="text-base font-medium text-gray-900">
              Unable to load Hall of Fame entries.
            </p>
            <p className="mt-1 text-sm text-gray-600">{error}</p>
            <button
              type="button"
              onClick={loadHallOfFame}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#17399D] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#17399D]"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="mx-auto max-w-2xl border-l-4 border-[#17399D] bg-white px-6 py-7 shadow-[0_2px_12px_rgba(15,23,42,0.04)] sm:px-8">
            <h2 className="text-2xl font-semibold text-gray-900">
              No Hall of Fame profiles published yet.
            </h2>
            <p className="mt-2 text-base leading-7 text-gray-600">
              Club administrators can highlight former coordinators and notable contributors here from the Alumni Management dashboard. In the meantime, you can browse the Alumni Network.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/alumni"
                className="inline-flex min-h-[40px] items-center rounded-lg bg-[#17399D] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#17399D]"
              >
                Explore Alumni
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="space-y-12">
            {featuredItems.length > 0 && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold text-gray-900">Featured Contributors</h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Former club leaders and members highlighted for major campus initiatives.
                  </p>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  {featuredItems.map((entry) => (
                    <FeaturedHonoureeCard key={entry._id} entry={entry} />
                  ))}
                </div>
              </div>
            )}

            {remainingItems.length > 0 && (
              <div>
                {featuredItems.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-2xl font-semibold text-gray-900">Recognised Members</h2>
                    <p className="mt-1 text-sm text-gray-600">
                      Alumni recognised across leadership, outreach, and national achievements.
                    </p>
                  </div>
                )}
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {remainingItems.map((entry) => (
                    <HallOfFameCard key={entry._id} entry={entry} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
};

export default HallOfFame;
