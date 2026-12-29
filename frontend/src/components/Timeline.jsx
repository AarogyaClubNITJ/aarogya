import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { Calendar, Eye, Droplets, Trophy, Leaf } from 'lucide-react';

const events = [
  {
    id: 1,
    date: '21st August, 2024',
    title: 'Free Eye Checkup Camp',
    description:
      'Aarogya Club organised a free eye checkup camp where 200+ students, professors & institute workers received essential eye care.',
    icon: Eye,
    stat: '200+ Screened',
    nodeBg: 'bg-[#1D4ED8]',
    badgeBg: 'bg-[#EFF6FF] text-[#1D4ED8]',
    border: 'border-t-[#1D4ED8]',
    branchColor: '#1D4ED8',
    leafColor: '#16A34A',
    range: [0.02, 0.34],
  },
  {
    id: 2,
    date: '06th September, 2024',
    title: 'Biggest Blood Donation Camp of NITJ',
    description:
      'The Aarogya Club and NSS organized a successful Blood Donation Camp on September 6, 2024, under the theme "YOUR BLOOD, THEIR LIFELINE: BE A SAVIOR." In collaboration with the medical team from PIMS Hospital, the camp attracted over 160+ donors — the highest participation recorded in recent years.',
    icon: Droplets,
    stat: '160+ Donors',
    nodeBg: 'bg-[#E11D48]',
    badgeBg: 'bg-[#FFF1F2] text-[#E11D48]',
    border: 'border-t-[#E11D48]',
    branchColor: '#E11D48',
    leafColor: '#15803D',
    range: [0.28, 0.60],
  },
  {
    id: 3,
    date: '15th February, 2025',
    title: 'NITJ Half Marathon 2025',
    description:
      'Aarogya Club successfully organized the first edition of the NITJ Half Marathon, with 400+ participants. Centered around the theme "PACE FOR POSITIVITY - LEAVE STRESS BEHIND," the event promoted physical fitness and mental well-being, encouraging a stress-free lifestyle among students and faculty.',
    icon: Trophy,
    stat: '400+ Runners',
    nodeBg: 'bg-[#E5A538]',
    badgeBg: 'bg-[#FFFBEB] text-[#B45309]',
    border: 'border-t-[#E5A538]',
    branchColor: '#E5A538',
    leafColor: '#16A34A',
    range: [0.54, 0.86],
  },
];

const TimelineBranchItem = ({ event, index, progress }) => {
  const Icon = event.icon;
  const isLeft = index % 2 === 0;
  const [start, end] = event.range;
  const mid = start + (end - start) * 0.42;
  const leafMid = start + (end - start) * 0.62;

  // 1) Node blooms on the trunk
  const nodeScale = useTransform(progress, [start, start + 0.09], [0.45, 1]);
  const nodeOpacity = useTransform(progress, [start, start + 0.08], [0.25, 1]);

  // 2) Branch extends outward from trunk
  const branchScaleX = useTransform(progress, [start + 0.04, mid], [0, 1]);

  // 3) Leaves sprout along the branch
  const leafScale = useTransform(progress, [mid - 0.04, leafMid + 0.04], [0, 1]);
  const leafTopRotate = useTransform(
    progress,
    [mid - 0.04, leafMid + 0.04],
    isLeft ? [35, -18] : [-35, 18]
  );
  const leafBottomRotate = useTransform(
    progress,
    [mid - 0.04, leafMid + 0.04],
    isLeft ? [-35, 22] : [35, -22]
  );

  // 4) Card unfolds out from the branch end (and folds back on scroll up)
  const cardOpacity = useTransform(progress, [start + 0.1, end], [0, 1]);
  const cardScale = useTransform(progress, [start + 0.1, end], [0.84, 1]);
  const cardX = useTransform(
    progress,
    [start + 0.1, end],
    isLeft ? [36, 0] : [-36, 0]
  );
  const mobileCardX = useTransform(progress, [start + 0.1, end], [-22, 0]);

  return (
    <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
      {/* Trunk node */}
      <motion.div
        style={{ scale: nodeScale, opacity: nodeOpacity }}
        className={`absolute left-5 md:left-1/2 top-8 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full ${event.nodeBg} text-white border-4 border-[#EFF6FF] shadow-md flex items-center justify-center z-20`}
      >
        <Icon size={17} />
      </motion.div>

      {/* Desktop horizontal branch + sprouting leaves */}
      <div
        aria-hidden="true"
        className={`hidden md:flex items-center pointer-events-none absolute top-1/2 -translate-y-1/2 z-10 ${
          isLeft
            ? 'right-1/2 w-12 justify-end'
            : 'left-1/2 w-12 justify-start'
        }`}
      >
        <motion.div
          style={{
            scaleX: branchScaleX,
            transformOrigin: isLeft ? 'right center' : 'left center',
            backgroundColor: event.branchColor,
          }}
          className="relative h-[3px] w-full rounded-full opacity-75"
        >
          {/* Top leaf sprout */}
          <motion.span
            style={{
              scale: leafScale,
              rotate: leafTopRotate,
              color: event.leafColor,
            }}
            className={`absolute -top-4 ${isLeft ? 'left-3' : 'right-3'}`}
          >
            <Leaf size={16} fill="currentColor" fillOpacity={0.28} />
          </motion.span>
          {/* Bottom leaf sprout */}
          <motion.span
            style={{
              scale: leafScale,
              rotate: leafBottomRotate,
              color: event.leafColor,
            }}
            className={`absolute -bottom-4 ${isLeft ? 'left-5' : 'right-5'}`}
          >
            <Leaf size={14} fill="currentColor" fillOpacity={0.22} />
          </motion.span>
        </motion.div>
      </div>

      {/* Mobile branch stem + tiny leaf */}
      <div
        aria-hidden="true"
        className="md:hidden pointer-events-none absolute left-5 top-8 w-9 flex items-center z-10"
      >
        <motion.div
          style={{
            scaleX: branchScaleX,
            transformOrigin: 'left center',
            backgroundColor: event.branchColor,
          }}
          className="relative h-[3px] w-full rounded-full opacity-75"
        >
          <motion.span
            style={{
              scale: leafScale,
              rotate: leafTopRotate,
              color: event.leafColor,
            }}
            className="absolute -top-3.5 right-1"
          >
            <Leaf size={13} fill="currentColor" fillOpacity={0.28} />
          </motion.span>
        </motion.div>
      </div>

      {/* Event Card */}
      <div
        className={`pl-14 md:pl-0 ${
          isLeft ? 'md:pr-12 md:col-start-1' : 'md:pl-12 md:col-start-2'
        }`}
      >
        {/* Desktop animated card */}
        <motion.div
          style={{
            opacity: cardOpacity,
            scale: cardScale,
            x: cardX,
            transformOrigin: isLeft ? 'right center' : 'left center',
          }}
          className={`hidden md:block bg-white border border-slate-200/80 border-t-4 ${event.border} rounded-2xl p-6 shadow-card hover:shadow-lift transition-shadow`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Calendar size={13} className="text-[#1D4ED8]" />
              {event.date}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${event.badgeBg}`}>
              {event.stat}
            </span>
          </div>

          <h3 className="font-display text-xl font-bold text-slate-900">
            {event.title}
          </h3>

          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {event.description}
          </p>
        </motion.div>

        {/* Mobile animated card */}
        <motion.div
          style={{
            opacity: cardOpacity,
            scale: cardScale,
            x: mobileCardX,
            transformOrigin: 'left center',
          }}
          className={`md:hidden bg-white border border-slate-200/80 border-t-4 ${event.border} rounded-2xl p-5 shadow-card`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Calendar size={13} className="text-[#1D4ED8]" />
              {event.date}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${event.badgeBg}`}>
              {event.stat}
            </span>
          </div>

          <h3 className="font-display text-lg font-bold text-slate-900">
            {event.title}
          </h3>

          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {event.description}
          </p>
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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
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
          <motion.div
            style={{ scale: sproutScale, opacity: sproutOpacity }}
            aria-hidden="true"
            className="hidden md:flex absolute left-1/2 -top-2 -translate-x-1/2 items-center gap-0.5 text-[#16A34A] z-20"
          >
            <Leaf size={18} fill="currentColor" fillOpacity={0.3} className="-rotate-45" />
            <Leaf size={18} fill="currentColor" fillOpacity={0.3} className="rotate-45 scale-x-[-1]" />
          </motion.div>

          {/* Background faint guide trunk */}
          <div
            className="hidden md:block absolute left-1/2 top-2 bottom-0 w-1 -translate-x-1/2 rounded-full bg-blue-200/60"
            aria-hidden="true"
          />
          <div
            className="md:hidden absolute left-5 top-2 bottom-0 w-1 -translate-x-1/2 rounded-full bg-blue-200/60"
            aria-hidden="true"
          />

          {/* Living growing tree trunk */}
          <motion.div
            style={{ scaleY: trunkScaleY, transformOrigin: 'top center' }}
            className="hidden md:block absolute left-1/2 top-2 bottom-0 w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#16A34A] via-[#0D9488] to-[#1D4ED8] z-10"
            aria-hidden="true"
          />
          <motion.div
            style={{ scaleY: trunkScaleY, transformOrigin: 'top center' }}
            className="md:hidden absolute left-5 top-2 bottom-0 w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#16A34A] via-[#0D9488] to-[#1D4ED8] z-10"
            aria-hidden="true"
          />

          <div className="space-y-10 md:space-y-12">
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
