// Route-level page component.
import { useEffect, useState } from 'react';
import {
  IconArrowLeft,
  IconArrowUpRight,
  IconBrandGoogleDrive,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTelegram,
  IconBrandYoutube,
  IconClipboardText,
  IconLink,
  IconWorld,
} from '@tabler/icons-react';
import logo from '../assets/aarogya.png';
import { alumniApi } from '../utils/alumniApi';

const ICONS = {
  drive: IconBrandGoogleDrive,
  linkedin: IconBrandLinkedin,
  website: IconWorld,
  form: IconClipboardText,
  instagram: IconBrandInstagram,
  youtube: IconBrandYoutube,
  telegram: IconBrandTelegram,
  link: IconLink,
};

const isExternalUrl = (url) => /^https?:\/\//i.test(url);

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#173B70]';

// The club's signature: a heartbeat line that separates identity from links
const PulseLine = () => (
  <svg
    viewBox="0 0 160 48"
    className="mx-auto h-8 w-28 text-[#E4573D]"
    aria-hidden="true"
  >
    <path
      d="M2 24h30l10-8 10 8h16l12-20 16 40 14-28 10 8h14q10-14 20 0h6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LinkPage = () => {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    alumniApi
      .getPublicLinks()
      .then((data) => {
        if (active) setLinks(Array.isArray(data.items) ? data.items : []);
      })
      .catch(() => {
        if (active) setLinks([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="link-page-shell relative min-h-screen overflow-hidden flex items-center justify-center px-4 py-6 font-Registan text-[#0C2A21]">
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <span className="link-page-orb link-page-orb-one" />
        <span className="link-page-orb link-page-orb-two" />
        <span className="link-page-orb link-page-orb-three" />
      </div>
      <div className="relative z-10 flex w-full max-w-[640px] flex-col rounded-3xl border border-[#0C2A21]/15 bg-[#F6FAF7]/85 px-5 py-6 text-center backdrop-blur-[3px] sm:px-10 sm:py-8">
        <nav className="flex justify-center">
          <a
            href="/"
            className={`inline-flex min-h-[44px] items-center gap-2 text-[14px] font-medium text-[#173B70] hover:underline hover:underline-offset-4 ${focusRing}`}
          >
            <IconArrowLeft className="h-4 w-4" aria-hidden="true" />
            Visit main website
          </a>
        </nav>

        <header className="pt-8">
          <img src={logo} alt="" className="mx-auto h-16 w-16 object-contain mix-blend-multiply" />
          <h1 className="mt-4 text-[28px] font-semibold leading-tight tracking-[-0.025em] sm:text-[32px]">
            Aarogya Club
          </h1>
          <p className="mt-1 text-[15px] text-[#52675F]">A step towards a healthier you</p>
        </header>

        <div className="py-4">
          <PulseLine />
        </div>

        <section aria-label="Aarogya Club links" className="w-full">
          {loading ? (
            <p className="py-6 text-[14px] text-[#52675F]">Loading links…</p>
          ) : links.length ? (
            <ul className="flex flex-wrap justify-center gap-x-8">
              {links.map((item) => {
                const Icon = ICONS[item.icon] || IconLink;
                const external = isExternalUrl(item.url);
                return (
                  <li key={item._id} className="w-full border-b border-[#0C2A21]/10 sm:w-[calc(50%-1rem)]">
                    <a
                      href={item.url}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      className={`group flex min-h-[60px] items-center justify-center gap-3 rounded-lg px-3 py-3 transition-colors duration-150 hover:bg-[#173B70] hover:text-white ${focusRing}`}
                    >
                      <Icon
                        className="h-5 w-5 shrink-0 text-[#173B70] group-hover:text-white"
                        stroke={1.6}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 break-words text-[16px] font-medium">
                        {item.title}
                      </span>
                      <IconArrowUpRight
                        className="h-4 w-4 shrink-0 text-[#E4573D] group-hover:text-white"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-6 text-[14px] text-[#52675F]">Links will appear here soon.</p>
          )}
        </section>

        <footer className="pt-8 text-[13px] text-[#52675F]">
          NIT Jalandhar
        </footer>
      </div>
    </main>
  );
};

export default LinkPage;
