// Route-level page component.
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  IconActivity,
  IconArrowLeft,
  IconArrowUpRight,
  IconBike,
  IconBrandGoogleDrive,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTelegram,
  IconBrandYoutube,
  IconCalendarEvent,
  IconClipboardText,
  IconDeviceLaptop,
  IconDroplet,
  IconFirstAidKit,
  IconHeart,
  IconHeartbeat,
  IconLeaf,
  IconLink,
  IconPill,
  IconRun,
  IconShieldPlus,
  IconStethoscope,
  IconWorld,
} from '@tabler/icons-react';
import logo from '../assets/aarogya.webp';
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

// Unevenly scattered low-opacity background motifs so the main link container stays the focal point
const BG_ICONS = [
  { Icon: IconHeartbeat, className: 'top-[6%] left-[5%] -rotate-12 text-[#17399D] opacity-[0.11]', size: 42 },
  { Icon: IconDroplet, className: 'top-[13%] left-[21%] rotate-12 text-[#E11D48] opacity-[0.09]', size: 28 },
  { Icon: IconRun, className: 'top-[8%] right-[19%] -rotate-6 text-[#159957] opacity-[0.11]', size: 46 },
  { Icon: IconDeviceLaptop, className: 'top-[16%] right-[6%] rotate-12 text-[#19378C] opacity-[0.10]', size: 38 },
  { Icon: IconActivity, className: 'top-[32%] left-[8%] rotate-6 text-[#159957] opacity-[0.10]', size: 44 },
  { Icon: IconHeart, className: 'top-[42%] left-[2%] -rotate-12 text-[#E11D48] opacity-[0.08]', size: 30 },
  { Icon: IconStethoscope, className: 'top-[36%] right-[9%] rotate-12 text-[#19378C] opacity-[0.10]', size: 40 },
  { Icon: IconShieldPlus, className: 'top-[54%] left-[12%] rotate-12 text-[#17399D] opacity-[0.09]', size: 34 },
  { Icon: IconLeaf, className: 'top-[60%] right-[4%] -rotate-12 text-[#159957] opacity-[0.10]', size: 36 },
  { Icon: IconCalendarEvent, className: 'bottom-[24%] left-[4%] -rotate-6 text-[#19378C] opacity-[0.09]', size: 36 },
  { Icon: IconFirstAidKit, className: 'bottom-[18%] right-[15%] rotate-6 text-[#E11D48] opacity-[0.08]', size: 32 },
  { Icon: IconBike, className: 'bottom-[7%] left-[18%] rotate-6 text-[#159957] opacity-[0.09]', size: 42 },
  { Icon: IconPill, className: 'bottom-[9%] right-[7%] -rotate-12 text-[#17399D] opacity-[0.10]', size: 30 },
  { Icon: IconHeartbeat, className: 'bottom-[4%] left-[46%] rotate-3 text-[#19378C] opacity-[0.08]', size: 40 },
  { Icon: IconDeviceLaptop, className: 'top-[5%] left-[43%] -rotate-6 text-[#17399D] opacity-[0.07]', size: 32 },
  { Icon: IconDroplet, className: 'top-[52%] right-[20%] rotate-12 text-[#E11D48] opacity-[0.07] hidden lg:block', size: 26 },
  { Icon: IconRun, className: 'bottom-[28%] left-[24%] rotate-12 text-[#17399D] opacity-[0.07] hidden lg:block', size: 34 },
];

// Limited subtle motifs tucked near the corners of the link container itself
const CARD_ICONS = [
  { Icon: IconHeartbeat, className: 'top-3 left-3 -rotate-12 text-[#17399D] opacity-[0.07]', size: 28 },
  { Icon: IconRun, className: 'top-4 right-4 rotate-12 text-[#159957] opacity-[0.07]', size: 28 },
  { Icon: IconDroplet, className: 'bottom-3 left-4 -rotate-6 text-[#E11D48] opacity-[0.06]', size: 24 },
  { Icon: IconDeviceLaptop, className: 'bottom-3 right-4 rotate-6 text-[#19378C] opacity-[0.06]', size: 26 },
  { Icon: IconHeart, className: 'top-[46%] left-2 -rotate-12 text-[#19378C] opacity-[0.05]', size: 20 },
];

const isExternalUrl = (url) => /^https?:\/\//i.test(url);

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#17399D]';

// The club's signature: a heartbeat line that separates identity from links
const PulseLine = () => (
  <svg
    viewBox="0 0 160 48"
    className="mx-auto h-7 w-24 text-[#E4573D]"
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
      <div className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <span className="link-page-orb link-page-orb-one" />
        <span className="link-page-orb link-page-orb-two" />
        <span className="link-page-orb link-page-orb-three" />

        {BG_ICONS.map(({ Icon, className, size }, idx) => {
          const driftY = idx % 2 === 0 ? [-8, 8, -8] : [8, -8, 8];
          const driftX = idx % 3 === 0 ? [-5, 5, -5] : idx % 3 === 1 ? [4, -4, 4] : [0, 0, 0];
          const duration = 5.5 + (idx % 5) * 1.1;
          const delay = (idx % 4) * 0.45;
          return (
            <motion.span
              key={idx}
              animate={{
                y: driftY,
                x: driftX,
                rotate: idx % 2 === 0 ? [-4, 4, -4] : [4, -4, 4],
              }}
              transition={{
                duration,
                delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className={`absolute will-change-transform ${className}`}
            >
              <Icon size={size} stroke={1.4} />
            </motion.span>
          );
        })}
      </div>

      <div className="relative z-10 flex w-full max-w-[500px] flex-col overflow-hidden rounded-3xl border border-[#0C2A21]/15 bg-[#F6FAF7]/90 px-4 py-4 text-center shadow-[0_22px_54px_-22px_rgba(25,55,140,0.28),0_6px_18px_-8px_rgba(23,57,157,0.12)] backdrop-blur-[4px] sm:px-8 sm:py-5">
        <div className="pointer-events-none select-none absolute inset-0 z-0" aria-hidden="true">
          {CARD_ICONS.map(({ Icon, className, size }, idx) => (
            <motion.span
              key={idx}
              animate={{
                y: idx % 2 === 0 ? [-3, 3, -3] : [3, -3, 3],
                rotate: idx % 2 === 0 ? [-3, 3, -3] : [3, -3, 3],
              }}
              transition={{
                duration: 6 + idx * 0.9,
                delay: idx * 0.3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className={`absolute will-change-transform ${className}`}
            >
              <Icon size={size} stroke={1.4} />
            </motion.span>
          ))}
        </div>

        <nav className="relative z-10 flex justify-center">
          <a
            href="/"
            className={`inline-flex min-h-[36px] items-center gap-1.5 text-[14px] font-medium text-[#17399D] hover:underline hover:underline-offset-4 ${focusRing}`}
          >
            <IconArrowLeft className="h-4 w-4" aria-hidden="true" />
            Visit main website
          </a>
        </nav>

        <header className="relative z-10 pt-3">
          <img src={logo} alt="" className="mx-auto h-14 w-14 object-contain mix-blend-multiply" />
          <h1 className="mt-2.5 text-[26px] font-semibold leading-tight tracking-[-0.025em] sm:text-[30px]">
            Aarogya Club
          </h1>
          <p className="mt-0.5 text-[14px] text-[#52675F]">A step towards a healthier you</p>
        </header>

        <div className="relative z-10 py-2">
          <PulseLine />
        </div>

        <section aria-label="Aarogya Club links" className="relative z-10 w-full">
          {loading ? (
            <p className="py-4 text-[14px] text-[#52675F]">Loading links…</p>
          ) : links.length ? (
            <ul className="flex flex-wrap justify-center gap-x-4">
              {links.map((item) => {
                const Icon = ICONS[item.icon] || IconLink;
                const external = isExternalUrl(item.url);
                return (
                  <li key={item._id} className="w-full border-b border-[#0C2A21]/10 sm:w-[calc(50%-0.5rem)]">
                    <a
                      href={item.url}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      className={`group flex min-h-[50px] items-center justify-center gap-2.5 rounded-2xl px-3 py-2 transition-colors duration-150 hover:bg-[#17399D] hover:text-white ${focusRing}`}
                    >
                      <Icon
                        className="h-5 w-5 shrink-0 text-[#19378C] group-hover:text-white"
                        stroke={1.6}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 break-words text-[15px] font-medium">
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
            <p className="py-4 text-[14px] text-[#52675F]">Links will appear here soon.</p>
          )}
        </section>

        <footer className="relative z-10 pt-4 text-[12px] text-[#52675F]">
          NIT Jalandhar
        </footer>
      </div>
    </main>
  );
};

export default LinkPage;
