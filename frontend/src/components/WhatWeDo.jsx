import { useState } from 'react';
import { motion } from 'motion/react';
import { Droplets, Stethoscope, BookOpenCheck, RotateCw } from 'lucide-react';
import what from '../assets/whatwedo/healthcamp.jpg';
import what1 from '../assets/whatwedo/healthworkshop.jpeg';
import what2 from '../assets/whatwedo/image.png';

const FlipCard = ({
  frontImage,
  frontTitle,
  backTitle,
  backContent,
  icon: Icon,
  accent,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="w-full cursor-pointer"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
      onClick={() => setIsFlipped((prev) => !prev)}
      style={{ perspective: '1200px', minHeight: '380px' }}
    >
      <div
        className="relative w-full h-full transition-transform duration-500"
        style={{
          minHeight: '380px',
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 bg-white rounded-2xl border border-slate-200 shadow-card overflow-hidden flex flex-col"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
        >
          <div className={`h-1.5 w-full ${accent.bar}`} />
          <div className="relative h-56 overflow-hidden bg-slate-100">
            <img
              className="w-full h-full object-cover"
              src={frontImage}
              alt={frontTitle}
            />
          </div>

          <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-xl ${accent.soft} ${accent.text} flex items-center justify-center shrink-0`}>
                <Icon size={20} />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900 leading-snug">
                  {frontTitle}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Hover or tap for details
                </p>
              </div>
            </div>

            <div className={`mt-4 inline-flex items-center gap-1.5 text-xs font-semibold ${accent.text}`}>
              <RotateCw size={13} />
              Read more
            </div>
          </div>
        </div>

        {/* Back */}
        <div
          className={`absolute inset-0 ${accent.back} text-white p-7 rounded-2xl shadow-lift flex flex-col justify-between`}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            overflowY: 'auto',
          }}
        >
          <div>
            <div className="w-11 h-11 rounded-xl bg-white/20 text-white flex items-center justify-center mb-4">
              <Icon size={22} />
            </div>
            <h3 className="font-display text-2xl font-bold text-white leading-snug">
              {backTitle}
            </h3>
            <p className="mt-3 text-white/95 text-sm leading-relaxed">
              {backContent}
            </p>
          </div>
          <p className="mt-5 text-xs font-semibold text-white/80">
            Aarogya Club · NIT Jalandhar
          </p>
        </div>
      </div>
    </div>
  );
};

const WhatWeDo = () => {
  const cardData = [
    {
      id: 1,
      icon: Droplets,
      frontTitle: 'Blood Donation Camps',
      backTitle: 'Join Our Blood Donation Initiative',
      backContent:
        'Every donation can save up to three lives! Our blood donation camps are organized regularly to help meet the constant need for blood supplies in hospitals and emergency situations. Donation takes only 10-15 minutes, and we provide a free health check-up with every donation. Refreshments are provided for all donors, along with a certificate of appreciation. Next camp: First Sunday of every month.',
      image: what1,
      accent: {
        bar: 'bg-[#E11D48]',
        soft: 'bg-[#FFF1F2]',
        text: 'text-[#E11D48]',
        back: 'bg-[#BE123C]',
      },
    },
    {
      id: 2,
      icon: BookOpenCheck,
      frontTitle: 'Health Workshops',
      backTitle: 'Health Education Programs',
      backContent:
        'Our health workshops aim to educate and empower participants on essential health practices, mental wellness, and preventive care, fostering a culture of well-being and awareness within the campus community. Join us for interactive sessions led by healthcare professionals and gain valuable knowledge to improve your daily health habits.',
      image: what2,
      accent: {
        bar: 'bg-[#1D4ED8]',
        soft: 'bg-[#EFF6FF]',
        text: 'text-[#1D4ED8]',
        back: 'bg-[#1E40AF]',
      },
    },
    {
      id: 3,
      icon: Stethoscope,
      frontTitle: 'Health Checkup Camps',
      backTitle: 'Comprehensive Health Screenings',
      backContent:
        'The Aarogya Club at NIT Jalandhar regularly organizes health checkup camps, providing essential screenings and consultations to promote well-being across campus. Our camps offer vital health metrics including blood pressure, BMI, blood sugar, and vision testing. Early detection of health issues can save lives - participate in our next camp scheduled for the end of this month.',
      image: what,
      accent: {
        bar: 'bg-[#16A34A]',
        soft: 'bg-[#ECFDF5]',
        text: 'text-[#15803D]',
        back: 'bg-[#15803D]',
      },
    },
  ];

  return (
    <section id="goals" className="w-full bg-[#FFFDF5] border-y border-[#FDE68A]/60 py-16 sm:py-20">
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

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 mt-12"
        >
          {cardData.map((card) => (
            <FlipCard
              key={card.id}
              icon={card.icon}
              frontImage={card.image}
              frontTitle={card.frontTitle}
              backTitle={card.backTitle}
              backContent={card.backContent}
              accent={card.accent}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default WhatWeDo;
