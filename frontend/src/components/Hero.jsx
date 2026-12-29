import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import aarogyahindi from '../assets/aarogyahindi.png';
import flower from '../assets/flower.svg';
import marathonImg from '../assets/whatwedo/marathon.webp';
import campImg from '../assets/whatwedo/healthcamp.jpg';
import workshopImg from '../assets/whatwedo/healthworkshop.jpeg';
import Button from './Button';
import HomeGalleryReel from './HomeGalleryReel';
import HangingStethoscope from './HangingStethoscope';

const Hero = () => {
  return (
    <section id="home" className="relative flex flex-col justify-between min-h-[calc(100vh-76px)] bg-gradient-to-b from-[#EFF6FF] via-[#F8FBFF] to-white overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 flex items-center pt-8 sm:pt-10 pb-6 sm:pb-8">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 flex flex-col items-start"
          >
            <div className="flex items-center gap-3 mb-4">
              <img
                src={aarogyahindi}
                alt="Aarogya"
                className="w-24 sm:w-28 h-auto object-contain"
              />
              <img
                src={flower}
                alt=""
                aria-hidden="true"
                className="w-8 h-8 object-contain"
              />
            </div>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-[56px] xl:text-[68px] font-extrabold text-[#1E3A8A] leading-[1.03] tracking-tight">
              Aarogya <HangingStethoscope>Club</HangingStethoscope>
            </h1>
            <div className="h-1.5 w-24 rounded-full bg-[#E5A538] mt-3" />

            <p className="mt-5 text-lg sm:text-xl font-semibold text-[#15803D]">
              A step towards a healthier you.
            </p>

            <p className="mt-3 text-slate-600 text-base sm:text-[17px] leading-relaxed max-w-lg sm:max-w-[400px] lg:max-w-[385px] xl:max-w-[430px]">
              The student-led health and wellness community of Dr B R Ambedkar NIT Jalandhar —
              bringing together blood donation drives, free health checkups, marathons, and
              everyday wellness on campus.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/alumni">
                <Button buttonText="Alumni Connect" variant="primary" />
              </Link>

              <Link
                to="/team"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-[#1D4ED8] hover:text-[#1D4ED8] hover:bg-[#EFF6FF] transition-colors"
              >
                Meet Our Team
                <ArrowRight size={15} />
              </Link>

              {/* Temporarily hidden - uncomment to re-enable Quiz and Blood Bank */}
              {/* <Link to="/quiz">
                <Button buttonText="Quiz-6" />
              </Link>
              <Link to="/bloodbank">
                <Button buttonText="Blood Bank" variant="green" />
              </Link> */}
            </div>

            {/* Three separate fluffy light-blue clouds */}
            <div className="mt-6 flex flex-wrap items-center gap-3.5 sm:gap-4">
              {[
                { id: 'marathon', value: '400+', label: 'Marathon runners', color: 'text-[#1D4ED8]' },
                { id: 'donors', value: '160+', label: 'Blood donors', color: 'text-[#E11D48]' },
                { id: 'eye', value: '200+', label: 'Eye checkups', color: 'text-[#16A34A]' },
              ].map((stat, idx) => (
                <motion.div
                  key={stat.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.15 + idx * 0.08 }}
                  className="relative w-[134px] sm:w-[142px] xl:w-[150px] aspect-[182/88] flex flex-col items-center justify-center hover:-translate-y-1 transition-transform duration-300"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 182 88"
                    className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
                  >
                    <defs>
                      <linearGradient id={`hero-cloud-fill-${stat.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EAF5FF" />
                        <stop offset="55%" stopColor="#D9ECFF" />
                        <stop offset="100%" stopColor="#C8E2FF" />
                      </linearGradient>
                      <filter id={`hero-cloud-shadow-${stat.id}`} x="-18%" y="-18%" width="136%" height="155%">
                        <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#1D4ED8" floodOpacity="0.14" />
                      </filter>
                    </defs>
                    <path
                      d="M 35,70 C 18,70 8,60 8,46 C 8,33 19,23 34,23 C 39,11 54,5 68,10 C 79,1 98,1 109,10 C 124,4 141,11 146,24 C 162,24 174,34 174,47 C 174,60 163,70 147,70 C 140,80 124,84 112,78 C 101,85 82,85 70,78 C 58,84 42,80 35,70 Z"
                      fill={`url(#hero-cloud-fill-${stat.id})`}
                      stroke="#93C5FD"
                      strokeWidth="1.2"
                      filter={`url(#hero-cloud-shadow-${stat.id})`}
                    />
                  </svg>
                  <span className={`relative z-10 font-display font-extrabold text-[17px] xl:text-[18.5px] leading-none ${stat.color}`}>
                    {stat.value}
                  </span>
                  <span className="relative z-10 text-[9.5px] xl:text-[10px] font-semibold text-slate-700 mt-1 whitespace-nowrap">
                    {stat.label}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right: Real club event photo collage */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-6 grid grid-cols-12 gap-3.5 sm:gap-4"
          >
            <div className="col-span-7 rounded-2xl overflow-hidden shadow-card border-4 border-white aspect-[4/5]">
              <img
                src={marathonImg}
                alt="NITJ Half Marathon organized by Aarogya Club"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4 pt-6">
              <div className="rounded-2xl overflow-hidden shadow-card border-4 border-white aspect-square">
                <img
                  src={campImg}
                  alt="Health checkup camp at NIT Jalandhar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden shadow-card border-4 border-white aspect-[4/3]">
                <img
                  src={workshopImg}
                  alt="Health awareness workshop by Aarogya Club"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Smooth gliding event photo ribbon */}
      <HomeGalleryReel />
    </section>
  );
};

export default Hero;
