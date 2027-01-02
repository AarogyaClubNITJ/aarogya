import { Link } from 'react-router-dom';
import {
  IconBrandInstagram,
  IconBrandWhatsapp,
  IconMail,
  IconMapPin,
} from '@tabler/icons-react';
import aarogya from '../assets/aarogya.webp';
import logo from '../assets/nitjlogo.webp';

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'Our Initiatives', to: '/#goals', isHash: true },
  { label: 'Events', to: '/#events', isHash: true },
  { label: 'Teams', to: '/team' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Alumni Connect', to: '/alumni' },
];

const Footer = () => {
  return (
    <footer className="relative bg-[#19378C] text-white">
      {/* Seamless green top border with centered healthcare pulse — zero seam over any background */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-[11px] inset-x-0 flex items-center"
      >
        <span className="h-[2px] flex-1 bg-[#16A34A]" />
        <svg
          viewBox="0 0 88 22"
          className="h-[22px] w-[88px] shrink-0 text-[#16A34A]"
          fill="none"
        >
          <path
            d="M0 11h18l5-6 6 12 6-15 6 18 5-12 4 3h38"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="h-[2px] flex-1 bg-[#16A34A]" />
      </div>

      {/* Compact 3-Column Footer Grid */}
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-9 sm:py-10 grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-10 items-start text-center md:text-left">
        {/* Column 1 – Club Identity */}
        <div className="flex flex-col items-center md:items-start">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="bg-white rounded-2xl p-1.5 flex items-center gap-1.5 shadow-sm shrink-0">
              <img src={logo} alt="NIT Jalandhar logo" className="w-9 h-9 object-contain" />
              <img src={aarogya} alt="Aarogya Club logo" className="w-10 h-10 object-contain" />
            </div>
            <div className="text-left">
              <p className="font-display font-bold text-lg text-white leading-tight">
                Aarogya Club
              </p>
              <p className="text-xs font-medium text-blue-200 mt-0.5">
                NIT Jalandhar
              </p>
            </div>
          </Link>

          <p className="mt-3.5 text-sm text-blue-100/85 max-w-[290px] leading-relaxed">
            Student-led health and wellness community organizing blood donation drives,
            checkups, workshops, and fitness events on campus.
          </p>
        </div>

        {/* Column 2 – Quick Navigation */}
        <div className="w-full border-t border-white/10 pt-7 md:border-t-0 md:pt-0 flex flex-col items-center md:items-start md:w-auto md:justify-self-center">
          <h3 className="font-display font-bold text-xs uppercase tracking-[0.18em] text-[#FDE68A]">
            Quick Navigation
          </h3>
          <span className="mt-2 h-[2px] w-8 rounded-full bg-[#16A34A]" aria-hidden="true" />

          <ul className="mt-4 w-full max-w-[300px] grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-blue-100 text-center md:w-auto md:max-w-none md:gap-x-8 md:text-left">
            {quickLinks.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  onClick={() => {
                    if (!item.isHash) {
                      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                    }
                  }}
                  className="inline-block hover:text-white md:hover:translate-x-0.5 transition-all"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3 – Connect With Us */}
        <div className="w-full border-t border-white/10 pt-7 md:border-t-0 md:pt-0 flex flex-col items-center md:items-start md:w-auto md:justify-self-end">
          <h3 className="font-display font-bold text-xs uppercase tracking-[0.18em] text-[#FDE68A]">
            Connect With Us
          </h3>
          <span className="mt-2 h-[2px] w-8 rounded-full bg-[#16A34A]" aria-hidden="true" />

          <div className="mt-4 flex items-center justify-center md:justify-start gap-3">
            <a
              href="https://www.instagram.com/aarogya_nitj/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 hover:-translate-y-0.5 transition-all"
            >
              <IconBrandInstagram size={21} />
            </a>
            <a
              href="mailto:aarogyaclub@nitj.ac.in"
              aria-label="Email"
              title="Email"
              className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 hover:-translate-y-0.5 transition-all"
            >
              <IconMail size={21} />
            </a>
            <a
              href="https://chat.whatsapp.com/IkzxkkqbSLPDLmw6SJC0ws?s=cl&p=a&ilr=1"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              title="WhatsApp"
              className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 hover:-translate-y-0.5 transition-all"
            >
              <IconBrandWhatsapp size={21} />
            </a>
          </div>

          <div className="mt-4 flex flex-col items-center md:items-start gap-2.5 text-sm text-blue-100">
            <a
              href="mailto:aarogyaclub@nitj.ac.in"
              className="inline-flex items-center gap-2 hover:text-white transition-colors"
            >
              <IconMail size={16} className="text-blue-200 shrink-0" aria-hidden="true" />
              <span>aarogyaclub@nitj.ac.in</span>
            </a>
            <p className="inline-flex items-start justify-center md:justify-start gap-1.5 text-xs text-blue-200/90 leading-relaxed text-center md:text-left">
              <IconMapPin size={15} className="text-blue-200 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                G.T. Road, Amritsar Bypass,
                <br className="hidden md:inline" /> Jalandhar – 144008
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="bg-[#17399D]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-blue-100 text-center">
          <p>© {new Date().getFullYear()} Aarogya Club, NIT Jalandhar. All rights reserved.</p>
          <p className="tracking-wide">Health · Wellness · Community</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
