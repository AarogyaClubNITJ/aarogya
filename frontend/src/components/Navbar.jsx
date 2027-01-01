import { useState, useEffect } from 'react';
import aarogya from '../assets/aarogya.png';
import logo from '../assets/nitjlogo.png';
import Button from './Button';
import { Menu } from 'lucide-react';
import { FaGoogleDrive, FaInstagram, FaWhatsapp } from 'react-icons/fa';
import { IoMailOutline } from 'react-icons/io5';
import ResponsiveNavbar from './ResponsiveNavbar';
import { Link, NavLink } from 'react-router-dom';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/team', label: 'Teams' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/alumni', label: 'Alumni Connect' },
  // Temporarily hidden - uncomment to re-enable Quiz and Blood Bank
  // { to: '/quiz', label: 'Quiz' },
  // { to: '/bloodbank', label: 'Blood Bank' },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full bg-white transition-shadow duration-200 border-b ${
          scrolled ? 'border-slate-200 shadow-sm' : 'border-slate-100'
        }`}
      >
        {/* Subtle brand color bar */}
        <div className="h-1 w-full bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img src={logo} alt="NIT Jalandhar logo" className="w-11 h-11 object-contain" />
            <img src={aarogya} alt="Aarogya Club logo" className="w-14 h-14 object-contain" />
            <div className="hidden xl:flex flex-col leading-tight pl-0.5">
              <span className="font-display font-extrabold text-lg text-[#1E3A8A]">
                Aarogya Club
              </span>
              <span className="text-xs font-medium text-slate-500">
                NIT Jalandhar
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-3"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative inline-flex items-center justify-center px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap border transition-all duration-200 hover:-translate-y-0.5 overflow-hidden ${
                    isActive
                      ? 'border-blue-400/70 text-white shadow-[0_5px_14px_-5px_rgba(37,99,235,0.45)] [background:linear-gradient(90deg,#EC4865_0%,#EC4865_50%,#3B82F6_50%,#3B82F6_100%)]'
                      : 'border-slate-200 text-slate-800 hover:border-blue-300/80 hover:text-slate-900 hover:shadow-sm [background:linear-gradient(90deg,#FDE2E7_0%,#FDE2E7_50%,#DBEAFE_50%,#DBEAFE_100%)] hover:[background:linear-gradient(90deg,#F8B4C2_0%,#F8B4C2_50%,#93C5FD_50%,#93C5FD_100%)]'
                  }`
                }
              >
                {/* Soft subtle sheen */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 top-0.5 h-[38%] rounded-full bg-white/35"
                />
                <span className="relative">
                  {link.label}
                </span>
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden lg:flex items-center gap-1">
              <a
                href="https://www.instagram.com/aarogya_nitj/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#E4405F] hover:bg-[#E4405F]/10 transition-colors"
              >
                <FaInstagram size={19} />
              </a>
              <a
                href="mailto:aarogyaclub@nitj.ac.in"
                aria-label="Email"
                title="Email"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#EA4335] hover:bg-[#EA4335]/10 transition-colors"
              >
                <IoMailOutline size={20} />
              </a>
              <a
                href="https://chat.whatsapp.com/IkzxkkqbSLPDLmw6SJC0ws?s=cl&p=a&ilr=1"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                title="WhatsApp"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#25D366] hover:bg-[#25D366]/10 transition-colors"
              >
                <FaWhatsapp size={19} />
              </a>
              <a
                href="https://drive.google.com/drive/folders/1GRgUUkq7AJ3qC8rDfWL_FMFKWR6D4F03"
                target="_blank"
                rel="noreferrer"
                aria-label="Open Aarogya Google Drive"
                title="Google Drive"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#4285F4] hover:bg-[#4285F4]/10 transition-colors"
              >
                <FaGoogleDrive size={18} />
              </a>
            </div>

            <div className="hidden sm:block">
              <Button
                buttonText="Join Us"
                variant="green"
                redirect="https://linktr.ee/aarogya_nitj"
                className="min-h-[38px] px-5 py-1.5 text-sm rounded-full"
              />
            </div>

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label="Open menu"
              className="md:hidden w-10 h-10 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50"
            >
              <Menu size={21} />
            </button>
          </div>
        </div>
      </header>

      <ResponsiveNavbar open={open} setOpen={setOpen} />
    </>
  );
};

export default Navbar;
