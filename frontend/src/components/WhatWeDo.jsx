import { useState } from 'react';
import { IconBook, IconDroplet, IconRotateClockwise, IconStethoscope } from '@tabler/icons-react';
import what from '../assets/whatwedo/healthcamp.jpg';
import what1 from '../assets/whatwedo/healthworkshop.jpeg';
import marathon from '../assets/whatwedo/marathon.webp';

const FlipCard = ({
  frontImage,
  imagePosition = 'object-center',
  frontTitle,
  backTitle,
  backContent,
  icon: Icon,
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
      className="relative w-full min-h-[340px] sm:min-h-[372px] cursor-pointer rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden flex flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40"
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

        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug">
              {frontTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 inline-flex items-center gap-1.5">
              <IconRotateClockwise size={13} aria-hidden="true" />
              <span>Tap or hover for details</span>
            </p>
          </div>
        </div>
      </div>

      {/* Back Detail Panel */}
      <div
        aria-hidden={!isFlipped}
        className={`absolute inset-0 ${accent.back} text-white p-6 sm:p-7 flex flex-col justify-between overflow-y-auto transition-opacity duration-300 ${
          isFlipped ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div>
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/20 text-white flex items-center justify-center mb-3.5 sm:mb-4">
            <Icon size={21} aria-hidden="true" />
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
      icon: IconDroplet,
      frontTitle: 'Blood Donation Camps',
      backTitle: 'Join Our Blood Donation Initiative',
      backContent:
        'Every donation can save up to three lives! Our blood donation camps are organized regularly to help meet the constant need for blood supplies in hospitals and emergency situations. Donation takes only 10-15 minutes, and we provide a free health check-up with every donation. Refreshments are provided for all donors, along with a certificate of appreciation. Next camp: First Sunday of every month.',
      image: what1,
      imagePosition: 'object-center',
      accent: {
        bar: 'bg-[#E11D48]',
        back: 'bg-[#BE123C]',
      },
    },
    {
      id: 2,
      icon: IconBook,
      frontTitle: 'Health Workshops',
      backTitle: 'Health Education Programs',
      backContent:
        'Our health workshops aim to educate and empower participants on essential health practices, mental wellness, and preventive care, fostering a culture of well-being and awareness within the campus community. Join us for interactive sessions led by healthcare professionals and gain valuable knowledge to improve your daily health habits.',
      image: marathon,
      imagePosition: 'object-[center_25%]',
      accent: {
        bar: 'bg-[#1D4ED8]',
        back: 'bg-[#1E40AF]',
      },
    },
    {
      id: 3,
      icon: IconStethoscope,
      frontTitle: 'Health Checkup Camps',
      backTitle: 'Comprehensive Health Screenings',
      backContent:
        'The Aarogya Club at NIT Jalandhar regularly organizes health checkup camps, providing essential screenings and consultations to promote well-being across campus. Our camps offer vital health metrics including blood pressure, BMI, blood sugar, and vision testing. Early detection of health issues can save lives - participate in our next camp scheduled for the end of this month.',
      image: what,
      imagePosition: 'object-[center_20%]',
      accent: {
        bar: 'bg-[#16A34A]',
        back: 'bg-[#15803D]',
      },
    },
  ];

  return (
    <section id="goals" className="w-full bg-[#FFFDF5] border-y border-[#FDE68A]/60 py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-[#15803D] text-xs font-bold">
            What We Do
          </span>
          <h2 className="mt-3.5 font-display text-3xl sm:text-4xl font-extrabold text-[#1E3A8A]">
            How we keep our campus healthy
          </h2>
          <p className="mt-2.5 text-slate-600 text-sm sm:text-base">
            Three core initiatives run by students throughout the academic year.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7 mt-9 sm:mt-12">
          {cardData.map((card) => (
            <FlipCard
              key={card.id}
              icon={card.icon}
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
