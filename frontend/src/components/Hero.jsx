import { Link } from 'react-router-dom';
import { IconArrowRight, IconArrowUpRight } from '@tabler/icons-react';
import aarogyahindi from '../assets/aarogyahindi.webp';
import marathonImg from '../assets/whatwedo/marathon.webp';
import campImg from '../assets/whatwedo/healthcamp.webp';
import workshopImg from '../assets/whatwedo/healthworkshop.webp';
import HomeGalleryReel from './HomeGalleryReel';
import HangingStethoscope from './HangingStethoscope';

const metrics = [
  { id: 'marathon', value: '500+', label: 'Marathon runners', accent: 'text-[#17399D]' },
  { id: 'donors', value: '250+', label: 'Blood donors', accent: 'text-[#E11D48]' },
  { id: 'eye', value: '200+', label: 'Eye checkups', accent: 'text-[#159957]' },
];

const CLOUD_PATH =
  'M 42,102 C 18,102 4,87 4,70 C 4,53 16,40 34,38 C 38,24 52,14 69,16 C 79,6 96,3 111,10 C 127,4 146,11 154,26 C 168,26 179,34 183,46 C 199,49 208,61 206,75 C 204,91 189,102 170,102 Z';

const CloudStatBadge = ({ id, value, label, accent }) => {
  const gradId = `hero-cloud-grad-${id}`;
  return (
    <div className="cloud-stat relative w-full max-w-[168px] mx-auto aspect-[212/110] flex items-center justify-center select-none">
      <svg
        aria-hidden="true"
        viewBox="0 0 212 110"
        className="absolute inset-0 w-full h-full overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F2F8FF" />
            <stop offset="55%" stopColor="#E6F1FF" />
            <stop offset="100%" stopColor="#D8E9FF" />
          </linearGradient>
        </defs>
        <path
          d={CLOUD_PATH}
          fill={`url(#${gradId})`}
          stroke="#98C1FE"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>

      <div className="relative z-10 flex flex-col items-center justify-center text-center px-2 pt-3">
        <p className={`text-[17px] sm:text-[23px] font-extrabold leading-none tracking-tight ${accent}`}>
          {value}
        </p>
        <p className="mt-1 sm:mt-1.5 text-[8.5px] sm:text-[11px] font-bold text-[#182230] leading-tight whitespace-nowrap">
          {label}
        </p>
      </div>
    </div>
  );
};

const Hero = () => {
  return (
    <section id="home" className="flex flex-col justify-between bg-white">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left */}
          <div className="lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left">
            <img
              src={aarogyahindi}
              alt="Aarogya"
              className="w-24 sm:w-28 h-auto object-contain mb-3"
            />

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] xl:text-[62px] font-bold text-[#19378C] leading-[1.06] tracking-tight">
              Aarogya <HangingStethoscope>Club</HangingStethoscope>
            </h1>
            {/* Purposeful ECG waveform divider under hero title */}
            <svg
              aria-hidden="true"
              viewBox="0 0 180 28"
              className="mt-3.5 h-6 w-36 sm:w-44 text-[#159957]"
              fill="none"
            >
              <path
                d="M2 14h52l7-8 7 16 8-20 8 24 7-14 6 2h81"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <p className="mt-5 text-lg font-semibold text-[#159957]">
              A step towards a healthier you.
            </p>

            <p className="mt-3 text-[#667085] text-sm sm:text-base leading-relaxed max-w-lg">
              The student-led health and wellness community of Dr B R Ambedkar NIT Jalandhar —
              bringing together blood donation drives, free health checkups, marathons, and
              everyday wellness on campus.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <Link
                to="/alumni"
                className="inline-flex items-center gap-2 rounded-full bg-[#17399D] px-6 py-3 text-sm font-semibold text-white shadow-soft hover:bg-[#19378C] hover:-translate-y-0.5 transition-all duration-300"
              >
                Alumni Connect
                <IconArrowUpRight size={16} />
              </Link>

              <Link
                to="/team"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#19378C]/20 bg-white px-6 py-2.5 text-sm font-semibold text-[#19378C] hover:border-[#17399D] hover:bg-[#17399D]/5 hover:-translate-y-0.5 transition-all duration-300"
              >
                Meet Our Team
                <IconArrowRight size={15} />
              </Link>
            </div>

            {/* Cloud stat badges matching reference design */}
            <div className="mt-9 w-full max-w-[540px] grid grid-cols-3 gap-1.5 sm:gap-4 items-center justify-items-center">
              {metrics.map((item) => (
                <CloudStatBadge
                  key={item.id}
                  id={item.id}
                  value={item.value}
                  label={item.label}
                  accent={item.accent}
                />
              ))}
            </div>
          </div>

          {/* Right: Authentic club event photographs */}
          <div className="lg:col-span-6 w-full max-w-xl mx-auto lg:max-w-none grid grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
            <div className="col-span-7 rounded-[28px] overflow-hidden border border-[#19378C]/10 bg-[#F4F7FF] shadow-card aspect-[4/5]">
              <img
                src={marathonImg}
                alt="NITJ Half Marathon organized by Aarogya Club"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="col-span-5 flex flex-col gap-3.5 sm:gap-4 justify-between">
              <div className="flex-1 rounded-[24px] overflow-hidden border border-[#19378C]/10 bg-[#F4F7FF] shadow-soft aspect-[4/3]">
                <img
                  src={campImg}
                  alt="Health checkup camp at NIT Jalandhar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 rounded-[24px] overflow-hidden border border-[#19378C]/10 bg-[#F4F7FF] shadow-soft aspect-[4/3]">
                <img
                  src={workshopImg}
                  alt="Health awareness workshop by Aarogya Club"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <HomeGalleryReel />
    </section>
  );
};

export default Hero;
