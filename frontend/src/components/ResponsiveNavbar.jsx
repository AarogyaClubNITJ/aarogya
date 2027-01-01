import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import {
  IconArrowUpRight,
  IconBrandGoogleDrive,
  IconBrandInstagram,
  IconBrandWhatsapp,
  IconMail,
  IconX,
} from '@tabler/icons-react';

const mobileLinks = [
  { name: 'Home', link: '/' },
  { name: 'Teams', link: '/team' },
  { name: 'Gallery', link: '/gallery' },
  { name: 'Alumni Connect', link: '/alumni' },
  // Temporarily hidden - uncomment to re-enable Quiz and Blood Bank
  // { name: "Quiz", link: "/quiz" },
  // { name: "Blood Bank", link: "/bloodbank" },
];

const socialLinks = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/aarogya_nitj/',
    icon: IconBrandInstagram,
    external: true,
  },
  {
    name: 'Email',
    href: 'mailto:aarogyaclub@nitj.ac.in',
    icon: IconMail,
    external: false,
  },
  {
    name: 'WhatsApp',
    href: 'https://chat.whatsapp.com/IkzxkkqbSLPDLmw6SJC0ws?s=cl&p=a&ilr=1',
    icon: IconBrandWhatsapp,
    external: true,
  },
  {
    name: 'Google Drive',
    href: 'https://drive.google.com/drive/folders/1GRgUUkq7AJ3qC8rDfWL_FMFKWR6D4F03',
    icon: IconBrandGoogleDrive,
    external: true,
  },
];

const ResponsiveNavbar = ({ open, setOpen }) => {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, setOpen]);

  const handleLinkClick = () => setOpen(false);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#172B45]/45 md:hidden"
            onClick={handleLinkClick}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 z-50 flex h-[100dvh] w-[80%] max-w-[300px] flex-col overflow-y-auto border-l border-[#E5EAF0] bg-white shadow-xl md:hidden"
          >
            <div className="h-1 w-full shrink-0 bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]" />

            <div className="flex flex-col px-5 py-5">
              {/* Brand Name Header (without duplicate navbar logos) */}
              <div className="flex items-center justify-between border-b border-[#E5EAF0] pb-4">
                <div>
                  <p className="text-[22px] font-semibold leading-none tracking-tight text-[#12345A]">
                    Aarogya
                  </p>
                  <p className="mt-1 text-[12px] font-normal text-[#718096]">
                    NIT Jalandhar
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#E5EAF0] bg-white text-[#172B45] transition-colors hover:border-[#12345A] hover:text-[#12345A]"
                >
                  <IconX size={18} stroke={1.9} />
                </button>
              </div>

              {/* Menu Links */}
              <nav aria-label="Mobile Navigation" className="mt-4">
                <ul className="flex flex-col gap-1">
                  {mobileLinks.map((item) => (
                    <li key={item.name}>
                      <NavLink
                        to={item.link}
                        end={item.link === '/'}
                        onClick={handleLinkClick}
                        className={({ isActive }) =>
                          `block rounded-[6px] px-3.5 py-2.5 text-[15px] transition-colors ${
                            isActive
                              ? 'border-l-2 border-[#12345A] bg-[#F7F9FC] font-semibold text-[#12345A]'
                              : 'font-medium text-[#172B45] hover:bg-[#F7F9FC] hover:text-[#12345A]'
                          }`
                        }
                      >
                        {item.name}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Social Links */}
              <div className="mt-5 border-t border-[#E5EAF0] pt-5">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#718096]">
                  Connect With Us
                </p>
                <div className="mt-3 flex items-center gap-3">
                  {socialLinks.map((social) => {
                    const SocialIcon = social.icon;
                    return (
                      <a
                        key={social.name}
                        href={social.href}
                        target={social.external ? '_blank' : undefined}
                        rel={social.external ? 'noreferrer' : undefined}
                        aria-label={social.name}
                        title={social.name}
                        className="inline-flex h-9 w-9 items-center justify-center text-black transition-opacity hover:opacity-70"
                      >
                        <SocialIcon size={20} stroke={1.8} />
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* Join Page Button */}
              <div className="mt-5 border-t border-[#E5EAF0] pt-5">
                <a
                  href="/links"
                  onClick={handleLinkClick}
                  className="inline-flex min-h-[40px] w-fit items-center gap-1.5 rounded-[6px] bg-[#16A34A] px-5 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[#15803D]"
                >
                  <span>Join Us</span>
                  <IconArrowUpRight size={16} stroke={2} aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default ResponsiveNavbar;
