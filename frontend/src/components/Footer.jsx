import { Link } from 'react-router-dom';
import Marquee from 'react-fast-marquee';
import { FaGoogleDrive, FaInstagram, FaWhatsapp } from 'react-icons/fa';
import { IoMailOutline } from 'react-icons/io5';
import aarogya from '../assets/aarogya.png';
import logo from '../assets/nitjlogo.png';
import thirdEyeLogo from '../assets/sponsors/third-eye-hospital.jpg';
import snackersLogo from '../assets/sponsors/the-snackers.jpg';
import rblBankLogo from '../assets/sponsors/rbl-bank.jpg';
import punjabKesariLogo from '../assets/sponsors/punjab-kesari.jpg';
import nhsHospitalLogo from '../assets/sponsors/nhs-hospital.jpg';
import stheticsLogo from '../assets/sponsors/dr-kumars-sthetics.jpg';
import Button from './Button';

const sponsors = [
  { name: 'Third Eye Hospital', src: thirdEyeLogo, imgClass: 'h-7 sm:h-8 w-auto' },
  { name: 'The Snackers', src: snackersLogo, imgClass: 'h-8 sm:h-9 w-auto rounded-md' },
  { name: 'RBL Bank', src: rblBankLogo, imgClass: 'h-10 sm:h-12 w-auto' },
  { name: 'Punjab Kesari', src: punjabKesariLogo, imgClass: 'h-8 sm:h-10 w-auto rounded-md' },
  { name: 'NHS Hospital', src: nhsHospitalLogo, imgClass: 'h-9 sm:h-10 w-auto' },
  { name: "Dr. Kumar's S-Thetics", src: stheticsLogo, imgClass: 'h-9 sm:h-11 w-auto' },
];

const Footer = () => {
  return (
    <footer className="bg-[#1E3A8A] text-white mt-8">
      {/* Thinner full-width scrolling sponsor ribbon aligned flush with the footer */}
      <div
        aria-label="Our Sponsors"
        className="w-full bg-white border-t border-slate-200/80 py-2.5 sm:py-3 overflow-hidden"
      >
        <div className="w-full flex flex-col sm:flex-row items-center gap-2 sm:gap-0">
          <span className="shrink-0 font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-[#1E3A8A] px-4 sm:px-6 lg:px-8 sm:border-r sm:border-slate-200 whitespace-nowrap">
            Our Past Event Sponsors
          </span>

          <div className="relative flex-1 min-w-0 w-full overflow-hidden">
            {/* Subtle edge fades */}
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-10 bg-gradient-to-r from-white to-transparent z-10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-10 bg-gradient-to-l from-white to-transparent z-10"
              aria-hidden="true"
            />

            <Marquee autoFill pauseOnHover speed={30} gradient={false}>
              {sponsors.map((sponsor, idx) => (
                <div
                  key={`${sponsor.name}-${idx}`}
                  title={sponsor.name}
                  className="mx-7 sm:mx-10 flex items-center justify-center shrink-0"
                >
                  <img
                    src={sponsor.src}
                    alt={sponsor.name}
                    loading="lazy"
                    decoding="async"
                    className={`${sponsor.imgClass} object-contain select-none`}
                  />
                </div>
              ))}
            </Marquee>
          </div>
        </div>
      </div>

      {/* Brand accent strip */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#E5A538] via-[#38BDF8] to-[#22C55E]" />

      {/* Join CTA */}
      <div className="border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-11 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Want to volunteer for our next health drive?
            </h2>
            <p className="text-blue-200 text-sm sm:text-base mt-1.5">
              Join Aarogya Club and be part of campus wellness at NIT Jalandhar.
            </p>
          </div>
          <Button
            buttonText="Join Aarogya Club"
            variant="gold"
            redirect="https://linktr.ee/aarogya_nitj"
            className="shrink-0 rounded-full px-6"
          />
        </div>
      </div>

      {/* Balanced Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-11 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-6 items-start">
        {/* Brand & Description */}
        <div className="sm:col-span-2 lg:col-span-5">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="bg-white rounded-xl p-1.5 flex items-center gap-2 shadow-sm">
              <img src={logo} alt="NIT Jalandhar" className="w-8 h-8 object-contain" />
              <img src={aarogya} alt="Aarogya Club" className="w-9 h-9 object-contain" />
            </div>
            <div>
              <p className="font-display font-bold text-lg text-white leading-tight">
                Aarogya Club
              </p>
              <p className="text-xs text-blue-200 mt-0.5">
                Dr. B. R. Ambedkar NIT Jalandhar
              </p>
            </div>
          </Link>
          <p className="mt-4 text-sm text-blue-100/85 max-w-sm leading-relaxed">
            Student-led health and wellness community organizing blood donation camps,
            checkups, workshops, and fitness drives across campus.
          </p>
        </div>

        {/* Quick Links */}
        <div className="lg:col-span-3 lg:justify-self-center">
          <h3 className="font-display font-bold text-sm text-[#FDE68A] tracking-wide uppercase mb-3.5">
            Explore
          </h3>
          <ul className="space-y-2.5 text-sm text-blue-100">
            <li>
              <Link to="/" className="inline-block hover:text-white hover:translate-x-0.5 transition-all">
                Home
              </Link>
            </li>
            <li>
              <Link to="/team" className="inline-block hover:text-white hover:translate-x-0.5 transition-all">
                Teams
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="inline-block hover:text-white hover:translate-x-0.5 transition-all">
                Gallery
              </Link>
            </li>
            <li>
              <Link to="/alumni" className="inline-block hover:text-white hover:translate-x-0.5 transition-all">
                Alumni Connect
              </Link>
            </li>
          </ul>
        </div>

        {/* Reach Us (right-aligned to match CTA button & bottom bar) */}
        <div className="lg:col-span-4 lg:justify-self-end lg:text-right">
          <h3 className="font-display font-bold text-sm text-[#FDE68A] tracking-wide uppercase mb-3.5">
            Connect
          </h3>
          <div className="flex items-center lg:justify-end gap-2.5">
            <a
              href="https://www.instagram.com/aarogya_nitj/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="w-10 h-10 rounded-xl bg-white text-[#E4405F] flex items-center justify-center hover:-translate-y-0.5 transition-transform shadow-sm"
            >
              <FaInstagram size={19} />
            </a>
            <a
              href="mailto:aarogyaclub@nitj.ac.in"
              aria-label="Email"
              title="Email"
              className="w-10 h-10 rounded-xl bg-white text-[#EA4335] flex items-center justify-center hover:-translate-y-0.5 transition-transform shadow-sm"
            >
              <IoMailOutline size={21} />
            </a>
            <a
              href="https://chat.whatsapp.com/IkzxkkqbSLPDLmw6SJC0ws?s=cl&p=a&ilr=1"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
              className="w-10 h-10 rounded-xl bg-white text-[#25D366] flex items-center justify-center hover:-translate-y-0.5 transition-transform shadow-sm"
            >
              <FaWhatsapp size={19} />
            </a>
            <a
              href="https://drive.google.com/drive/folders/1GRgUUkq7AJ3qC8rDfWL_FMFKWR6D4F03"
              target="_blank"
              rel="noreferrer"
              aria-label="Open Aarogya Google Drive"
              title="Google Drive"
              className="w-10 h-10 rounded-xl bg-white text-[#4285F4] flex items-center justify-center hover:-translate-y-0.5 transition-transform shadow-sm"
            >
              <FaGoogleDrive size={18} />
            </a>
          </div>
          <a
            href="mailto:aarogyaclub@nitj.ac.in"
            className="inline-block mt-3.5 text-sm font-medium text-blue-100 hover:text-white hover:underline transition-colors"
          >
            aarogyaclub@nitj.ac.in
          </a>
          <p className="mt-1 text-xs text-blue-200/80">
            G.T. Road, Amritsar Bypass, Jalandhar – 144008
          </p>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="bg-[#172D6B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-blue-200">
          <p>© {new Date().getFullYear()} Aarogya Club, NIT Jalandhar. All rights reserved.</p>
          <p className="tracking-wide">Health · Wellness · Community</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
