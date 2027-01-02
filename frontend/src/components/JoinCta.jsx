import { Link } from 'react-router-dom';
import { IconArrowRight } from '@tabler/icons-react';
import volunteerImg from '../assets/whatwedo/marathon.webp';

const JoinCta = () => {
  return (
    <section className="w-full bg-[#EEF3FF] border-t border-[#19378C]/10 py-14 sm:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col items-center text-center lg:items-start lg:text-left">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#19378C] leading-[1.12] tracking-tight">
              Be Part of a Healthier Campus.
            </h2>
            <p className="mt-4 text-[#475569] text-base sm:text-lg leading-relaxed max-w-lg">
              Join Aarogya and contribute to building a healthier, more active and supportive
              NIT Jalandhar community.
            </p>
            <Link
              to="/links"
              className="group mt-7 inline-flex items-center gap-2 rounded-full bg-[#17399D] px-7 py-3.5 text-sm sm:text-[15px] font-semibold text-white shadow-card hover:bg-[#19378C] hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#17399D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#EEF3FF]"
            >
              <span>Join Aarogya Club</span>
              <IconArrowRight
                size={18}
                className="transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="lg:col-span-6 w-full max-w-xl mx-auto lg:max-w-none">
            <div className="rounded-[28px] overflow-hidden border border-[#19378C]/10 bg-white shadow-card aspect-[16/10]">
              <img
                src={volunteerImg}
                alt="Students and volunteers participating in the NITJ Half Marathon organized by Aarogya Club"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-[center_42%]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default JoinCta;
