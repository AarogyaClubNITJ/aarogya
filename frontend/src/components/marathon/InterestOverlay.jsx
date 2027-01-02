import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';

const CLUB_EMAIL = 'aarogyaclub@nitj.ac.in';

/**
 * Minimal light-editorial interest sheet — no invented event details,
 * strictly honest email notification workflow.
 */
const InterestOverlay = ({ open, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const subject = encodeURIComponent(
      'Interest: NIT Jalandhar Half Marathon (February 2027)'
    );
    const body = encodeURIComponent(
      `Hello Aarogya Club Team,\n\nI would like to register my interest for the upcoming NIT Jalandhar Half Marathon (10 KM, coming February 2027).\n\nName: ${
        cleanName || '-'
      }\nEmail: ${cleanEmail || '-'}\n\nPlease notify me once the date and official registration open.\n`
    );
    window.location.href = `mailto:${CLUB_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CLUB_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hm-interest-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#101C35]/40 p-5 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg border border-[#19378C]/15 bg-white p-7 sm:p-10 text-[#182230] shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close interest panel"
              className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center text-slate-500 transition-colors hover:text-[#101C35] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#19378C]"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="text-[11px] font-normal uppercase tracking-[0.24em] text-[#19378C]">
              Coming February 2027
            </p>
            <h3
              id="hm-interest-title"
              className="hm-display mt-3 text-3xl sm:text-4xl uppercase leading-[1.02] tracking-[0.01em] text-[#101C35]"
            >
              Register Your Interest
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Date is not yet confirmed. Share your details below to open an
              interest note to Aarogya Club, NIT Jalandhar. Official
              registration details will be announced once finalized.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div>
                <label
                  htmlFor="hm-interest-name"
                  className="block text-[11px] font-normal uppercase tracking-[0.2em] text-slate-600"
                >
                  Your Name
                </label>
                <input
                  id="hm-interest-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-2 w-full border-b border-[#19378C]/25 bg-transparent pb-2.5 text-base text-[#182230] placeholder:text-slate-400 focus:border-[#19378C] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="hm-interest-email"
                  className="block text-[11px] font-normal uppercase tracking-[0.2em] text-slate-600"
                >
                  Email Address
                </label>
                <input
                  id="hm-interest-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-2 w-full border-b border-[#19378C]/25 bg-transparent pb-2.5 text-base text-[#182230] placeholder:text-slate-400 focus:border-[#19378C] focus:outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center gap-2.5 bg-[#19378C] px-6 py-4 text-xs font-medium uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#17399D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#19378C]"
              >
                <span>Notify Me via Email</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#19378C]/15 pt-5 text-xs text-slate-600">
              <span>{CLUB_EMAIL}</span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 uppercase tracking-[0.16em] text-[#19378C] transition-colors hover:text-[#101C35]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#159B62]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default InterestOverlay;
