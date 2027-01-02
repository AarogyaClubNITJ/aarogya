import Marquee from 'react-fast-marquee';
import thirdEyeLogo from '../assets/sponsors/third-eye-hospital.webp';
import snackersLogo from '../assets/sponsors/the-snackers.webp';
import rblBankLogo from '../assets/sponsors/rbl-bank.webp';
import punjabKesariLogo from '../assets/sponsors/punjab-kesari.webp';
import nhsHospitalLogo from '../assets/sponsors/nhs-hospital.webp';
import stheticsLogo from '../assets/sponsors/dr-kumars-sthetics.webp';

const sponsors = [
  { name: 'Third Eye Hospital', src: thirdEyeLogo },
  { name: 'The Snackers', src: snackersLogo },
  { name: 'RBL Bank', src: rblBankLogo },
  { name: 'Punjab Kesari', src: punjabKesariLogo },
  { name: 'NHS Hospital', src: nhsHospitalLogo },
  { name: "Dr. Kumar's S-Thetics", src: stheticsLogo },
];

const PastSponsors = () => {
  return (
    <section
      aria-label="Trusted by our event partners"
      className="w-full bg-white border-t border-[#E5EAF0] py-7 sm:py-9 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-5 sm:mb-6 flex items-center gap-4 sm:gap-6">
        <span className="h-px flex-1 bg-[#E5EAF0]" aria-hidden="true" />
        <p className="shrink-0 text-center text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-[#19378C]">
          Trusted by Our Event Partners
        </p>
        <span className="h-px flex-1 bg-[#E5EAF0]" aria-hidden="true" />
      </div>

      <div className="relative w-full overflow-hidden">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-white to-transparent z-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-white to-transparent z-10"
          aria-hidden="true"
        />

        <Marquee autoFill pauseOnHover speed={30} gradient={false}>
          {sponsors.map((sponsor, idx) => (
            <div
              key={`${sponsor.name}-${idx}`}
              title={sponsor.name}
              className="mx-5 sm:mx-8 flex h-[60px] w-[148px] sm:h-[68px] sm:w-[172px] shrink-0 items-center justify-center rounded-2xl bg-white px-3"
            >
              <img
                src={sponsor.src}
                alt={sponsor.name}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain select-none"
              />
            </div>
          ))}
        </Marquee>
      </div>
    </section>
  );
};

export default PastSponsors;
