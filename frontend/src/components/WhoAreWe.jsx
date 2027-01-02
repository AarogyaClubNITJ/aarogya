import aarogya from '../assets/aarogya.webp';
import { motion } from 'motion/react';
import { IconActivity, IconHeart, IconShieldCheck } from '@tabler/icons-react';

const pillars = [
  {
    icon: IconActivity,
    title: 'Fitness & Marathons',
    text: 'Encouraging active student life through runs, cyclothons, and campus sports.',
    iconBg: 'bg-[#17399D]/10 text-[#17399D]',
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
    <section className="relative w-full overflow-hidden medical-cross-bg border-b border-[#19378C]/10 py-16 sm:py-20">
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
            <div className="relative bg-white/95 border border-[#19378C]/10 rounded-[32px] p-10 sm:p-14 shadow-card w-full max-w-sm flex flex-col items-center">
              <img
                src={aarogya}
                alt="Aarogya Club logo"
                className="w-44 h-44 sm:w-52 sm:h-52 object-contain"
              />
              <div className="mt-5 h-1 w-16 rounded-full bg-[#E5A538]" />
              <p className="mt-3 font-display font-bold text-[#19378C] text-sm text-center">
                Health &amp; Wellness Society <br /> NIT Jalandhar
              </p>
            </div>
          </div>

          {/* Right Copy */}
          <div className="lg:col-span-7 flex flex-col items-center text-center lg:items-start lg:text-left">
            <span className="inline-block px-4 py-1.5 rounded-full bg-white border border-[#17399D]/20 text-[#17399D] text-xs font-bold shadow-sm">
              Who We Are
            </span>

            <h2 className="mt-3.5 font-display text-3xl sm:text-4xl font-extrabold text-[#19378C] leading-tight">
              Caring for students, faculty, and our entire campus.
            </h2>

            <p className="mt-4 text-slate-700 text-sm sm:text-base leading-relaxed max-w-2xl">
              {desc}
            </p>

            <p className="mt-3 text-slate-700 text-sm sm:text-base leading-relaxed max-w-2xl">
              {seconddesc}
            </p>

            <div className="mt-7 w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="bg-white/95 border border-[#19378C]/10 rounded-[24px] p-5 shadow-soft hover:shadow-card hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center lg:items-start lg:text-left"
                  >
                    <div className={`w-10 h-10 rounded-2xl ${pillar.iconBg} flex items-center justify-center`}>
                      <Icon size={19} />
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#19378C] mt-3">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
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
