import { getimageURL } from '../utils/image-utils';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { alumniApi, resolveMediaUrl } from '../utils/alumniApi';

const teamData = [
  // Student Coordinators
  {
    id: 2,
    name: "Aman Gautam",
    position: "Student Coordinator",
    profilePic: "Aman_Gautam.jpg",
  },
  {
    id: 8,
    name: "Amrinder Singh",
    position: "Student Coordinator",
    profilePic: "amrindersingh.jpeg",
  },
  {
    id: 4,
    name: "Pratistha Jadia",
    position: "Student Coordinator",
    profilePic: "pratisthajadia.jpg",
  },

  // Mentors
  {
    id: 1,
    name: "Sarthak Maheshwari",
    position: "Mentor",
    profilePic: "Sarthak Maheshwari.png",
  },
  {
    id: 5,
    name: "Abhishek Yadav",
    position: "Mentor",
    profilePic: "abhishek_yadav.JPG",
    objectPos: "50% 56%",
  },
  {
    id: 13,
    name: "Anuj Yadav",
    position: "Mentor",
    profilePic: "anujyadav.jpg",
  },
  {
    id: 12,
    name: "Ajay Saini",
    position: "Technical Head",
    profilePic: "ajaysaini.png",
  },
  {
    id: 22,
    name: "Dipesh Rewar",
    position: "Technical Head",
    profilePic: "dipesh.jpg",
  },
  {
    id: 11,
    name: "Pradeep Kumar Awasthi",
    position: "Technical Lead",
    profilePic: "pradeepawasthi.jpg",
  },
  {
    id: 10,
    name: "Vrinda ",
    position: "Technical Lead",
    profilePic: "vrinda copy.jpg",
    objectPos: "50% 72%",
  },
  {
    id: 24,
    name: "Kritika Joshi",
    position: "Technical Executive",
    profilePic: "KritikaJoshi.jpg",
  },
  {
    id: 18,
    name: "Nikhil Yadav",
    position: "Technical Executive",
    profilePic: "nikhil.jpg",
  },
  {
    id: 30,
    name: "Rahul Saini",
    position: "Outreach Head",
    profilePic: "rahulsaini.jpg",
  },
  {
    id: 31,
    name: "Archita ",
    position: "Outreach Head",
    profilePic: "archita.jpeg",
  },

  // Technical Team
  {
    id: 32,
    name: "Harshita",
    position: "Outreach Head",
    profilePic: "harshita.jpeg",
  },
  {
    id: 33,
    name: "Shivank Shukla",
    position: "Outreach Executive",
    profilePic: "shivank.jpeg",
  },
  {
    id: 9,
    name: "Tanisha",
    position: "Outreach Executive",
    profilePic: "tanisha.jpg",
  },
  {
    id: 26,
    name: "Pankaj Sharma",
    position: "Outreach Executive",
    profilePic: "pankajsharma.png",
  },
  {
    id: 27,
    name: "Ayush Yadav",
    position: "Management Head",
    profilePic: "ayushyadav.jpeg",
    objectPos: "65% 60%",
  },

  // Content Creation
  {
    id: 21,
    name: "Sourav Sharma",
    position: "Management Head",
    profilePic: "sourav.jpg",
    objectPos: "50% 48%",
  },
  {
    id: 6,
    name: "Karan Bhagel",
    position: "Management Lead",
    profilePic: "karanbaghel.jpeg",
  },
  {
    id: 7,
    name: "Basant",
    position: "Management Lead",
    profilePic: "basant.jpeg",
    objectPos: "50% 44%",
  },
  {
    id: 35,
    name: "Unnati",
    position: "Management Executive",
    profilePic: "unnati.jpg",
    objectPos: "42% 85%",
  },
  {
    id: 20,
    name: "Jigyasa",
    position: "Management Executive",
    profilePic: "JIGYASA.jpg",
    objectPos: "50% 15%",
  },
  {
    id: 37,
    name: "Aakash",
    position: "Management Executive",
    profilePic: "akash.jpg",
    objectPos: "50% 18%",
  },
  {
    id: 17,
    name: "Muskan ",
    position: "Design Head",
    profilePic: "muskan.jpg",
  },

  // Social Media Team
  {
    id: 19,
    name: "Ayush Soni",
    position: "Design Head",
    profilePic: "ius.jpg",
  },
  {
    id: 36,
    name: "Diya Joshi",
    position: "Design Lead",
    profilePic: "diya.png",
  },
  {
    id: 16,
    name: "Ayush Gupta",
    position: "Design Lead",
    profilePic: "ayushgupta.jpeg",
  },
  {
    id: 15,
    name: "Karan Gupta",
    position: "Technical Executive",
    profilePic: "karangupta.jpeg",
  },
  {
    id: 23,
    name: "Aditi Mahajan",
    position: "Social Media Head",
    profilePic: "aditimahajan.jpg",
    objectPos: "50% 40%",
  },
  {
    id: 24,
    name: "Sakshi ",
    position: "Social Media Lead",
    profilePic: "sakshi copy.jpg",
    objectPos: "50% 58%",
  },
  {
    id: 25,
    name: "Gurmeet Singh",
    position: "Social Media Lead",
    profilePic: "gurmeetsingh.jpg",
  },
  {
    id: 26,
    name: "Aryan Shukla",
    position: "Social Media Executive",
    profilePic: "aryanshukla.JPG",
    objectPos: "50% 62%",
  },
  {
    id: 28,
    name: "Atharva",
    position: "Social Media Executive",
    profilePic: "atharav.jpg",
  },
  {
    id: 29,
    name: "Anshu Verma",
    position: "Content Head",
    profilePic: "anshumam.jpg",
  },
  {
    id: 30,
    name: "Ashish Gautam",
    position: "Content Head",
    profilePic: "ashish.jpeg",
  },
  {
    id: 31,
    name: "Tanishqa",
    position: "Content Lead",
    profilePic: "tanishqa.jpg"
  },
  {
    id: 32,
    name: "Ansh Kailwal",
    position: "Content Lead",
    profilePic: "ansh.jpeg",
  },
  {
    id: 33,
    name: "Bhavy",
    position: "Content Executive",
    profilePic: "bhavi.jpg",
  },
];

const getRoleBadgeClass = (position) => {
  if (position.includes('Coordinator')) return 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]';
  if (position.includes('Mentor')) return 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]';
  if (position.includes('Technical')) return 'bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]';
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

const resolveTeamImage = (src) => {
  if (!src) return '';
  if (/^https?:\/\//i.test(src) || src.startsWith('/uploads/')) {
    return resolveMediaUrl(src);
  }
  return getimageURL(src);
};

const Team = () => {
  const [selection, setSelection] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadTeam = async () => {
      try {
        const data = await alumniApi.listTeam();
        if (!active) return;
        if (Array.isArray(data?.items)) {
          setMembers(data.items);
        } else {
          setMembers(teamData);
        }
      } catch {
        // Fall back to bundled team list only if backend is unreachable
        if (active) setMembers(teamData);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadTeam();
    return () => {
      active = false;
    };
  }, []);

  // Filter team members (case-insensitive to support any position edited via Admin)
  const filteredTeam = selection
    ? members.filter((member) =>
        String(member.position || '').toLowerCase().includes(selection.toLowerCase())
      )
    : members;

  return (
    <section className="min-h-screen bg-gradient-to-b from-[#EFF6FF]/70 via-white to-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-7xl mx-auto flex flex-col items-center"
      >
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] text-xs font-bold">
          Meet the Team
        </span>

        <h1 className="mt-3.5 font-display text-3xl sm:text-5xl font-extrabold text-[#1E3A8A] text-center leading-tight">
          The Minds &amp; Hands Behind Aarogya
        </h1>

        <p className="mt-3 text-slate-600 text-center max-w-xl text-sm sm:text-base">
          Coordinators, mentors, and volunteers keeping NIT Jalandhar&apos;s wellness initiatives running strong.
        </p>

        {/* Filter Pills */}
        <div className="flex flex-wrap justify-center gap-2 mt-8 bg-white border border-slate-200 p-1.5 rounded-2xl shadow-soft">
          {filterOptions.map((option) => {
            const isActive = selection === option.value;
            return (
              <button
                key={option.label}
                type="button"
                onClick={() => setSelection(option.value)}
                aria-pressed={isActive}
                className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${isActive
                    ? 'bg-[#1D4ED8] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#1D4ED8] hover:bg-[#EFF6FF]'
                  }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {/* Team Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 w-full mt-10">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-soft animate-pulse"
              >
                <div className="w-full aspect-[4/5] rounded-xl bg-slate-200/80" />
                <div className="pt-3.5 pb-1 flex flex-col items-center gap-2">
                  <div className="h-4 w-2/3 rounded bg-slate-200/80" />
                  <div className="h-5 w-1/2 rounded-full bg-slate-200/60" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredTeam.length === 0 ? (
          <div className="mt-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-soft">
            <p className="font-display font-bold text-[#1E3A8A]">No team members found</p>
            <p className="mt-1 text-sm text-slate-500">
              Try selecting a different category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 w-full mt-10">
            {filteredTeam.map((team) => {
              const imgSrc = resolveTeamImage(team.profilePic);
              return (
                <div
                  key={`${team._id || team.id}-${team.name}`}
                  className="group flex flex-col bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-soft hover:shadow-card hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="w-full aspect-[4/5] rounded-xl overflow-hidden bg-slate-100">
                    {imgSrc ? (
                      <img
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        style={{ objectPosition: team.objectPos || '50% 28%' }}
                        src={imgSrc}
                        alt={team.name}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#EFF6FF] font-display text-3xl font-extrabold text-[#1D4ED8]">
                        {String(team.name || '?').slice(0, 1).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="pt-3.5 pb-1 text-center flex flex-col items-center gap-1.5">
                    <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 leading-snug">
                      {team.name}
                    </h2>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full border text-[11px] sm:text-xs font-semibold ${getRoleBadgeClass(
                        team.position || ''
                      )}`}
                    >
                      {team.position}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </section>
  );
};

export default Team;
