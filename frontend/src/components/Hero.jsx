import { Link } from 'react-router-dom';
import { IconArrowRight, IconArrowUpRight } from '@tabler/icons-react';
import aarogyahindi from '../assets/aarogyahindi.png';
import marathonImg from '../assets/whatwedo/marathon.webp';
import campImg from '../assets/whatwedo/healthcamp.jpg';
import workshopImg from '../assets/whatwedo/healthworkshop.jpeg';
import HomeGalleryReel from './HomeGalleryReel';
import HangingStethoscope from './HangingStethoscope';

const metrics = [
  { id: 'marathon', value: '500+', label: 'Marathon runners', accent: 'text-[#173B70]' },
  { id: 'donors', value: '250+', label: 'Blood donors', accent: 'text-[#159957]' },
  { id: 'eye', value: '200+', label: 'Eye checkups', accent: 'text-[#173B70]' },
];

const Hero = () => {
  return (
    <section id="home" className="flex flex-col justify-between bg-white">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <img
              src={aarogyahindi}
              alt="Aarogya"
              className="w-24 sm:w-28 h-auto object-contain mb-3"
            />

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] xl:text-[62px] font-bold text-[#173B70] leading-[1.06] tracking-tight">
              Aarogya <HangingStethoscope>Club</HangingStethoscope>
            </h1>
            <div className="h-[3px] w-16 bg-[#159957] mt-4" />

            <p className="mt-5 text-lg font-semibold text-[#159957]">
              A step towards a healthier you.
            </p>

            <p className="mt-3 text-[#667085] text-base leading-relaxed max-w-lg">
              The student-led health and wellness community of Dr B R Ambedkar NIT Jalandhar —
              bringing together blood donation drives, free health checkups, marathons, and
              everyday wellness on campus.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/alumni"
                className="inline-flex items-center gap-2 rounded-[6px] bg-[#173B70] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#122F5B] transition-colors"
              >
                Alumni Connect
                <IconArrowUpRight size={16} />
              </Link>

              <Link
                to="/team"
                className="inline-flex items-center gap-2 rounded-[6px] border border-[#E5E7EB] bg-white px-5 py-2.5 text-sm font-medium text-[#182230] hover:border-[#173B70] hover:text-[#173B70] transition-colors"
              >
                Meet Our Team
                <IconArrowRight size={15} />
              </Link>
            </div>

            {/* Institutional metrics bar */}
            <div className="mt-8 w-full max-w-md grid grid-cols-3 border border-[#E5E7EB] bg-[#F7F9F8] rounded-[10px] divide-x divide-[#E5E7EB]">
              {metrics.map((item) => (
                <div key={item.id} className="px-3.5 sm:px-4 py-3.5">
                  <p className={`text-lg sm:text-xl font-bold leading-none ${item.accent}`}>
                    {item.value}
                  </p>
                  <p className="text-[11px] sm:text-xs font-medium text-[#667085] mt-1.5 leading-snug">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Authentic club event photographs */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-stretch">
            <div className="col-span-7 rounded-[8px] overflow-hidden border border-[#E5E7EB] bg-[#F7F9F8] aspect-[4/5]">
              <img
                src={marathonImg}
                alt="NITJ Half Marathon organized by Aarogya Club"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="col-span-5 flex flex-col gap-4 justify-between">
              <div className="flex-1 rounded-[8px] overflow-hidden border border-[#E5E7EB] bg-[#F7F9F8] aspect-[4/3]">
                <img
                  src={campImg}
                  alt="Health checkup camp at NIT Jalandhar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 rounded-[8px] overflow-hidden border border-[#E5E7EB] bg-[#F7F9F8] aspect-[4/3]">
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
