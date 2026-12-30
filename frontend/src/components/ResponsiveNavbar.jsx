import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { FaGoogleDrive, FaInstagram, FaWhatsapp } from 'react-icons/fa';
import { IoMailOutline } from 'react-icons/io5';
import Button from './Button';
import aarogya from '../assets/aarogya.png';
import logo from '../assets/nitjlogo.png';

const mobileLinks = [
  { name: 'Home', link: '/' },
  { name: 'Teams', link: '/team' },
  { name: 'Gallery', link: '/gallery' },
  { name: 'Alumni Connect', link: '/alumni' },
  // Temporarily hidden - uncomment to re-enable Quiz and Blood Bank
  // { name: "Quiz", link: "/quiz" },
  // { name: "Blood Bank", link: "/bloodbank" },
];

const ResponsiveNavbar = ({ open, setOpen }) => {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleLinkClick = () => setOpen(false);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 z-50"
            onClick={handleLinkClick}
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 h-screen w-[78%] max-w-xs bg-white z-50 shadow-2xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="h-1 w-full bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A] rounded-full mb-5" />
              <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <img src={logo} alt="NIT Jalandhar Logo" className="w-8 h-8 object-contain" />
                  <img src={aarogya} alt="Aarogya Logo" className="w-10 h-10 object-contain" />
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600"
                >
                  <X size={18} />
                </button>
              </div>

              <ul className="flex flex-col gap-1.5 mt-5">
                {mobileLinks.map((item) => (
                  <li key={item.name}>
                    <NavLink
                      to={item.link}
                      end={item.link === '/'}
                      onClick={handleLinkClick}
                      className={({ isActive }) =>
                        `block px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`
                      }
                    >
                      {item.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-5 border-t border-slate-100 space-y-4">
              <div className="flex items-center justify-center gap-3">
                <a
                  href="https://www.instagram.com/aarogya_nitj/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-lg bg-[#E4405F]/10 flex items-center justify-center text-[#E4405F]"
                >
                  <FaInstagram size={18} />
                </a>
                <a
                  href="mailto:aarogyaclub@nitj.ac.in"
                  aria-label="Email"
                  className="w-10 h-10 rounded-lg bg-[#EA4335]/10 flex items-center justify-center text-[#EA4335]"
                >
                  <IoMailOutline size={20} />
                </a>
                <a
                  href="https://chat.whatsapp.com/IkzxkkqbSLPDLmw6SJC0ws?s=cl&p=a&ilr=1"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp"
                  className="w-10 h-10 rounded-lg bg-[#25D366]/10 flex items-center justify-center text-[#25D366]"
                >
                  <FaWhatsapp size={18} />
                </a>
                <a
                  href="https://drive.google.com/drive/folders/1GRgUUkq7AJ3qC8rDfWL_FMFKWR6D4F03"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open Aarogya Google Drive"
                  title="Google Drive"
                  className="w-10 h-10 rounded-lg bg-[#4285F4]/10 flex items-center justify-center text-[#4285F4]"
                >
                  <FaGoogleDrive size={17} />
                </a>
              </div>

              <Button
                buttonText="Join Group"
                variant="green"
                redirect="https://chat.whatsapp.com/IkzxkkqbSLPDLmw6SJC0ws?s=cl&p=a&ilr=1"
                className="w-full"
              />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default ResponsiveNavbar;
