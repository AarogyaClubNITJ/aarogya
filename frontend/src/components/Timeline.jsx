import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  IconCalendar,
  IconDroplet,
  IconHeartHandshake,
  IconShoe,
  IconTrophy,
  IconRun,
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
    icon: IconRun,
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
    icon: IconRun,
    stat: '400+ Runners',
    nodeBg: 'bg-[#17399D]',
    badgeBg: 'bg-[#17399D]/10 text-[#17399D]',
    leafStroke: '#17399D',
    leafVein: '#19378C',
    leafStart: '#FFFFFF',
    leafMid: '#F2F5FF',
    leafEnd: '#E2E9FF',
    branchColor: '#17399D',
    leafColor: '#16A34A',
    range: [0.62, 0.88],
  },
];

// Stem meets the exact vertical center (y = 160 in viewBox height 320, left edge x = 6)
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
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#19378C" floodOpacity="0.12" />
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

// Small botanical leaf anchored strictly at its stem origin (0,0) so it never floats off a branch
const BranchLeaf = ({ x, y, scale, rotate, flipX = false, color, size = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${flipX ? -size : size}, ${size})`}>
    <motion.g
      style={{
        scale,
        rotate,
        transformOrigin: '0px 0px',
      }}
    >
      <path
        d="M 0,0 C -1.2,-6.5 4.2,-13.5 12,-15.5 C 12.8,-7.2 7.5,-0.8 0,0 Z"
        fill={color}
        fillOpacity={0.28}
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M 0,0 C 3.4,-4.8 7,-9.5 10.5,-13.8"
        fill="none"
        stroke={color}
        strokeWidth="1.1"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </motion.g>
  </g>
);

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

  // 2) Curved branch draws smoothly outward from trunk node center right into the leaf stem
  const branchPathLength = useTransform(progress, [start + 0.03, mid], [0, 1]);
  const twigPathLength = useTransform(progress, [twigStart, twigEnd], [0, 1]);

  // 3) Small leaves sprout directly from exact branch/twig coordinates (stem at 0,0)
  const leafScale = useTransform(progress, [mid - 0.04, leafMid + 0.04], [0, 1]);
  const leafTopRotate = useTransform(
    progress,
    [mid - 0.04, leafMid + 0.04],
    [-28, -4]
  );
  const leafBottomRotate = useTransform(
    progress,
    [mid - 0.04, leafMid + 0.04],
    [135, 112]
  );
  const mobileLeafTopRotate = useTransform(progress, [mid - 0.04, leafMid + 0.04], [-28, -8]);
  const mobileLeafBottomRotate = useTransform(progress, [mid - 0.04, leafMid + 0.04], [132, 110]);

  // 4) Leaf card unfolds anchored at its stem so it stays welded to the branch tip at every scroll position
  const cardOpacity = useTransform(progress, [start + 0.1, end], [0, 1]);
  const cardScale = useTransform(progress, [start + 0.1, end], [0.88, 1]);
  const cardRotate = useTransform(
    progress,
    [start + 0.1, end],
    isLeft ? [0, -2] : [0, 2]
  );
  const mobileCardRotate = useTransform(progress, [start + 0.1, end], [0, 1.2]);

  // Desktop branch extends past edge (x=-14 / x=110) to overlap solidly into leaf stem at y=32
  // Exact cubic Bézier anchors: t=0.5 on main branch = (51.25, 29.75) right / (44.75, 29.75) left
  // Twig starts on main branch at t=0.3 = (30.4, 31.9) right / (65.6, 31.9) left, ends at (72, 50) / (24, 50)
  const mainBranchPath = isLeft
    ? 'M 96,32 C 62,36 30,22 -14,32'
    : 'M 0,32 C 34,36 66,22 110,32';
  const secondaryTwigPath = isLeft
    ? 'M 65.6,31.9 C 48,36 36,42 24,50'
    : 'M 30.4,31.9 C 48,36 60,42 72,50';

  return (
    <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      {/* Trunk node — ALWAYS dead-center vertically (top-1/2) to match the leaf stem axis (y = 50%) on ALL devices */}
      <div className="absolute left-5 md:left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
        <motion.div
          style={{ scale: nodeScale, opacity: nodeOpacity }}
          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full ${event.nodeBg} text-white border-4 border-[#F2F6FF] shadow-md flex items-center justify-center`}
        >
          <Icon size={20} />
        </motion.div>
      </div>

      {/* Desktop curved branch + secondary twig + exact stem-anchored leaves */}
      <div
        aria-hidden="true"
        className={`hidden md:block pointer-events-none absolute top-1/2 -translate-y-1/2 w-[72px] h-[64px] z-10 ${
          isLeft ? 'right-1/2' : 'left-1/2'
        }`}
      >
        <svg viewBox="0 0 96 64" className="w-full h-full overflow-visible" fill="none">
          <motion.path
            d={mainBranchPath}
            stroke={event.branchColor}
            strokeWidth="3.4"
            strokeLinecap="round"
            style={{ pathLength: branchPathLength }}
            opacity={0.9}
          />
          <motion.path
            d={secondaryTwigPath}
            stroke={event.branchColor}
            strokeWidth="2.1"
            strokeLinecap="round"
            style={{ pathLength: twigPathLength }}
            opacity={0.7}
          />
          <BranchLeaf
            x={isLeft ? 44.75 : 51.25}
            y={29.75}
            scale={leafScale}
            rotate={leafTopRotate}
            flipX={isLeft}
            color={event.leafColor}
            size={1.08}
          />
          <BranchLeaf
            x={isLeft ? 24 : 72}
            y={50}
            scale={leafScale}
            rotate={leafBottomRotate}
            flipX={isLeft}
            color={event.leafColor}
            size={0.92}
          />
        </svg>
      </div>

      {/* Mobile curved branch — starts at trunk node center (left-5 = 20px, top-1/2) and runs 48px right (into leaf stem at 56px+) */}
      <div
        aria-hidden="true"
        className="md:hidden pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 w-12 h-16 z-10"
      >
        <svg viewBox="0 0 48 64" className="w-full h-full overflow-visible" fill="none">
          {/* Continuous curved stem straight from trunk center (0,32) well into the leaf base (50,32) */}
          <motion.path
            d="M 0,32 C 16,36 32,26 50,32"
            stroke={event.branchColor}
            strokeWidth="3.2"
            strokeLinecap="round"
            style={{ pathLength: branchPathLength }}
            opacity={0.92}
          />
          {/* Small lower twig starting exactly on main branch at t=0.35 -> (16.9, 32.3) */}
          <motion.path
            d="M 16.9,32.3 C 22,38 26,42 31,46"
            stroke={event.branchColor}
            strokeWidth="2.0"
            strokeLinecap="round"
            style={{ pathLength: twigPathLength }}
            opacity={0.68}
          />
          <BranchLeaf
            x={24.25}
            y={31.25}
            scale={leafScale}
            rotate={mobileLeafTopRotate}
            color={event.leafColor}
            size={0.9}
          />
          <BranchLeaf
            x={31}
            y={46}
            scale={leafScale}
            rotate={mobileLeafBottomRotate}
            color={event.leafColor}
            size={0.78}
          />
        </svg>
      </div>

      {/* Event Card */}
      <div
        className={`pl-14 md:pl-0 flex justify-start md:block ${
          isLeft ? 'md:pr-[72px] md:col-start-1' : 'md:pl-[72px] md:col-start-2'
        }`}
      >
        {/* Desktop animated serrated botanical leaf card */}
        <motion.div
          style={{
            opacity: cardOpacity,
            scale: cardScale,
            rotate: cardRotate,
            transformOrigin: isLeft ? 'right center' : 'left center',
          }}
          className={`hidden md:flex items-center relative z-20 w-full aspect-[580/320] ${
            isLeft ? 'pl-[21%] pr-[16%]' : 'pl-[16%] pr-[21%]'
          }`}
        >
          <LeafCardBackdrop event={event} flip={isLeft} variant="d" />

          {/* Stem connector cap right over the desktop leaf entry notch */}
          <span
            aria-hidden="true"
            className={`absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full z-20 ${
              isLeft ? 'right-0' : 'left-0'
            }`}
            style={{ backgroundColor: event.branchColor }}
          />

          <div className="relative z-10 w-full">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-1.5 lg:mb-2">
              <span className="inline-flex items-center gap-1 text-[10.5px] lg:text-xs font-medium text-slate-600 whitespace-nowrap">
                <IconCalendar size={12} className="text-[#17399D] shrink-0" />
                {event.date}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] lg:text-xs font-semibold whitespace-nowrap ${event.badgeBg}`}
              >
                {event.stat}
              </span>
            </div>

            <h3 className="font-display text-base lg:text-lg xl:text-xl font-bold text-[#19378C] leading-tight">
              {event.title}
            </h3>

            <p className="mt-1.5 text-[11px] lg:text-[12.5px] xl:text-[13px] text-slate-600 leading-snug xl:leading-relaxed">
              {event.description}
            </p>
          </div>
        </motion.div>

        {/* Mobile animated serrated botanical leaf card — pinned directly to branch tip at left center */}
        <motion.div
          style={{
            opacity: cardOpacity,
            scale: cardScale,
            rotate: mobileCardRotate,
            transformOrigin: 'left center',
          }}
          className="md:hidden flex items-center relative z-20 w-full max-w-[420px] aspect-[580/355] pl-[14%] pr-[13%] py-3"
        >
          <LeafCardBackdrop event={event} flip={false} variant="m" />

          {/* Tiny stem connector cap right over the leaf entry notch */}
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full z-20"
            style={{ backgroundColor: event.branchColor }}
          />

          <div className="relative z-10 w-full text-center">
            <div className="flex flex-wrap items-center justify-center gap-1.5 mb-1">
              <span className="inline-flex items-center gap-1 text-[9.5px] sm:text-[11px] font-medium text-slate-600 whitespace-nowrap">
                <IconCalendar size={10} className="text-[#17399D] shrink-0" />
                {event.date}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[9.5px] sm:text-[11px] font-semibold whitespace-nowrap ${event.badgeBg}`}
              >
                {event.stat}
              </span>
            </div>

            <h3 className="font-display text-[13px] sm:text-base font-bold text-[#19378C] leading-tight">
              {event.title}
            </h3>

            <p className="mt-1 text-[10px] sm:text-xs text-slate-600 leading-snug line-clamp-3">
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
    <section id="events" className="scroll-mt-20 w-full bg-[#F2F6FF] py-16 sm:py-24 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white border border-[#17399D]/20 text-[#17399D] text-xs font-bold shadow-sm">
            Our Events
          </span>
          <h2 className="mt-3.5 font-display text-3xl sm:text-4xl font-extrabold text-[#19378C]">
            Recent highlights &amp; milestones
          </h2>
          <p className="mt-2.5 text-slate-600 text-sm sm:text-base">
            Scroll down to watch our journey grow — scroll up to fold it back.
          </p>
        </div>

        <div ref={containerRef} className="relative mt-14 pt-6 pb-4">
          {/* Crown sprout at top of trunk — both stems meet strictly at the top of the trunk line */}
          <div
            aria-hidden="true"
            className="flex absolute left-5 md:left-1/2 top-0.5 -translate-x-1/2 -translate-y-full z-20"
          >
            <motion.svg
              width="32"
              height="20"
              viewBox="0 0 32 20"
              className="overflow-visible"
              style={{ scale: sproutScale, opacity: sproutOpacity, transformOrigin: '16px 20px' }}
            >
              <path
                d="M 16,20 C 14.5,12 9,6 2,4 C 2.5,12 8,18.5 16,20 Z"
                fill="#16A34A"
                fillOpacity="0.3"
                stroke="#16A34A"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M 16,20 C 17.5,12 23,6 30,4 C 29.5,12 24,18.5 16,20 Z"
                fill="#16A34A"
                fillOpacity="0.3"
                stroke="#16A34A"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M 16,20 C 12,13 7,8 3.5,5.5" fill="none" stroke="#16A34A" strokeWidth="1" strokeLinecap="round" />
              <path d="M 16,20 C 20,13 25,8 28.5,5.5" fill="none" stroke="#16A34A" strokeWidth="1" strokeLinecap="round" />
            </motion.svg>
          </div>

          {/* Background faint guide trunk */}
          <div
            className="hidden md:block absolute left-1/2 top-2 bottom-0 w-1 -translate-x-1/2 rounded-full bg-[#17399D]/15"
            aria-hidden="true"
          />
          <div
            className="md:hidden absolute left-5 top-2 bottom-0 w-1 -translate-x-1/2 rounded-full bg-[#17399D]/15"
            aria-hidden="true"
          />

          {/* Living growing tree trunk */}
          <div
            className="hidden md:block absolute left-1/2 top-2 bottom-0 w-1 -translate-x-1/2 z-10"
            aria-hidden="true"
          >
            <motion.div
              style={{ scaleY: trunkScaleY, transformOrigin: 'top center' }}
              className="w-full h-full rounded-full bg-gradient-to-b from-[#16A34A] via-[#17399D] to-[#19378C]"
            />
          </div>
          <div
            className="md:hidden absolute left-5 top-2 bottom-0 w-1 -translate-x-1/2 z-10"
            aria-hidden="true"
          >
            <motion.div
              style={{ scaleY: trunkScaleY, transformOrigin: 'top center' }}
              className="w-full h-full rounded-full bg-gradient-to-b from-[#16A34A] via-[#17399D] to-[#19378C]"
            />
          </div>

          <div className="space-y-10 md:space-y-16">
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
