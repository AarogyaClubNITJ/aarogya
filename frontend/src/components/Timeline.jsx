import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  IconCalendar,
  IconDroplet,
  IconHeartHandshake,
  IconLeaf,
  IconShoe,
  IconTrophy,
} from '@tabler/icons-react';

const events = [
  {
    id: 4,
    date: '9th September, 2026',
    title: 'Blood Donation Camp 2026',
    description:
      'Our biggest drive yet saw 250+ students and staff donate blood, strengthening the spirit of empathy and service at NIT Jalandhar.',
    icon: IconHeartHandshake,
    stat: '250+ Donors',
    nodeBg: 'bg-[#16A34A]',
    badgeBg: 'bg-[#DCFCE7] text-[#15803D]',
    leafStroke: '#22C55E',
    leafVein: '#15803D',
    leafStart: '#FFFFFF',
    leafMid: '#ECFDF5',
    leafEnd: '#DCFCE7',
    branchColor: '#16A34A',
    leafColor: '#15803D',
    range: [0.02, 0.28],
  },
  {
    id: 3,
    date: '15th February, 2026',
    title: 'Marathon 2.0',
    description:
      'Bigger and stronger, our second edition welcomed 500+ runners — turning morning miles into a celebration of energy and healthy living.',
    icon: IconTrophy,
    stat: '500+ Runners',
    nodeBg: 'bg-[#E5A538]',
    badgeBg: 'bg-[#FEF3C7] text-[#B45309]',
    leafStroke: '#E5A538',
    leafVein: '#B45309',
    leafStart: '#FFFFFF',
    leafMid: '#FFFBEB',
    leafEnd: '#FEF3C7',
    branchColor: '#E5A538',
    leafColor: '#16A34A',
    range: [0.22, 0.48],
  },
  {
    id: 2,
    date: '6th September, 2025',
    title: 'Blood Donation Camp 2025',
    description:
      'Guided by "Your Blood, Their Lifeline," 170+ voluntary donors stepped up on campus to support community healthcare and save lives.',
    icon: IconDroplet,
    stat: '170+ Donors',
    nodeBg: 'bg-[#E11D48]',
    badgeBg: 'bg-[#FFE4E6] text-[#BE123C]',
    leafStroke: '#F43F5E',
    leafVein: '#E11D48',
    leafStart: '#FFFFFF',
    leafMid: '#FFF1F2',
    leafEnd: '#FFE4E6',
    branchColor: '#E11D48',
    leafColor: '#15803D',
    range: [0.42, 0.68],
  },
  {
    id: 1,
    date: '23rd March, 2025',
    title: 'Marathon 1.0',
    description:
      'Our first NITJ Half Marathon united 400+ runners around "Pace for Positivity — Leave Stress Behind," promoting fitness and mental well-being.',
    icon: IconShoe,
    stat: '400+ Runners',
    nodeBg: 'bg-[#1D4ED8]',
    badgeBg: 'bg-[#DBEAFE] text-[#1D4ED8]',
    leafStroke: '#3B82F6',
    leafVein: '#1D4ED8',
    leafStart: '#FFFFFF',
    leafMid: '#EFF6FF',
    leafEnd: '#DBEAFE',
    branchColor: '#1D4ED8',
    leafColor: '#16A34A',
    range: [0.62, 0.88],
  },
];

const LEAF_PATH =
  'M 6,160 C 26,68 92,24 148,18 L 138,34 C 198,10 264,8 318,14 L 304,30 C 368,14 432,26 478,56 L 462,68 C 512,80 550,114 574,160 C 550,206 512,240 462,252 L 478,264 C 432,294 368,306 304,290 L 318,306 C 264,312 198,310 138,286 L 148,302 C 92,296 26,252 6,160 Z';

const LeafCardBackdrop = ({ event, flip = false, variant = 'd' }) => {
  const gradId = `leaf-fill-${event.id}-${variant}`;
  const filterId = `leaf-shadow-${event.id}-${variant}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 580 320"
      preserveAspectRatio="xMidYMid meet"
      className={`pointer-events-none select-none absolute inset-0 w-full h-full overflow-visible ${
        flip ? '-scale-x-100' : ''
      }`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={event.leafStart} />
          <stop offset="50%" stopColor={event.leafMid} />
          <stop offset="100%" stopColor={event.leafEnd} />
        </linearGradient>
        <filter id={filterId} x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#1E3A8A" floodOpacity="0.12" />
        </filter>
      </defs>
      <g filter={`url(#${filterId})`}>
        <path
          d={LEAF_PATH}
          fill={`url(#${gradId})`}
          stroke={event.leafStroke}
          strokeWidth="2.6"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      {/* Subtle botanical midrib & side veins behind the text */}
      <g fill="none" stroke={event.leafVein} strokeLinecap="round" opacity="0.11">
        <path d="M 6,160 C 160,152 340,158 560,160" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
        <path d="M 118,155 C 140,114 166,74 192,42" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <path d="M 228,154 C 254,110 282,66 312,34" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <path d="M 340,155 C 364,118 390,88 418,66" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
        <path d="M 442,157 C 462,134 482,116 504,104" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <path d="M 118,165 C 140,206 166,246 192,278" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <path d="M 228,166 C 254,210 282,254 312,286" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        <path d="M 340,165 C 364,202 390,232 418,254" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
        <path d="M 442,163 C 462,186 482,204 504,216" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
};

const TimelineBranchItem = ({ event, index, progress }) => {
  const Icon = event.icon;
  const isLeft = index % 2 === 0;
  const [start, end] = event.range;
  const mid = start + (end - start) * 0.45;
  const twigStart = start + (end - start) * 0.28;
  const twigEnd = start + (end - start) * 0.62;
  const leafMid = start + (end - start) * 0.64;

  // 1) Node blooms on the trunk
  const nodeScale = useTransform(progress, [start, start + 0.09], [0.45, 1]);
  const nodeOpacity = useTransform(progress, [start, start + 0.08], [0.25, 1]);

  // 2) Exponential curved branch draws smoothly outward from the trunk (and retracts on scroll up)
  const branchPathLength = useTransform(progress, [start + 0.03, mid], [0, 1]);
  const twigPathLength = useTransform(progress, [twigStart, twigEnd], [0, 1]);

  // 3) Leaves sprout along the curved branch and twig
  const leafScale = useTransform(progress, [mid - 0.04, leafMid + 0.04], [0, 1]);
  const leafTopRotate = useTransform(
    progress,
    [mid - 0.04, leafMid + 0.04],
    isLeft ? [35, -24] : [-35, 24]
  );
  const leafBottomRotate = useTransform(
    progress,
    [mid - 0.04, leafMid + 0.04],
    isLeft ? [-30, 18] : [30, -18]
  );

  // 4) Card unfolds out from the curved branch tip and droops gently downwards (folds back on scroll up)
  const cardOpacity = useTransform(progress, [start + 0.1, end], [0, 1]);
  const cardScale = useTransform(progress, [start + 0.1, end], [0.85, 1]);
  const cardX = useTransform(
    progress,
    [start + 0.1, end],
    isLeft ? [34, 0] : [-34, 0]
  );
  const cardRotate = useTransform(
    progress,
    [start + 0.1, end],
    isLeft ? [0, -5] : [0, 5]
  );
  const mobileCardX = useTransform(progress, [start + 0.1, end], [-20, 0]);
  const mobileCardRotate = useTransform(progress, [start + 0.1, end], [-1, 3.5]);

  // Curved exponential branch SVG paths — sweep gracefully from trunk node center right into each leaf stem
  const mainBranchPath = isLeft
    ? 'M 96,32 C 62,36 32,20 -10,32'
    : 'M 0,32 C 34,36 64,20 106,32';
  const secondaryTwigPath = isLeft
    ? 'M 64,32 C 48,36 36,42 24,50'
    : 'M 32,32 C 48,36 60,42 72,50';

  return (
    <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      {/* Trunk node — static wrapper keeps circle dead-center on trunk while inner node scales */}
      <div className="absolute left-5 md:left-1/2 top-8 md:top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
        <motion.div
          style={{ scale: nodeScale, opacity: nodeOpacity }}
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full ${event.nodeBg} text-white border-4 border-[#EFF6FF] shadow-md flex items-center justify-center`}
        >
          <Icon size={17} />
        </motion.div>
      </div>

      {/* Desktop exponential curved branch + secondary twig + sprouting leaves */}
      <div
        aria-hidden="true"
        className={`hidden md:block pointer-events-none absolute top-1/2 -translate-y-1/2 w-[72px] h-[64px] z-10 ${
          isLeft ? 'right-1/2' : 'left-1/2'
        }`}
      >
        <svg
          viewBox="0 0 96 64"
          className="w-full h-full overflow-visible"
          fill="none"
        >
          {/* Main sweeping exponential curved branch */}
          <motion.path
            d={mainBranchPath}
            stroke={event.branchColor}
            strokeWidth="3.2"
            strokeLinecap="round"
            style={{ pathLength: branchPathLength }}
            opacity={0.85}
          />
          {/* Graceful secondary curving twig splitting off lower underside */}
          <motion.path
            d={secondaryTwigPath}
            stroke={event.branchColor}
            strokeWidth="2.0"
            strokeLinecap="round"
            style={{ pathLength: twigPathLength }}
            opacity={0.65}
          />
        </svg>

        {/* Top leaf sprout along main curve */}
        <motion.span
          style={{
            scale: leafScale,
            rotate: leafTopRotate,
            color: event.leafColor,
          }}
          className={`absolute top-1 ${isLeft ? 'left-6' : 'right-6'}`}
        >
          <IconLeaf size={16} fill="currentColor" fillOpacity={0.3} />
        </motion.span>

        {/* Lower leaf sprout on the secondary twig */}
        <motion.span
          style={{
            scale: leafScale,
            rotate: leafBottomRotate,
            color: event.leafColor,
          }}
          className={`absolute bottom-0.5 ${isLeft ? 'left-2' : 'right-2'}`}
        >
          <IconLeaf size={14} fill="currentColor" fillOpacity={0.24} />
        </motion.span>
      </div>

      {/* Mobile curved branch + sprouting leaf */}
      <div
        aria-hidden="true"
        className="md:hidden pointer-events-none absolute left-5 top-8 -translate-y-1/2 w-10 h-10 z-10"
      >
        <svg
          viewBox="0 0 48 40"
          className="w-full h-full overflow-visible"
          fill="none"
        >
          <motion.path
            d="M 0,20 C 18,20 30,13 48,5"
            stroke={event.branchColor}
            strokeWidth="2.8"
            strokeLinecap="round"
            style={{ pathLength: branchPathLength }}
            opacity={0.85}
          />
        </svg>
        <motion.span
          style={{
            scale: leafScale,
            rotate: leafTopRotate,
            color: event.leafColor,
          }}
          className="absolute -top-0.5 right-2"
        >
          <IconLeaf size={13} fill="currentColor" fillOpacity={0.28} />
        </motion.span>
      </div>

      {/* Event Card */}
      <div
        className={`pl-14 md:pl-0 ${
          isLeft ? 'md:pr-[72px] md:col-start-1' : 'md:pl-[72px] md:col-start-2'
        }`}
      >
        {/* Desktop animated serrated botanical leaf card */}
        <motion.div
          style={{
            opacity: cardOpacity,
            scale: cardScale,
            x: cardX,
            rotate: cardRotate,
            transformOrigin: isLeft ? 'right center' : 'left center',
          }}
          className={`hidden md:flex items-center relative z-20 w-full aspect-[580/320] ${
            isLeft ? 'pl-[21%] pr-[16%]' : 'pl-[16%] pr-[21%]'
          }`}
        >
          <LeafCardBackdrop event={event} flip={isLeft} variant="d" />

          <div className="relative z-10 w-full">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-1.5 lg:mb-2">
              <span className="inline-flex items-center gap-1 text-[10.5px] lg:text-xs font-medium text-slate-600 whitespace-nowrap">
                <IconCalendar size={12} className="text-[#1D4ED8] shrink-0" />
                {event.date}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10.5px] lg:text-xs font-semibold whitespace-nowrap ${event.badgeBg}`}>
                {event.stat}
              </span>
            </div>

            <h3 className="font-display text-base lg:text-lg xl:text-xl font-bold text-slate-900 leading-tight">
              {event.title}
            </h3>

            <p className="mt-1.5 text-[11px] lg:text-[12.5px] xl:text-[13px] text-slate-600 leading-snug xl:leading-relaxed">
              {event.description}
            </p>
          </div>
        </motion.div>

        {/* Mobile animated serrated botanical leaf card */}
        <motion.div
          style={{
            opacity: cardOpacity,
            scale: cardScale,
            x: mobileCardX,
            rotate: mobileCardRotate,
            transformOrigin: 'left center',
          }}
          className="md:hidden flex items-center relative z-20 w-full aspect-[580/340] pl-[16%] pr-[21%]"
        >
          <LeafCardBackdrop event={event} flip={false} variant="m" />

          <div className="relative z-10 w-full">
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
              <span className="inline-flex items-center gap-1 text-[9.5px] font-medium text-slate-600 whitespace-nowrap">
                <IconCalendar size={10} className="text-[#1D4ED8] shrink-0" />
                {event.date}
              </span>
              <span className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-semibold whitespace-nowrap ${event.badgeBg}`}>
                {event.stat}
              </span>
            </div>

            <h3 className="font-display text-sm font-bold text-slate-900 leading-tight">
              {event.title}
            </h3>

            <p className="mt-1 text-[10px] text-slate-600 leading-snug">
              {event.description}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const Timeline = () => {
  const containerRef = useRef(null);

  // Reversible scroll progress: grows down as you scroll down, folds back up when you scroll up
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 80%', 'end 60%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    restDelta: 0.001,
  });

  const trunkScaleY = useTransform(smoothProgress, [0, 0.92], [0, 1]);
  const sproutScale = useTransform(smoothProgress, [0, 0.1], [0.2, 1]);
  const sproutOpacity = useTransform(smoothProgress, [0, 0.08], [0, 1]);

  return (
    <section id="events" className="w-full bg-[#EFF6FF] py-16 sm:py-24 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-blue-200 text-[#1D4ED8] text-xs font-bold">
            Our Events
          </span>
          <h2 className="mt-3.5 font-display text-3xl sm:text-4xl font-extrabold text-[#1E3A8A]">
            Recent highlights &amp; milestones
          </h2>
          <p className="mt-2.5 text-slate-600 text-sm sm:text-base">
            Scroll down to watch our journey grow — scroll up to fold it back.
          </p>
        </div>

        <div ref={containerRef} className="relative mt-14 pt-6 pb-4">
          {/* Tiny crown sprout at top of trunk */}
          <div
            aria-hidden="true"
            className="hidden md:flex absolute left-1/2 -top-2 -translate-x-1/2 z-20"
          >
            <motion.div
              style={{ scale: sproutScale, opacity: sproutOpacity }}
              className="flex items-center gap-0.5 text-[#16A34A]"
            >
              <IconLeaf size={18} fill="currentColor" fillOpacity={0.3} className="-rotate-45" />
              <IconLeaf size={18} fill="currentColor" fillOpacity={0.3} className="rotate-45 scale-x-[-1]" />
            </motion.div>
          </div>

          {/* Background faint guide trunk */}
          <div
            className="hidden md:block absolute left-1/2 top-2 bottom-0 w-1 -translate-x-1/2 rounded-full bg-blue-200/60"
            aria-hidden="true"
          />
          <div
            className="md:hidden absolute left-5 top-2 bottom-0 w-1 -translate-x-1/2 rounded-full bg-blue-200/60"
            aria-hidden="true"
          />

          {/* Living growing tree trunk — static wrapper keeps -translate-x-1/2 intact */}
          <div
            className="hidden md:block absolute left-1/2 top-2 bottom-0 w-1 -translate-x-1/2 z-10"
            aria-hidden="true"
          >
            <motion.div
              style={{ scaleY: trunkScaleY, transformOrigin: 'top center' }}
              className="w-full h-full rounded-full bg-gradient-to-b from-[#16A34A] via-[#0D9488] to-[#1D4ED8]"
            />
          </div>
          <div
            className="md:hidden absolute left-5 top-2 bottom-0 w-1 -translate-x-1/2 z-10"
            aria-hidden="true"
          >
            <motion.div
              style={{ scaleY: trunkScaleY, transformOrigin: 'top center' }}
              className="w-full h-full rounded-full bg-gradient-to-b from-[#16A34A] via-[#0D9488] to-[#1D4ED8]"
            />
          </div>

          <div className="space-y-12 md:space-y-16">
            {events.map((event, index) => (
              <TimelineBranchItem
                key={event.id}
                event={event}
                index={index}
                progress={smoothProgress}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Timeline;
