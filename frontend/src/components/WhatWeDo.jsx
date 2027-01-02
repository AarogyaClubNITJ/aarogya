import { useState } from 'react';
import { IconRotateClockwise } from '@tabler/icons-react';
import what from '../assets/whatwedo/healthcamp.webp';
import what1 from '../assets/whatwedo/healthworkshop.webp';
import marathon from '../assets/whatwedo/marathon.webp';

// Purpose-built minimal line illustrations — each used strictly on its matching initiative card
const HeartLineIcon = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 27S5 20.2 5 11.8A6.2 6.2 0 0 1 16 7.9a6.2 6.2 0 0 1 11 3.9C27 20.2 16 27 16 27Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 16h4l2-3.5 3 7 2-3.5h4"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const RunnerLineIcon = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <circle cx="20.5" cy="6.5" r="2.5" stroke="currentColor" strokeWidth="2" />
    <path
      d="M10 13.5l5.5-2.5 4 4.5 4.5 1M15.5 11l-2.5 7 5 3.5-1.5 5.5M13 18l-5.5 3.5M18 21.5l5.5 4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const HealthShieldIcon = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 4l10 4v7.5c0 6.2-4.3 10.6-10 12.5-5.7-1.9-10-6.3-10-12.5V8l10-4Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M16 11v10M11 16h10"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

const FlipCard = ({
  frontImage,
  imagePosition = 'object-center',
  frontTitle,
  backTitle,
  backContent,
  illustration: Illustration,
  accent,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleToggle = () => setIsFlipped((prev) => !prev);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isFlipped}
      aria-label={`${frontTitle} — ${isFlipped ? 'hide' : 'view'} details`}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setIsFlipped(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setIsFlipped(false);
      }}
      onClick={handleToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleToggle();
        }
      }}
      className="relative w-full min-h-[340px] sm:min-h-[372px] cursor-pointer rounded-[28px] border border-[#19378C]/10 bg-white shadow-card hover:shadow-lift hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col text-center sm:text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#17399D]/40"
    >
      {/* Front (2D crisp layout without 3D preserve-3d layer rasterization blur) */}
      <div
        className={`flex flex-1 flex-col transition-opacity duration-300 ${
          isFlipped ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className={`h-1.5 w-full shrink-0 ${accent.bar}`} />
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
          <img
            className={`w-full h-full object-cover ${imagePosition}`}
            src={frontImage}
            alt={frontTitle}
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="flex-1 p-5 sm:p-6 flex items-center justify-between gap-3">
          <div className="text-left">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#19378C] leading-snug">
              {frontTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 inline-flex items-center gap-1.5">
              <IconRotateClockwise size={13} aria-hidden="true" />
              <span>Tap or hover for details</span>
            </p>
          </div>
          <div className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center ${accent.chip}`}>
            <Illustration className="w-7 h-7" />
          </div>
        </div>
      </div>

      {/* Back Detail Panel */}
      <div
        aria-hidden={!isFlipped}
        className={`absolute inset-0 ${accent.back} text-white p-6 sm:p-7 flex flex-col justify-between text-left overflow-y-auto transition-opacity duration-300 ${
          isFlipped ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div>
          <div className="w-11 h-11 rounded-2xl bg-white/20 text-white flex items-center justify-center mb-3.5 sm:mb-4">
            <Illustration className="w-6 h-6" />
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
            {backTitle}
          </h3>
          <p className="mt-2.5 sm:mt-3 text-white/95 text-sm leading-relaxed">
            {backContent}
          </p>
        </div>
        <p className="mt-4 pt-2 text-xs font-semibold text-white/80">
          Aarogya Club · NIT Jalandhar
        </p>
      </div>
    </div>
  );
};

const WhatWeDo = () => {
  const cardData = [
    {
      id: 1,
      illustration: HeartLineIcon,
      frontTitle: 'Blood Donation Camps',
      backTitle: 'Join Our Blood Donation Initiative',
      backContent:
        'Every donation can save up to three lives! Our blood donation camps are organized regularly to help meet the constant need for blood supplies in hospitals and emergency situations. Donation takes only 10-15 minutes, and we provide a free health check-up with every donation. Refreshments are provided for all donors, along with a certificate of appreciation. Next camp: First Sunday of every month.',
      image: what1,
      imagePosition: 'object-center',
      accent: {
        bar: 'bg-[#E11D48]',
        back: 'bg-[#BE123C]',
        chip: 'bg-[#FFF1F2] text-[#E11D48]',
      },
    },
    {
      id: 2,
      illustration: RunnerLineIcon,
      frontTitle: 'Marathons & Fitness',
      backTitle: 'NITJ Half Marathon & Fitness Drives',
      backContent:
        'Our signature half marathons and campus fitness runs bring together 500+ students and faculty to celebrate active living and mental well-being. Paired with interactive doctor-led workshops on nutrition and preventive habits, we help make healthy movement part of everyday student life.',
      image: marathon,
      imagePosition: 'object-[center_25%]',
      accent: {
        bar: 'bg-[#17399D]',
        back: 'bg-[#19378C]',
        chip: 'bg-[#17399D]/10 text-[#17399D]',
      },
    },
    {
      id: 3,
      illustration: HealthShieldIcon,
      frontTitle: 'Health Checkup Camps',
      backTitle: 'Comprehensive Health Screenings',
      backContent:
        'The Aarogya Club at NIT Jalandhar regularly organizes health checkup camps, providing essential screenings and consultations to promote well-being across campus. Our camps offer vital health metrics including blood pressure, BMI, blood sugar, and vision testing. Early detection of health issues can save lives - participate in our next camp scheduled for the end of this month.',
      image: what,
      imagePosition: 'object-[center_20%]',
      accent: {
        bar: 'bg-[#16A34A]',
        back: 'bg-[#15803D]',
        chip: 'bg-[#ECFDF5] text-[#16A34A]',
      },
    },
  ];

  return (
    <section id="goals" className="scroll-mt-20 w-full bg-[#FFFDF5] border-y border-[#FDE68A]/60 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[#15803D] text-xs font-bold">
            What We Do
          </span>
          <h2 className="mt-3.5 font-display text-3xl sm:text-4xl font-extrabold text-[#19378C]">
            How we keep our campus healthy
          </h2>
          <p className="mt-2.5 text-slate-600 text-sm sm:text-base">
            Three core initiatives run by students throughout the academic year.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 mt-9 sm:mt-12 max-w-md sm:max-w-none mx-auto">
          {cardData.map((card) => (
            <FlipCard
              key={card.id}
              illustration={card.illustration}
              frontImage={card.image}
              imagePosition={card.imagePosition}
              frontTitle={card.frontTitle}
              backTitle={card.backTitle}
              backContent={card.backContent}
              accent={card.accent}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhatWeDo;
