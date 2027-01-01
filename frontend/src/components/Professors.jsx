import { motion } from 'motion/react';
import { Quote } from 'lucide-react';
import raviverma from '../assets/professorDP/ravi_namaste.jpg';
import tarunsir from '../assets/troffee/dr_tarun.jpg';
import cover from '../assets/cover.png';
import flower from '../assets/flower.svg';

const Professors = () => {
  const testimonial = [
    {
      id: 1,
      profdesc: `Let's prioritize health and well-being as a community. Your involvement with the Aarogya Club is more than participation—it's a step toward creating a healthier, happier campus for everyone. Together, we can make a lasting difference!`,
      profname: 'Dr. Ravi Verma',
      role: 'Faculty Coordinator · NIT Jalandhar',
      dp: raviverma,
      objectPos: '50% 45%',
      imgScale: 'scale-[1.12]',
      bar: 'from-[#1D4ED8] to-[#38BDF8]',
      ring: 'ring-[#BFDBFE] group-hover:ring-[#60A5FA]',
      tint: 'bg-[#EFF6FF]',
      quoteColor: 'text-[#DBEAFE] group-hover:text-[#BFDBFE]',
      badge: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
    },
    {
      id: 2,
      profdesc: `By fostering health awareness and providing education, we empower individuals and our community to build a brighter, healthier, and more sustainable future for all!`,
      profname: 'Dr. Tarun Sehgal',
      role: 'Faculty Coordinator · NIT Jalandhar',
      dp: tarunsir,
      objectPos: '50% 22%',
      imgScale: '',
      bar: 'from-[#E5A538] to-[#FBBF24]',
      ring: 'ring-[#FDE68A] group-hover:ring-[#F59E0B]',
      tint: 'bg-[#FFFBEB]',
      quoteColor: 'text-[#FEF3C7] group-hover:text-[#FDE68A]',
      badge: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    },
  ];

  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-white via-[#F4F8FF] to-[#EFF6FF]/80 py-16 sm:py-24">
      {/* Subtle brand texture */}
      <img
        src={cover}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-40"
      />
      <img
        src={flower}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none hidden sm:block absolute top-10 right-10 w-10 opacity-70"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-2xl mx-auto"
        >
          <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-blue-200 text-[#1D4ED8] text-xs font-bold shadow-sm">
            Faculty Coordinators
          </span>
          <h2 className="mt-3.5 font-display text-3xl sm:text-4xl font-extrabold text-[#1E3A8A]">
            Words from our coordinators
          </h2>
          <p className="mt-2.5 text-slate-600 text-sm sm:text-base">
            Guiding Aarogya Club&apos;s mission for a healthier campus at NIT Jalandhar.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 sm:gap-9 mt-12">
          {testimonial.map((details, index) => (
            <motion.article
              key={details.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -6 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.5,
                delay: index * 0.12,
                y: { type: 'spring', stiffness: 280, damping: 22 },
              }}
              className="group relative bg-white/95 backdrop-blur-sm rounded-3xl border border-slate-200/80 shadow-card hover:shadow-lift overflow-hidden flex flex-col transition-shadow duration-300"
            >
              {/* Animated top gradient bar */}
              <div className={`h-1.5 w-full bg-gradient-to-r ${details.bar} transition-all duration-300 group-hover:h-2`} />

              {/* Subtle decorative quote watermark */}
              <Quote
                size={68}
                aria-hidden="true"
                className={`pointer-events-none absolute top-7 right-7 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 ${details.quoteColor}`}
              />

              <div className="relative p-7 sm:p-9 flex flex-col gap-6 flex-1">
                {/* Portrait & Header */}
                <div className="flex items-center gap-5 pb-5 border-b border-slate-100">
                  <div
                    className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 ${details.tint} ring-2 ${details.ring} shrink-0 overflow-hidden shadow-sm transition-all duration-300 group-hover:scale-105`}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden">
                      <img
                        src={details.dp}
                        style={{ objectPosition: details.objectPos }}
                        className={`w-full h-full object-cover ${details.imgScale}`}
                        alt={details.profname}
                      />
                    </div>
                  </div>
                  <div className="pr-10">
                    <h3 className="font-display font-bold text-[#1E3A8A] text-xl sm:text-2xl leading-tight">
                      {details.profname}
                    </h3>
                    <span className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${details.badge}`}>
                      Faculty Coordinator
                    </span>
                    <p className="text-xs text-slate-500 mt-1">
                      Dr B R Ambedkar NIT Jalandhar
                    </p>
                  </div>
                </div>

                {/* Message */}
                <p className="text-slate-700 text-base sm:text-[17px] leading-relaxed flex-1">
                  &ldquo;{details.profdesc}&rdquo;
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Professors;
