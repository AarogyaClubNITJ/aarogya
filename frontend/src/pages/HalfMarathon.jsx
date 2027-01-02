import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MotionConfig,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowUpRight } from 'lucide-react';

import ParallaxBackdrop from '../components/marathon/ParallaxBackdrop';
import TrackLine from '../components/marathon/TrackLine';
import ClipRevealImage from '../components/marathon/ClipRevealImage';
import InterestOverlay from '../components/marathon/InterestOverlay';

// Optimized full-bleed campaign photographs (WebP desktop + mobile variants)
import heroDesktop from '../assets/marathon/optimized/hero-sunrise.webp';
import heroMobile from '../assets/marathon/optimized/hero-sunrise-sm.webp';
import movementDesktop from '../assets/marathon/optimized/movement-shoes.webp';
import movementMobile from '../assets/marathon/optimized/movement-shoes-sm.webp';
import distanceDesktop from '../assets/marathon/optimized/distance-road.webp';
import distanceMobile from '../assets/marathon/optimized/distance-road-sm.webp';
import energyDesktop from '../assets/marathon/optimized/energy-pack.webp';
import energyMobile from '../assets/marathon/optimized/energy-pack-sm.webp';
import finishDesktop from '../assets/marathon/optimized/finish-line.webp';
import finishMobile from '../assets/marathon/optimized/finish-line-sm.webp';

// Editorial overlapping athlete collage (all 5 user-provided photos + female portrait)
import runnerFemale from '../assets/marathon/optimized/runner-female.webp';
import communityHighfive from '../assets/marathon/optimized/community-highfive.webp';
import runnerRearSky from '../assets/marathon/optimized/runner-rear-sky.webp';
import packOverhead from '../assets/marathon/optimized/pack-overhead.webp';
import shoesCircle from '../assets/marathon/optimized/shoes-circle.webp';
import legsMotion from '../assets/marathon/optimized/legs-motion.webp';

import './halfMarathon.css';

const EASE_OUT = [0.22, 1, 0.36, 1];

const HERO_STAGGER = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.14,
    },
  },
};

const HERO_ITEM = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.85, ease: EASE_OUT },
  },
};

const MARQUEE_WORDS = ['RUN', 'BREATHE', 'PUSH', 'ACHIEVE', 'REPEAT'];

const PRIZE_CATEGORIES = [
  {
    index: '01',
    title: 'Male',
    note: 'Dedicated prizes and recognition for the Male category',
  },
  {
    index: '02',
    title: 'Female',
    note: 'Dedicated prizes and recognition for the Female category',
  },
  {
    index: '03',
    title: 'Faculty',
    note: 'Dedicated prizes and recognition for Faculty and Staff runners',
  },
  {
    index: '04',
    title: 'More Categories',
    note: 'Separate prizes and honours across additional runner categories',
  },
];

const MarqueeRow = () => (
  <div className="flex shrink-0 items-center">
    {[0, 1].map((dup) => (
      <div key={dup} className="flex items-center">
        {MARQUEE_WORDS.map((word, idx) => (
          <span key={`${dup}-${word}`} className="flex items-center">
            <span
              className={`hm-display px-6 sm:px-10 text-[clamp(2rem,5vw,4.4rem)] uppercase leading-none tracking-[0.04em] ${
                idx % 2 === 1 ? 'text-[#19378C]/60' : 'text-[#101C35]'
              }`}
            >
              {word}
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5A538]"
            />
          </span>
        ))}
      </div>
    ))}
  </div>
);

const HalfMarathon = () => {
  const [interestOpen, setInterestOpen] = useState(false);
  const distanceRef = useRef(null);

  const { scrollYProgress: distanceProgress } = useScroll({
    target: distanceRef,
    offset: ['start 95%', 'start 35%'],
  });
  const distanceScale = useTransform(distanceProgress, [0, 1], [1.08, 1]);
  const distanceOpacity = useTransform(distanceProgress, [0, 1], [0.6, 1]);
  const distanceY = useTransform(distanceProgress, [0, 1], [32, 0]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const prevTitle = document.title;
    document.title = 'NIT Jalandhar Half Marathon | Run Beyond Limits - Aarogya Club';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const scrollToMovement = () => {
    const el = document.getElementById('movement');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="hm-campaign relative min-h-screen w-full bg-white text-[#101C35]">
        {/* Minimal floating top navigation — no main site navbar */}
        <header className="pointer-events-none fixed inset-x-0 top-0 z-40 border-b border-[#19378C]/10 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 py-4 sm:px-10 sm:py-5 lg:px-16">
            <Link
              to="/"
              className="pointer-events-auto group inline-flex items-center gap-2 text-[11px] font-normal uppercase tracking-[0.24em] text-[#19378C] transition-colors hover:text-[#101C35] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#19378C]"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
              <span>Aarogya Club</span>
            </Link>

            <button
              type="button"
              onClick={() => setInterestOpen(true)}
              className="pointer-events-auto border-b border-[#19378C]/40 pb-1 text-[11px] font-normal uppercase tracking-[0.22em] text-[#101C35] transition-colors hover:border-[#19378C] hover:text-[#19378C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#19378C]"
            >
              Register Interest
            </button>
          </div>
        </header>

        {/* ============================================================
            1. HERO - THE BEGINNING
        ============================================================ */}
        <section
          aria-label="Run Beyond Limits - NIT Jalandhar Half Marathon"
          className="relative flex min-h-[100svh] w-full items-end overflow-hidden"
        >
          <ParallaxBackdrop
            desktopSrc={heroDesktop}
            mobileSrc={heroMobile}
            alt="Distance runner sprinting along a misty northern Indian road at dawn"
            objectPositionClass="object-[66%_center] md:object-[62%_center]"
            kenBurns
            parallaxAmount={44}
            eager
            overlayClassName="hm-scrim-hero"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-52 bg-gradient-to-t from-white via-white/45 to-transparent"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col justify-end px-6 pb-16 pt-28 sm:px-10 sm:pb-20 lg:px-16 lg:pb-24">
            <motion.div
              variants={HERO_STAGGER}
              initial="hidden"
              animate="visible"
              className="max-w-4xl"
            >
              <motion.p
                variants={HERO_ITEM}
                className="text-[11px] sm:text-xs font-normal uppercase tracking-[0.28em] text-[#19378C]"
              >
                Aarogya Club Presents
              </motion.p>

              <motion.h1
                variants={HERO_ITEM}
                className="hm-display mt-5 text-[clamp(2.9rem,8.4vw,7.4rem)] uppercase leading-[0.96] tracking-[0.01em] text-[#101C35]"
              >
                Run Beyond
                <span className="block">Limits.</span>
              </motion.h1>

              <motion.div
                variants={HERO_ITEM}
                className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#19378C]/20 pt-5 text-[11px] sm:text-xs font-normal uppercase tracking-[0.22em] text-[#334155]"
              >
                <span>NIT Jalandhar Half Marathon</span>
                <span className="text-[#19378C]/40 hidden sm:inline" aria-hidden="true">/</span>
                <span className="text-[#19378C] font-medium">10 KM</span>
                <span className="text-[#19378C]/40 hidden sm:inline" aria-hidden="true">/</span>
                <span>Coming February 2027</span>
              </motion.div>

              <motion.div variants={HERO_ITEM} className="mt-9">
                <button
                  type="button"
                  onClick={scrollToMovement}
                  className="group inline-flex items-center gap-3 border border-[#19378C] bg-white/80 px-7 py-3.5 text-[11px] sm:text-xs font-normal uppercase tracking-[0.24em] text-[#19378C] backdrop-blur-sm transition-colors duration-300 hover:bg-[#19378C] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#19378C]"
                >
                  <span>Explore The Experience</span>
                  <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-1" />
                </button>
              </motion.div>
            </motion.div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-10 right-10 hidden lg:flex flex-col items-center gap-2.5 text-[10px] font-normal uppercase tracking-[0.26em] text-[#19378C]/65"
            >
              <span className="relative h-14 w-px overflow-hidden bg-[#19378C]/20">
                <span className="hm-scroll-line block h-full w-full bg-[#19378C]" />
              </span>
              <span>Scroll</span>
            </div>
          </div>
        </section>

        {/* ============================================================
            2. THE MOVEMENT
        ============================================================ */}
        <section
          id="movement"
          aria-label="The Movement - Every step counts"
          className="relative flex min-h-[88svh] sm:min-h-[94svh] w-full items-center overflow-hidden"
        >
          <ParallaxBackdrop
            desktopSrc={movementDesktop}
            mobileSrc={movementMobile}
            alt="Close-up of running shoes striking damp asphalt mid-stride"
            objectPositionClass="object-[72%_60%] md:object-[60%_65%]"
            parallaxAmount={60}
            overlayClassName="hm-scrim-movement"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-32 bg-gradient-to-b from-white to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-36 bg-gradient-to-t from-white to-transparent"
          />

          <TrackLine
            variant="diagonal"
            accent="rgba(217,154,30,0.85)"
            className="absolute inset-x-0 bottom-10 sm:bottom-16 z-[4] h-36 sm:h-48 opacity-90"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 py-24 sm:px-10 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
              className="max-w-3xl"
            >
              <p className="text-[11px] font-normal uppercase tracking-[0.28em] text-[#19378C]">
                The Movement
              </p>

              <h2 className="hm-display mt-5 text-[clamp(2.7rem,7.5vw,6.6rem)] uppercase leading-[0.98] tracking-[0.01em] text-[#101C35]">
                Every Step
                <span className="block">Counts.</span>
              </h2>
            </motion.div>
          </div>
        </section>

        {/* ============================================================
            3. THE DISTANCE
        ============================================================ */}
        <section
          ref={distanceRef}
          aria-label="The Distance - 10 KM"
          className="relative flex min-h-[92svh] sm:min-h-[100svh] w-full flex-col justify-center overflow-hidden"
        >
          <ParallaxBackdrop
            desktopSrc={distanceDesktop}
            mobileSrc={distanceMobile}
            alt="Lone runner on a long straight open road disappearing into morning mist"
            objectPositionClass="object-[68%_65%] md:object-[center_62%]"
            parallaxAmount={54}
            overlayClassName="hm-scrim-distance"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 py-28 sm:px-10 lg:px-16 text-center">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.7, ease: EASE_OUT }}
              className="text-[11px] sm:text-xs font-normal uppercase tracking-[0.3em] text-[#19378C]"
            >
              The Distance
            </motion.p>

            <motion.h2
              style={{
                scale: distanceScale,
                opacity: distanceOpacity,
                y: distanceY,
              }}
              className="hm-display mt-5 will-change-transform text-[clamp(4.5rem,16vw,13rem)] uppercase leading-[0.95] tracking-[0.01em] text-[#101C35]"
            >
              10
              <span className="ml-3 sm:ml-5 text-[0.42em] tracking-[0.06em] text-[#19378C]/85">
                KM
              </span>
            </motion.h2>

            <div className="mx-auto mt-8 max-w-2xl">
              <TrackLine variant="straight" accent="rgba(217,154,30,0.9)" />
            </div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.8, delay: 0.1, ease: EASE_OUT }}
              className="mt-8 text-xs sm:text-sm md:text-base font-medium uppercase tracking-[0.26em] text-[#101C35]"
            >
              One Distance. Infinite Determination.
            </motion.p>
          </div>
        </section>

        {/* ============================================================
            4. THE RUNNERS - EDITORIAL PHOTO SPREAD & CATEGORY PRIZES
        ============================================================ */}
        <section
          aria-label="The Runners - Different people, different stories, one finish line"
          className="relative w-full overflow-hidden border-y border-[#19378C]/10 bg-[#F4F7FF] py-24 sm:py-32 lg:py-36"
        >
          <div className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
              className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end"
            >
              <div className="lg:col-span-8">
                <p className="text-[11px] font-normal uppercase tracking-[0.28em] text-[#19378C]">
                  The Runners
                </p>

                <h2 className="hm-display mt-5 text-[clamp(2.3rem,5.8vw,5.1rem)] uppercase leading-[1.0] tracking-[0.01em] text-[#101C35]">
                  Different People.
                  <span className="block text-[#19378C]/70">Different Stories.</span>
                  <span className="block">One Finish Line.</span>
                </h2>
              </div>

              <div className="lg:col-span-4 lg:pb-1">
                <p className="max-w-sm text-sm sm:text-base font-normal leading-relaxed text-[#475569]">
                  First-time runners finding their rhythm. Seasoned athletes
                  chasing their edge. Students, faculty, and community running
                  side by side, united by the road ahead.
                </p>
              </div>
            </motion.div>

            {/* Asymmetric Overlapping Photo Spread */}
            <div className="mt-16 sm:mt-20 grid grid-cols-12 gap-5 sm:gap-7 lg:gap-9 items-start">
              <div className="col-span-5 md:col-span-3 md:mt-14 z-20">
                <ClipRevealImage
                  src={legsMotion}
                  alt="Motion-blur view of runners' legs and shoes mid-stride"
                  caption="Cadence"
                  aspectClass="aspect-[3/4] sm:aspect-[9/16]"
                  objectPositionClass="object-center"
                  direction="up"
                  delay={0.04}
                  parallaxOffset={16}
                />
              </div>

              <div className="col-span-7 md:col-span-5 md:-ml-5 lg:-ml-8 z-10">
                <ClipRevealImage
                  src={communityHighfive}
                  alt="Male and female runners smiling and high-fiving while running together"
                  caption="Community"
                  aspectClass="aspect-[4/5]"
                  objectPositionClass="object-[center_20%]"
                  direction="left"
                  delay={0.1}
                  parallaxOffset={-12}
                />
              </div>

              <div className="col-span-7 md:col-span-4 md:mt-8 md:-ml-3 z-20">
                <ClipRevealImage
                  src={runnerFemale}
                  alt="Focused female distance runner striding through dawn mist"
                  caption="Focus"
                  aspectClass="aspect-[3/4]"
                  objectPositionClass="object-[center_20%]"
                  direction="right"
                  delay={0.16}
                  parallaxOffset={16}
                />
              </div>

              <div className="col-span-5 md:col-span-4 md:mt-2 z-20">
                <ClipRevealImage
                  src={shoesCircle}
                  alt="Overhead circle of diverse runners' shoes before the run"
                  caption="Together at Start"
                  aspectClass="aspect-[4/5]"
                  objectPositionClass="object-center"
                  direction="up"
                  delay={0.06}
                  parallaxOffset={-12}
                />
              </div>

              <div className="col-span-6 md:col-span-4 md:mt-10 z-10">
                <ClipRevealImage
                  src={runnerRearSky}
                  alt="Low-angle view of a runner from behind with running shoe in foreground"
                  caption="Drive"
                  aspectClass="aspect-[3/4]"
                  objectPositionClass="object-center"
                  direction="up"
                  delay={0.12}
                  parallaxOffset={14}
                />
              </div>

              <div className="col-span-6 md:col-span-4 md:mt-4 z-20">
                <ClipRevealImage
                  src={packOverhead}
                  alt="Overhead perspective of a marathon pack moving down a wide road"
                  caption="The Pack"
                  aspectClass="aspect-[3/4]"
                  objectPositionClass="object-[center_35%]"
                  direction="right"
                  delay={0.18}
                  parallaxOffset={-10}
                />
              </div>
            </div>

            {/* Editorial Hairline List — Prizes For Each Category */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
              className="mt-24 sm:mt-32 border-t border-[#19378C]/15 pt-14 sm:pt-16"
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
                <div className="lg:col-span-7">
                  <p className="text-[11px] font-normal uppercase tracking-[0.28em] text-[#19378C]">
                    Prizes &amp; Recognition
                  </p>
                  <h3 className="hm-display mt-4 text-[clamp(2rem,4.6vw,3.9rem)] uppercase leading-[1.02] tracking-[0.01em] text-[#101C35]">
                    Prizes For Every Category.
                  </h3>
                </div>

                <div className="lg:col-span-5 lg:pb-1">
                  <p className="max-w-md text-sm sm:text-base font-normal leading-relaxed text-[#475569]">
                    Separate prizes and podium recognition are awarded across
                    every race category, including Male, Female, Faculty, and
                    more. Detailed category guidelines will be shared once the
                    event date is confirmed.
                  </p>
                </div>
              </div>

              <ul className="mt-12 divide-y divide-[#19378C]/15 border-y border-[#19378C]/15">
                {PRIZE_CATEGORIES.map((category) => (
                  <li
                    key={category.index}
                    className="group grid grid-cols-12 items-baseline gap-4 py-6 sm:py-7 transition-colors duration-300 hover:bg-white/70"
                  >
                    <span className="col-span-2 sm:col-span-1 text-xs font-normal tracking-[0.2em] text-[#19378C]/70">
                      {category.index}
                    </span>

                    <span className="hm-display col-span-10 sm:col-span-5 text-2xl sm:text-3xl lg:text-4xl uppercase leading-none tracking-[0.01em] text-[#101C35] transition-transform duration-300 group-hover:translate-x-1">
                      {category.title}
                    </span>

                    <span className="col-span-10 col-start-3 sm:col-span-6 sm:col-start-7 text-xs sm:text-sm font-normal tracking-[0.04em] text-[#475569]">
                      {category.note}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* ============================================================
            5. FEEL THE ENERGY + HORIZONTAL MARQUEE
        ============================================================ */}
        <section
          aria-label="Feel The Energy - Run, Breathe, Push, Achieve, Repeat"
          className="relative flex min-h-[92svh] sm:min-h-[98svh] w-full flex-col justify-between overflow-hidden"
        >
          <ParallaxBackdrop
            desktopSrc={energyDesktop}
            mobileSrc={energyMobile}
            alt="Large pack of Indian male and female marathon runners surging down a sunlit road"
            objectPositionClass="object-[50%_30%] md:object-[50%_35%]"
            parallaxAmount={56}
            overlayClassName="hm-scrim-energy"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pt-28 pb-12 sm:px-10 sm:pt-36 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
            >
              <p className="text-[11px] font-normal uppercase tracking-[0.28em] text-[#19378C]">
                Feel The Energy
              </p>

              <h2 className="hm-display mt-5 text-[clamp(2.5rem,7vw,6.2rem)] uppercase leading-[0.99] tracking-[0.01em] text-[#101C35]">
                The Energy.
                <span className="block text-[#19378C]/80">The People.</span>
                <span className="block">The Experience.</span>
              </h2>
            </motion.div>
          </div>

          <div className="hm-marquee-wrap relative z-10 w-full overflow-hidden border-y border-[#19378C]/15 bg-white/95 py-6 sm:py-8 backdrop-blur-md">
            <div className="hm-marquee-track" aria-label="Run, Breathe, Push, Achieve, Repeat">
              <MarqueeRow />
              <MarqueeRow />
            </div>
          </div>
        </section>

        {/* ============================================================
            6. THE FINAL INVITATION
        ============================================================ */}
        <section
          aria-label="The Final Invitation - Register Your Interest"
          className="relative flex min-h-[92svh] sm:min-h-[98svh] w-full items-center overflow-hidden"
        >
          <ParallaxBackdrop
            desktopSrc={finishDesktop}
            mobileSrc={finishMobile}
            alt="Silhouette of a distance runner approaching a backlit finish line at dawn"
            objectPositionClass="object-[68%_center] md:object-[66%_center]"
            parallaxAmount={46}
            overlayClassName="hm-scrim-finish"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-32 bg-gradient-to-b from-white to-transparent"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pt-28 pb-36 sm:px-10 sm:pb-32 lg:px-16">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.85, ease: EASE_OUT }}
              className="max-w-3xl"
            >
              <p className="text-[11px] font-normal uppercase tracking-[0.28em] text-[#19378C]">
                The Final Invitation
              </p>

              <h2 className="hm-display mt-5 text-[clamp(2.5rem,6.8vw,5.9rem)] uppercase leading-[0.99] tracking-[0.01em] text-[#101C35]">
                Your Road.
                <span className="block text-[#19378C]/75">Your Challenge.</span>
                <span className="block">Your Half Marathon.</span>
              </h2>

              <div className="mt-9 flex flex-col gap-2 text-xs sm:text-sm font-normal uppercase tracking-[0.22em] text-[#101C35]/90">
                <span>Aarogya Club | NIT Jalandhar</span>
                <span className="text-[#19378C]">Coming February 2027</span>
                <span className="text-[11px] tracking-[0.18em] text-[#475569]">
                  Prizes for each category: Male, Female, Faculty and more
                </span>
              </div>

              <div className="mt-10 flex flex-col items-start gap-4">
                <button
                  type="button"
                  onClick={() => setInterestOpen(true)}
                  className="group inline-flex items-center gap-3 bg-[#19378C] px-8 py-4 text-xs font-medium uppercase tracking-[0.22em] text-white shadow-sm transition-colors duration-300 hover:bg-[#17399D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#19378C]"
                >
                  <span>Register Your Interest</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>

                <p className="text-[11px] font-normal uppercase tracking-[0.24em] text-[#475569]">
                  Date is not yet confirmed.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Minimal standalone campaign colophon */}
          <div className="absolute inset-x-0 bottom-0 z-10 border-t border-[#19378C]/15 bg-white/95 backdrop-blur-sm">
            <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-3 px-6 py-5 text-[10px] sm:text-[11px] font-normal uppercase tracking-[0.2em] text-[#475569] sm:flex-row sm:items-center sm:px-10 lg:px-16">
              <span>© {new Date().getFullYear()} Aarogya Club | NIT Jalandhar</span>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <a
                  href="mailto:aarogyaclub@nitj.ac.in"
                  className="transition-colors hover:text-[#19378C]"
                >
                  aarogyaclub@nitj.ac.in
                </a>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-[#19378C] transition-colors hover:text-[#101C35]"
                >
                  <ArrowLeft className="h-3 w-3" />
                  <span>Main Website</span>
                </Link>
              </div>
            </div>
            <div aria-hidden="true" className="flex h-[2px] w-full">
              <span className="w-1/3 bg-[#203F91]" />
              <span className="w-1/3 bg-[#F2B63F]" />
              <span className="w-1/3 bg-[#159B62]" />
            </div>
          </div>
        </section>

        <InterestOverlay
          open={interestOpen}
          onClose={() => setInterestOpen(false)}
        />
      </main>
    </MotionConfig>
  );
};

export default HalfMarathon;
