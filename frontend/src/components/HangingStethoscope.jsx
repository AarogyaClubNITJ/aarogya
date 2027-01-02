import { motion } from 'motion/react';

/**
 * Realistic Littmann-style stethoscope threaded cleanly through the hole of the letter "b"
 * in "Club". The tube passes BEHIND the top rim of "b", emerges through the open center
 * of the hole, and wraps IN FRONT of the bottom rim before hanging down beside the text.
 *
 * Sized and anchored in `em` units relative to the heading font size so it stays locked
 * inside the bowl of "b" across every responsive breakpoint.
 */
const HangingStethoscope = ({ children }) => {
  const sharedClass =
    'hidden sm:block pointer-events-none select-none absolute left-[calc(100%-0.42em)] top-[0.04em] w-[1.08em] h-auto overflow-visible';

  return (
    <span className="relative inline-block">
      {/* BACK LAYER (z-0): continuous left strand threading behind the top rim of "b" and casting soft shadow */}
      <svg aria-hidden="true" viewBox="-36 -30 120 268" className={`${sharedClass} z-0`}>
        <defs>
          <linearGradient id="steth-tube-back" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0B1324" />
            <stop offset="30%" stopColor="#1E3050" />
            <stop offset="52%" stopColor="#2D4670" />
            <stop offset="76%" stopColor="#142138" />
            <stop offset="100%" stopColor="#070C17" />
          </linearGradient>
          <filter id="steth-drop-back" x="-40%" y="-15%" width="190%" height="150%">
            <feDropShadow dx="3" dy="8" stdDeviation="5.5" floodColor="#19378C" floodOpacity="0.14" />
          </filter>
        </defs>
        <g filter="url(#steth-drop-back)">
          {/* Unbroken left strand from horizontal crest down behind "b" into the Y-collar */}
          <path
            d="M 2.5,-15.8 C -16,-14 -22,4 -22,36 C -22,52 -19,63 -14,72 L -11,81"
            fill="none"
            stroke="#0B1324"
            strokeWidth="10.0"
            strokeLinecap="butt"
          />
          <path
            d="M 2.5,-15.8 C -16,-14 -22,4 -22,36 C -22,52 -19,63 -14,72 L -11,81"
            fill="none"
            stroke="url(#steth-tube-back)"
            strokeWidth="8.6"
            strokeLinecap="butt"
          />
          <path
            d="M 2.5,-17.4 C -15,-15.2 -23.4,4 -23.4,36 C -23.4,51 -20.5,62 -15.5,72"
            fill="none"
            stroke="#A5C0EA"
            strokeOpacity="0.3"
            strokeWidth="1.8"
            strokeLinecap="butt"
          />
        </g>
      </svg>

      {/* Text ("Club") sits between the top-behind tube and the bottom-in-front tube */}
      <span className="relative z-10">{children}</span>

      {/* FRONT LAYER (z-20): clipped bottom half emerging through the hole over the bottom rim + right side */}
      <svg aria-hidden="true" viewBox="-36 -30 120 268" className={`${sharedClass} z-20`}>
        <defs>
          <linearGradient id="steth-tube-main" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0B1324" />
            <stop offset="30%" stopColor="#1E3050" />
            <stop offset="52%" stopColor="#2D4670" />
            <stop offset="76%" stopColor="#142138" />
            <stop offset="100%" stopColor="#070C17" />
          </linearGradient>

          <linearGradient id="steth-steel-h" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="20%" stopColor="#CBD5E1" />
            <stop offset="42%" stopColor="#FFFFFF" />
            <stop offset="62%" stopColor="#94A3B8" />
            <stop offset="85%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          <linearGradient id="steth-steel-diag" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="22%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#94A3B8" />
            <stop offset="68%" stopColor="#475569" />
            <stop offset="86%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          <radialGradient id="steth-diaphragm" cx="38%" cy="34%" r="64%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="20%" stopColor="#ECF1F7" />
            <stop offset="48%" stopColor="#CBD5E1" />
            <stop offset="76%" stopColor="#94A3B8" />
            <stop offset="93%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#475569" />
          </radialGradient>

          <linearGradient id="steth-chill-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="30%" stopColor="#1E293B" />
            <stop offset="72%" stopColor="#0B1120" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          <radialGradient id="steth-eartip" cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="42%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#090D16" />
          </radialGradient>

          <linearGradient id="steth-yoke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0A101D" />
            <stop offset="35%" stopColor="#283956" />
            <stop offset="65%" stopColor="#172338" />
            <stop offset="100%" stopColor="#070B14" />
          </linearGradient>

          {/* Clip precisely across the transparent center of the "b" hole so there is zero blunt stub */}
          <clipPath id="steth-hole-clip">
            <rect x="-45" y="32" width="55" height="62" />
          </clipPath>

          <filter id="steth-drop-soft" x="-40%" y="-15%" width="190%" height="150%">
            <feDropShadow dx="3" dy="8" stdDeviation="5.5" floodColor="#19378C" floodOpacity="0.14" />
          </filter>

          <filter id="steth-chest-drop" x="-45%" y="-30%" width="190%" height="180%">
            <feDropShadow dx="2" dy="6" stdDeviation="4.5" floodColor="#0F172A" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Bottom half of left strand (no shadow filter here so the handoff inside the hole is 100% invisible) */}
        <g clipPath="url(#steth-hole-clip)">
          <path
            d="M 2.5,-15.8 C -16,-14 -22,4 -22,36 C -22,52 -19,63 -14,72 L -11,81"
            fill="none"
            stroke="#0B1324"
            strokeWidth="10.0"
            strokeLinecap="butt"
          />
          <path
            d="M 2.5,-15.8 C -16,-14 -22,4 -22,36 C -22,52 -19,63 -14,72 L -11,81"
            fill="none"
            stroke="url(#steth-tube-main)"
            strokeWidth="8.6"
            strokeLinecap="butt"
          />
          <path
            d="M 2.5,-17.4 C -15,-15.2 -23.4,4 -23.4,36 C -23.4,51 -20.5,62 -15.5,72"
            fill="none"
            stroke="#A5C0EA"
            strokeOpacity="0.3"
            strokeWidth="1.8"
            strokeLinecap="butt"
          />
        </g>

        <g filter="url(#steth-drop-soft)">
          {/* Right heavy side with a very subtle natural gravity sway from top bend */}
          <motion.g
            animate={{ rotate: [-0.8, 0.8, -0.8] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '2px -16px' }}
          >
            {/* Seamless top arch + long acoustic tube */}
            <path
              d="M 2.0,-15.8 C 17,-17 28,-4 32,22 C 36,52 38,98 40,156"
              fill="none"
              stroke="#0B1324"
              strokeWidth="10.0"
              strokeLinecap="butt"
            />
            <path
              d="M 2.0,-15.8 C 17,-17 28,-4 32,22 C 36,52 38,98 40,156"
              fill="none"
              stroke="url(#steth-tube-main)"
              strokeWidth="8.6"
              strokeLinecap="butt"
            />
            {/* Continuous cylindrical sheen */}
            <path
              d="M 2.0,-17.4 C 17,-18.5 26,-5 30,22 C 34,52 36,98 38,154"
              fill="none"
              stroke="#A5C0EA"
              strokeOpacity="0.34"
              strokeWidth="1.9"
              strokeLinecap="butt"
            />
            {/* Soft inner bounce highlight */}
            <path
              d="M 4,-12 C 18,-12 29,-2 33,24 C 37,54 39,98 41,152"
              fill="none"
              stroke="#475569"
              strokeOpacity="0.22"
              strokeWidth="1.2"
              strokeLinecap="round"
            />

            {/* Machined stainless-steel dual-head chestpiece */}
            <g transform="translate(40, 174)" filter="url(#steth-chest-drop)">
              {/* Tapered steel stem */}
              <path
                d="M -5.2,-20 L 5.2,-20 L 4.0,0.5 L -4.0,0.5 Z"
                fill="url(#steth-steel-h)"
                stroke="#475569"
                strokeWidth="0.45"
              />
              {/* Acoustic ferrule rings */}
              <rect x="-5.4" y="-21.2" width="10.8" height="2.6" rx="1.2" fill="#1E293B" />
              <rect x="-4.9" y="-17.6" width="9.8" height="1.5" rx="0.7" fill="#475569" />
              {/* Index dot */}
              <circle cx="0" cy="-7" r="1.15" fill="#0F172A" />

              {/* Subtle 3D bottom rim thickness */}
              <circle cx="0" cy="21.6" r="22.4" fill="#334155" />
              {/* Outer machined steel housing */}
              <circle cx="0" cy="20" r="22.5" fill="url(#steth-steel-diag)" stroke="#475569" strokeWidth="0.65" />
              <circle cx="0" cy="20" r="21.6" fill="none" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.55" />
              {/* Non-chill matte slate rim */}
              <circle cx="0" cy="20" r="19.6" fill="url(#steth-chill-ring)" />
              <circle cx="0" cy="20" r="19.0" fill="none" stroke="#64748B" strokeWidth="0.45" opacity="0.5" />
              {/* Brushed stainless-steel tunable diaphragm */}
              <circle cx="0" cy="20" r="16.0" fill="url(#steth-diaphragm)" />
              {/* Concentric lathe micro-grooves */}
              <circle cx="0" cy="20" r="14.0" fill="none" stroke="#94A3B8" strokeWidth="0.45" opacity="0.5" />
              <circle cx="0" cy="20" r="11.6" fill="none" stroke="#FFFFFF" strokeWidth="0.45" opacity="0.62" />
              <circle cx="0" cy="20" r="9.0" fill="none" stroke="#94A3B8" strokeWidth="0.4" opacity="0.45" />
              <circle cx="0" cy="20" r="6.5" fill="none" stroke="#CBD5E1" strokeWidth="0.35" opacity="0.5" />
              {/* Diagonal crisp specular reflections */}
              <path d="M -11.5,8.5 L -4,5.5 L 10,31.5 L 2.5,34.5 Z" fill="#FFFFFF" opacity="0.34" />
              <path d="M -14.5,14 L -11,10.5 L 12.5,27.5 L 9.5,31 Z" fill="#FFFFFF" opacity="0.16" />
              {/* Central acoustic hub */}
              <circle cx="0" cy="20" r="3.6" fill="url(#steth-steel-diag)" stroke="#64748B" strokeWidth="0.5" />
              <circle cx="0" cy="20" r="1.4" fill="#334155" opacity="0.72" />
              <circle cx="-0.9" cy="19.1" r="0.8" fill="#FFFFFF" opacity="0.92" />
            </g>
          </motion.g>

          {/* Y-junction collar & steel binaural ear tubes with gentle counter-sway */}
          <motion.g
            animate={{ rotate: [0.9, -0.9, 0.9] }}
            transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
            style={{ transformOrigin: '-10px 80px' }}
          >
            <g transform="translate(-10, 82) rotate(-4)">
              {/* Molded rubber collar */}
              <path
                d="M -6.6,-5.5 L 6.6,-5.5 C 8.2,-5.5 10.2,2.5 9.6,11.5 L -9.6,11.5 C -10.2,2.5 -8.2,-5.5 -6.6,-5.5 Z"
                fill="url(#steth-yoke)"
                stroke="#334155"
                strokeWidth="0.5"
              />
              <line x1="-6.8" y1="-0.8" x2="6.8" y2="-0.8" stroke="#64748B" strokeWidth="0.9" opacity="0.45" />
              <line x1="-7.6" y1="3.4" x2="7.6" y2="3.4" stroke="#64748B" strokeWidth="0.9" opacity="0.35" />
              <line x1="-8.2" y1="7.4" x2="8.2" y2="7.4" stroke="#475569" strokeWidth="0.9" opacity="0.35" />

              {/* Tension leaf spring */}
              <path
                d="M -6.5,11.2 C -6.5,27 -3.8,37 0,37 C 3.8,37 6.5,27 6.5,11.2"
                fill="none"
                stroke="url(#steth-steel-h)"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                d="M -5.8,11.2 C -5.8,26 -3.3,35.6 0,35.6 C 3.3,35.6 5.8,26 5.8,11.2"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="0.65"
                opacity="0.68"
              />

              {/* Left stainless-steel binaural tube */}
              <path
                d="M -5.4,10.5 C -13,31 -23.5,62 -21.5,84 C -20.5,93 -15.5,100 -8.5,102"
                fill="none"
                stroke="#0F172A"
                strokeWidth="5.2"
                strokeLinecap="round"
              />
              <path
                d="M -5.4,10.5 C -13,31 -23.5,62 -21.5,84 C -20.5,93 -15.5,100 -8.5,102"
                fill="none"
                stroke="url(#steth-steel-h)"
                strokeWidth="4.0"
                strokeLinecap="round"
              />
              <path
                d="M -6.1,11.5 C -13.5,31 -24,62 -22,84"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.0"
                strokeLinecap="round"
                opacity="0.8"
              />

              {/* Right stainless-steel binaural tube */}
              <path
                d="M 5.4,10.5 C 13,31 23.5,62 21.5,84 C 20.5,93 15.5,100 8.5,102"
                fill="none"
                stroke="#0F172A"
                strokeWidth="5.2"
                strokeLinecap="round"
              />
              <path
                d="M 5.4,10.5 C 13,31 23.5,62 21.5,84 C 20.5,93 15.5,100 8.5,102"
                fill="none"
                stroke="url(#steth-steel-h)"
                strokeWidth="4.0"
                strokeLinecap="round"
              />
              <path
                d="M 4.7,11.5 C 12.2,31 22.7,62 20.7,84"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.0"
                strokeLinecap="round"
                opacity="0.8"
              />

              {/* Metal ferrules */}
              <ellipse cx="-9.8" cy="101.5" rx="2.5" ry="3.1" fill="#94A3B8" />
              <ellipse cx="9.8" cy="101.5" rx="2.5" ry="3.1" fill="#94A3B8" />

              {/* Soft-seal silicone eartips */}
              <g transform="translate(-8, 102) rotate(18)">
                <ellipse cx="0" cy="0" rx="5.2" ry="6.8" fill="url(#steth-eartip)" />
                <ellipse cx="-1.5" cy="-2" rx="1.5" ry="2.6" fill="#94A3B8" opacity="0.5" />
                <ellipse cx="3.1" cy="1" rx="1.4" ry="2.4" fill="#020617" opacity="0.72" />
              </g>
              <g transform="translate(8, 102) rotate(-18)">
                <ellipse cx="0" cy="0" rx="5.2" ry="6.8" fill="url(#steth-eartip)" />
                <ellipse cx="-1.4" cy="-2" rx="1.5" ry="2.6" fill="#94A3B8" opacity="0.5" />
                <ellipse cx="-3.1" cy="1" rx="1.4" ry="2.4" fill="#020617" opacity="0.72" />
              </g>
            </g>
          </motion.g>
        </g>
      </svg>
    </span>
  );
};

export default HangingStethoscope;
