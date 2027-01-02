// Route-level page component.
import { getimageURL } from '../utils/image-utils';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect } from 'react';
import { IconChevronDown, IconCheck } from '@tabler/icons-react';

const teamData = [
  // Student Coordinators
  {
    id: 2,
    name: "Aman Gautam",
    position: "Student Coordinator",
    profilePic: "Aman_Gautam.webp",
  },
  {
    id: 8,
    name: "Amrinder Singh",
    position: "Student Coordinator",
    profilePic: "amrindersingh.webp",
  },
  {
    id: 4,
    name: "Pratistha Jadia",
    position: "Student Coordinator",
    profilePic: "pratisthajadia.webp",
  },

  // Mentors
  {
    id: 1,
    name: "Sarthak Maheshwari",
    position: "Mentor",
    profilePic: "Sarthak Maheshwari.webp",
  },
  {
    id: 5,
    name: "Abhishek Yadav",
    position: "Mentor",
    profilePic: "abhishek_yadav.webp",
    objectPos: "50% 56%",
  },
  {
    id: 13,
    name: "Anuj Yadav",
    position: "Mentor",
    profilePic: "anujyadav.webp",
  },
  {
    id: 12,
    name: "Ajay Saini",
    position: "Technical Head",
    profilePic: "ajaysaini.webp",
  },
  {
    id: 22,
    name: "Dipesh Rewar",
    position: "Technical Head",
    profilePic: "dipesh.webp",
  },
  {
    id: 11,
    name: "Pradeep Kumar Awasthi",
    position: "Technical Lead",
    profilePic: "pradeepawasthi.webp",
  },
  {
    id: 10,
    name: "Vrinda ",
    position: "Technical Lead",
    profilePic: "vrinda copy.webp",
    objectPos: "50% 72%",
  },
  {
    id: 24,
    name: "Kritika Joshi",
    position: "Technical Executive",
    profilePic: "KritikaJoshi.webp",
  },
  {
    id: 18,
    name: "Nikhil Yadav",
    position: "Technical Executive",
    profilePic: "nikhil_ydv.webp",
  },
  {
    id: 30,
    name: "Rahul Saini",
    position: "Outreach Head",
    profilePic: "rahulsaini.webp",
  },
  {
    id: 31,
    name: "Archita ",
    position: "Outreach Head",
    profilePic: "archita.webp",
  },

  // Technical Team
  {
    id: 32,
    name: "Harshita",
    position: "Outreach Head",
    profilePic: "harshita.webp",
  },
  {
    id: 33,
    name: "Shivank Shukla",
    position: "Outreach Executive",
    profilePic: "shivank.webp",
  },
  {
    id: 9,
    name: "Tanisha",
    position: "Outreach Executive",
    profilePic: "tanisha.webp",
  },
  {
    id: 26,
    name: "Pankaj Sharma",
    position: "Outreach Executive",
    profilePic: "pankajsharma.webp",
  },
  {
    id: 27,
    name: "Ayush Yadav",
    position: "Management Head",
    profilePic: "ayushyadav.webp",
    objectPos: "65% 60%",
  },

  // Content Creation
  {
    id: 21,
    name: "Sourav Sharma",
    position: "Management Head",
    profilePic: "sourav.webp",
    objectPos: "50% 48%",
  },
  {
    id: 6,
    name: "Karan Bhagel",
    position: "Management Lead",
    profilePic: "karanbaghel.webp",
  },
  {
    id: 7,
    name: "Basant",
    position: "Management Lead",
    profilePic: "basant.webp",
    objectPos: "50% 44%",
  },
  {
    id: 35,
    name: "Unnati",
    position: "Management Executive",
    profilePic: "unnati.webp",
    objectPos: "42% 85%",
  },
  {
    id: 20,
    name: "Jigyasa",
    position: "Management Executive",
    profilePic: "JIGYASA.webp",
    objectPos: "50% 15%",
  },
  {
    id: 37,
    name: "Aakash",
    position: "Management Executive",
    profilePic: "akash.webp",
    objectPos: "50% 18%",
  },
  {
    id: 17,
    name: "Muskan ",
    position: "Design Head",
    profilePic: "muskan.webp",
  },

  // Social Media Team
  {
    id: 19,
    name: "Ayush Soni",
    position: "Design Head",
    profilePic: "ius.webp",
  },
  {
    id: 36,
    name: "Diya Joshi",
    position: "Design Lead",
    profilePic: "diya.webp",
  },
  {
    id: 16,
    name: "Ayush Gupta",
    position: "Design Lead",
    profilePic: "ayushgupta.webp",
  },
  {
    id: 15,
    name: "Karan Gupta",
    position: "Design Executive",
    profilePic: "karangupta.webp",
  },
  {
    id: 23,
    name: "Aditi Mahajan",
    position: "Social Media Head",
    profilePic: "aditimahajan.webp",
    objectPos: "50% 40%",
  },
  {
    id: 24,
    name: "Sakshi ",
    position: "Social Media Lead",
    profilePic: "sakshi copy.webp",
    objectPos: "50% 58%",
  },
  {
    id: 25,
    name: "Gurmeet Singh",
    position: "Social Media Lead",
    profilePic: "gurmeetsingh.webp",
  },
  {
    id: 26,
    name: "Aryan Shukla",
    position: "Social Media Executive",
    profilePic: "aryanshukla.webp",
    objectPos: "50% 62%",
  },
  {
    id: 28,
    name: "Atharva",
    position: "Social Media Executive",
    profilePic: "atharav.webp",
  },
  {
    id: 29,
    name: "Anshu Verma",
    position: "Content Head",
    profilePic: "anshumam.webp",
  },
  {
    id: 30,
    name: "Ashish Gautam",
    position: "Content Head",
    profilePic: "ashish.webp",
  },
  {
    id: 31,
    name: "Tanishqa",
    position: "Content Lead",
    profilePic: "tanishqa.webp"
  },
  {
    id: 32,
    name: "Ansh Kailwal",
    position: "Content Lead",
    profilePic: "ansh.webp",
  },
  {
    id: 33,
    name: "Bhavy",
    position: "Content Executive",
    profilePic: "bhavi.webp",
  },
];

const getRoleBadgeClass = (position) => {
  if (position.includes('Coordinator')) return 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]';
  if (position.includes('Mentor')) return 'bg-[#17399D]/10 text-[#17399D] border-[#17399D]/20';
  if (position.includes('Technical')) return 'bg-[#19378C]/10 text-[#19378C] border-[#19378C]/20';
  if (position.includes('Outreach')) return 'bg-[#ECFDF5] text-[#15803D] border-[#BBF7D0]';
  if (position.includes('Management')) return 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]';
  if (position.includes('Design')) return 'bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]';
  if (position.includes('Social Media')) return 'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]';
  if (position.includes('Content')) return 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]';
  return 'bg-slate-100 text-slate-700 border-slate-200';
};

const filterOptions = [
  { label: 'All', value: null },
  { label: 'Coordinators', value: 'Student Coordinator' },
  { label: 'Management', value: 'Management' },
  { label: 'Social Media', value: 'Social Media' },
  { label: 'Outreach', value: 'Outreach' },
  { label: 'Technical', value: 'Technical' },
];

const getRoleTheme = (position) => {
  if (position.includes('Coordinator')) {
    return { kind: 'coordinator', bg: 'bg-[#FFFDF5]', accent: '#B45309', secondary: '#19378C' };
  }
  if (position.includes('Mentor')) {
    return { kind: 'medical', bg: 'bg-[#F4F7FF]', accent: '#17399D', secondary: '#159957' };
  }
  if (position.includes('Technical')) {
    return { kind: 'technical', bg: 'bg-[#F4F7FF]', accent: '#17399D', secondary: '#19378C' };
  }
  if (position.includes('Management')) {
    return { kind: 'management', bg: 'bg-[#F3FBF6]', accent: '#159957', secondary: '#19378C' };
  }
  if (position.includes('Design')) {
    return { kind: 'design', bg: 'bg-[#FFF5F7]', accent: '#E11D48', secondary: '#19378C' };
  }
  if (position.includes('Outreach')) {
    return { kind: 'event', bg: 'bg-[#F3FBF6]', accent: '#16A34A', secondary: '#17399D' };
  }
  if (position.includes('Social Media')) {
    return { kind: 'social', bg: 'bg-[#F4F7FF]', accent: '#17399D', secondary: '#E5A538' };
  }
  if (position.includes('Content')) {
    return { kind: 'content', bg: 'bg-[#FFFBF2]', accent: '#C2410C', secondary: '#19378C' };
  }
  return { kind: 'medical', bg: 'bg-[#F7F9FC]', accent: '#19378C', secondary: '#159957' };
};

// Large role-specific abstract illustration + subtle healthcare ECG waveform behind each member photo
const TeamCardArtwork = ({ theme }) => {
  const { kind, accent, secondary } = theme;
  return (
    <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[26px]">
      <svg
        viewBox="0 0 240 310"
        className="w-full h-full"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Role-specific abstract background artwork */}
        {kind === 'technical' && (
          <g stroke={accent} strokeWidth="2" opacity="0.16">
            <path d="M18 38h46l18 18v34" />
            <path d="M222 44h-42l-16 16v42" />
            <path d="M14 148h34l14 14h24" stroke={secondary} />
            <path d="M226 172h-36l-16-16h-22" stroke={secondary} />
            <path d="M36 226v-30l20-20" />
            <path d="M204 232v-36l-20-20" />
            <circle cx="64" cy="38" r="4.5" fill={accent} />
            <circle cx="82" cy="90" r="4" fill={secondary} />
            <circle cx="180" cy="44" r="4.5" fill={accent} />
            <circle cx="164" cy="102" r="4" fill={secondary} />
            <circle cx="48" cy="148" r="4" fill={secondary} />
            <circle cx="190" cy="172" r="4" fill={accent} />
            <rect x="194" y="18" width="22" height="22" rx="5" strokeOpacity="0.8" />
            <rect x="22" y="18" width="18" height="18" rx="4" stroke={secondary} strokeOpacity="0.8" />
          </g>
        )}

        {kind === 'management' && (
          <g opacity="0.15">
            <circle cx="204" cy="44" r="42" fill={accent} />
            <rect x="10" y="20" width="58" height="58" rx="16" stroke={secondary} strokeWidth="3" transform="rotate(-12 39 49)" />
            <circle cx="28" cy="186" r="24" stroke={accent} strokeWidth="3" />
            <rect x="178" y="152" width="46" height="46" rx="14" fill={secondary} transform="rotate(14 201 175)" />
            <path d="M18 228h56M18 240h34" stroke={secondary} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {kind === 'design' && (
          <g opacity="0.16">
            <path
              d="M156 16c42-14 78 24 62 66-14 38-68 24-82-12-10-28-6-45 20-54Z"
              fill={accent}
            />
            <text
              x="12"
              y="72"
              fontFamily="Georgia, serif"
              fontSize="58"
              fontWeight="700"
              fill={secondary}
            >
              Aa
            </text>
            <path
              d="M16 184C68 134 148 214 226 162"
              stroke={accent}
              strokeWidth="2.5"
              strokeDasharray="6 6"
            />
            <circle cx="16" cy="184" r="4.5" fill={secondary} />
            <circle cx="226" cy="162" r="4.5" fill={accent} />
            <rect x="170" y="196" width="38" height="38" rx="12" stroke={secondary} strokeWidth="2.5" transform="rotate(18 189 215)" />
          </g>
        )}

        {kind === 'event' && (
          <g opacity="0.16" stroke={accent} strokeWidth="2.4">
            <rect x="14" y="18" width="58" height="52" rx="12" fill={accent} fillOpacity="0.18" />
            <path d="M14 34h58M30 12v12M56 12v12" strokeLinecap="round" />
            <circle cx="32" cy="48" r="3" fill={secondary} stroke="none" />
            <circle cx="44" cy="48" r="3" fill={accent} stroke="none" />
            <circle cx="56" cy="48" r="3" fill={secondary} stroke="none" />
            <circle cx="204" cy="52" r="36" stroke={secondary} strokeDasharray="7 5" />
            <circle cx="204" cy="52" r="18" fill={accent} fillOpacity="0.22" stroke="none" />
            <path d="M18 190l14-26 14 26 14-18 14 18" stroke={secondary} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {kind === 'social' && (
          <g opacity="0.16">
            <circle cx="198" cy="46" r="34" stroke={accent} strokeWidth="2.5" />
            <circle cx="198" cy="46" r="52" stroke={secondary} strokeWidth="2" strokeDasharray="6 6" />
            <rect x="14" y="24" width="48" height="62" rx="14" stroke={secondary} strokeWidth="2.5" transform="rotate(-10 38 55)" />
            <path d="M188 188l32-16-14 34-6-12-12-6Z" fill={accent} />
            <circle cx="36" cy="196" r="22" fill={secondary} fillOpacity="0.45" />
          </g>
        )}

        {kind === 'content' && (
          <g opacity="0.16">
            <text x="12" y="82" fontFamily="Georgia, serif" fontSize="88" fontWeight="700" fill={accent}>
              &ldquo;
            </text>
            <g stroke={secondary} strokeWidth="2.5" strokeLinecap="round">
              <path d="M158 34h62M172 48h48M152 62h68" />
              <path d="M16 178h56M16 192h38" />
            </g>
            <circle cx="204" cy="194" r="34" fill={accent} fillOpacity="0.35" />
          </g>
        )}

        {(kind === 'coordinator' || kind === 'medical') && (
          <g opacity="0.16">
            <circle cx="200" cy="48" r="44" stroke={accent} strokeWidth="2.6" />
            <circle cx="200" cy="48" r="26" stroke={secondary} strokeWidth="2.2" />
            <path d="M40 24h14v16h16v14H54v16H40V54H24V40h16V24Z" fill={secondary} />
            <path
              d="M196 154l24 10v18c0 15-10 26-24 31-14-5-24-16-24-31v-18l24-10Z"
              stroke={accent}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Small subtle ECG waveform tucked near the lower background of every member card */}
        <path
          d="M0 248h64l7-9 7 18 9-26 9 32 8-19 6 4h130"
          stroke={secondary}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.18"
        />
      </svg>
    </div>
  );
};

const Team = () => {
  const [selection, setSelection] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const activeLabel =
    filterOptions.find((opt) => opt.value === selection)?.label || 'All';

  // Filter team members
  const filteredTeam = selection
    ? teamData.filter((member) => member.position.includes(selection))
    : teamData;

  return (
    <section className="min-h-screen bg-gradient-to-b from-[#EFF6FF]/70 via-white to-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col items-center">
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="inline-block px-3.5 py-1 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] text-xs font-bold"
        >
          Meet the Team
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.06 }}
          className="mt-3.5 font-display text-3xl sm:text-5xl font-extrabold text-[#19378C] text-center leading-tight"
        >
          The Minds &amp; Hands Behind Aarogya
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.12 }}
          className="mt-3 text-slate-600 text-center max-w-xl text-sm sm:text-base"
        >
          Coordinators, mentors, and volunteers keeping NIT Jalandhar&apos;s wellness initiatives running strong.
        </motion.p>

        {/* Mobile Animated Role Filter Dropdown */}
        <div ref={dropdownRef} className="relative sm:hidden w-full max-w-[260px] mt-7 z-30">
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
            className="w-full flex items-center justify-between gap-2 px-5 py-3 rounded-full bg-white border border-[#19378C]/15 shadow-soft text-sm font-semibold text-[#19378C] transition-colors hover:border-[#17399D]/40 cursor-pointer"
          >
            <span>Role: {activeLabel}</span>
            <motion.span
              animate={{ rotate: dropdownOpen ? 180 : 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center"
            >
              <IconChevronDown size={17} />
            </motion.span>
          </button>

          <AnimatePresence>
            {dropdownOpen && (
              <motion.ul
                role="listbox"
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-0 right-0 mt-2 p-1.5 rounded-3xl bg-white border border-[#19378C]/12 shadow-lift overflow-hidden origin-top"
              >
                {filterOptions.map((option) => {
                  const isActive = selection === option.value;
                  return (
                    <li key={option.label}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => {
                          setSelection(option.value);
                          setDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#17399D] text-white'
                            : 'text-slate-700 hover:bg-[#17399D]/10 hover:text-[#17399D]'
                        }`}
                      >
                        <span>{option.label}</span>
                        {isActive && <IconCheck size={16} />}
                      </button>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        {/* Desktop Animated Sliding Filter Pills */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16 }}
          className="hidden sm:flex flex-wrap justify-center gap-1.5 mt-8 bg-white border border-[#19378C]/10 p-1.5 rounded-full shadow-soft"
        >
          {filterOptions.map((option) => {
            const isActive = selection === option.value;
            return (
              <button
                key={option.label}
                type="button"
                onClick={() => setSelection(option.value)}
                aria-pressed={isActive}
                className={`relative px-4 py-1.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-600 hover:text-[#17399D]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="teamFilterPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#17399D] shadow-sm"
                  />
                )}
                <span className="relative z-10">{option.label}</span>
              </button>
            );
          })}
        </motion.div>

        {/* Team Grid with Scroll-Reveal + Smooth Filter Transitions */}
        <motion.div
          layout
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 w-full mt-10"
        >
          <AnimatePresence mode="popLayout">
            {filteredTeam.map((team, index) => {
              const theme = getRoleTheme(team.position);
              return (
                <motion.div
                  layout
                  key={`${team.id}-${team.name}`}
                  initial={{ opacity: 0, y: 24, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.18 } }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{
                    duration: 0.4,
                    delay: (index % 4) * 0.055,
                    ease: [0.22, 1, 0.36, 1],
                    layout: { type: 'spring', stiffness: 300, damping: 28 },
                  }}
                  className={`group relative flex flex-col overflow-hidden border border-[#19378C]/10 rounded-[26px] p-3.5 sm:p-4 pt-5 sm:pt-6 shadow-soft hover:shadow-card hover:-translate-y-1 transition-shadow duration-300 ${theme.bg}`}
                >
                  {/* Large abstract role illustration + small ECG waveform behind photo */}
                  <TeamCardArtwork theme={theme} />

                  {/* Member photograph as the main foreground element */}
                  <div className="relative z-10 w-[88%] mx-auto aspect-[4/5] rounded-[20px] overflow-hidden bg-white border-2 border-white shadow-card">
                    <img
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      style={{ objectPosition: team.objectPos || '50% 28%' }}
                      src={getimageURL(team.profilePic)}
                      alt={team.name}
                    />
                  </div>

                  <div className="relative z-10 pt-3.5 pb-1 text-center flex flex-col items-center gap-1.5">
                    <h2 className="font-display font-bold text-sm sm:text-base text-[#19378C] leading-snug">
                      {team.name}
                    </h2>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full border text-[11px] sm:text-xs font-semibold ${getRoleBadgeClass(
                        team.position
                      )}`}
                    >
                      {team.position}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};

export default Team;
