import aarogya from '../assets/aarogya.png';
import arrow from '../assets/arrow.png';
import cover from '../assets/cover.png';
import flower from '../assets/flower.svg';
import giftbox from '../assets/giftbox.svg';
import svg1 from '../assets/svg1.svg';
import { motion } from 'motion/react';
import { IconActivity, IconHeart, IconShieldCheck } from '@tabler/icons-react';

const pillars = [
  {
    icon: IconActivity,
    title: 'Fitness & Marathons',
    text: 'Encouraging active student life through runs, cyclothons, and campus sports.',
    iconBg: 'bg-[#EFF6FF] text-[#1D4ED8]',
  },
  {
    icon: IconHeart,
    title: 'Blood Donation',
    text: 'Regular donation camps in partnership with local hospitals to save lives.',
    iconBg: 'bg-[#FFF1F2] text-[#E11D48]',
  },
  {
    icon: IconShieldCheck,
    title: 'Health & Checkups',
    text: 'Free eye tests, vital screenings, and doctor-led wellness workshops.',
    iconBg: 'bg-[#ECFDF5] text-[#16A34A]',
  },
];

const WhoAreWe = () => {
  const desc = `The Aarogya Club of NIT Jalandhar is a passionate student-led community dedicated to promoting health and well-being on campus. We strive to create a supportive environment where students can prioritize both their physical and mental health. Through workshops, health camps, fitness programs, and awareness drives, we encourage healthy lifestyles and provide access to valuable healthcare resources.`;
  const seconddesc = `We collaborate with experts to promote holistic health and foster a culture of wellness, empowering NIT Jalandhar students to lead balanced, healthy lives.`;

  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#E6F4FE] via-[#EFF7FF] to-[#E8F5FA] border-b border-blue-100/80 py-16 sm:py-20">
      {/* Subtle, clean existing brand decorations */}
      <img
        src={cover}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <img
        src={svg1}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-6 left-6 sm:left-14 w-24 sm:w-32 opacity-75"
      />
      <img
        src={flower}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-8 right-6 sm:right-14 w-10 sm:w-12 opacity-80"
      />
      <img
        src={giftbox}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute bottom-6 right-8 lg:right-14 w-12 lg:w-14 opacity-85 rotate-6"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
        >
          {/* Left Logo Showcase */}
          <div className="lg:col-span-5 flex justify-center relative">
            <div className="relative bg-white/95 border border-blue-100 rounded-3xl p-10 sm:p-14 shadow-card w-full max-w-sm flex flex-col items-center">
              <img
                src={aarogya}
                alt="Aarogya Club logo"
                className="w-44 h-44 sm:w-52 sm:h-52 object-contain"
              />
              <div className="mt-5 h-1 w-16 rounded-full bg-[#E5A538]" />
              <p className="mt-3 font-display font-bold text-[#1E3A8A] text-sm text-center">
                Health &amp; Wellness Society · NIT Jalandhar
              </p>
            </div>

            {/* Subtle playful arrow pointing from logo toward content */}
            <img
              src={arrow}
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none hidden lg:block absolute -right-10 top-12 w-14 opacity-85 -rotate-12"
            />
          </div>

          {/* Right Copy */}
          <div className="lg:col-span-7">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-blue-200 text-[#1D4ED8] text-xs font-bold shadow-sm">
              Who We Are
            </span>

            <h2 className="mt-3.5 font-display text-3xl sm:text-4xl font-extrabold text-[#1E3A8A] leading-tight">
              Caring for students, faculty, and our entire campus.
            </h2>

            <p className="mt-4 text-slate-700 text-base leading-relaxed">
              {desc}
            </p>

            <p className="mt-3 text-slate-700 text-base leading-relaxed">
              {seconddesc}
            </p>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="bg-white/95 border border-blue-100 rounded-2xl p-4 shadow-soft hover:shadow-card transition-shadow"
                  >
                    <div className={`w-9 h-9 rounded-xl ${pillar.iconBg} flex items-center justify-center`}>
                      <Icon size={18} />
                    </div>
                    <h3 className="font-display font-bold text-sm text-slate-900 mt-2.5">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {pillar.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default WhoAreWe;
