import { motion } from 'motion/react';
import pinImg from '../assets/pin_PNG76.webp';
import raviverma from '../assets/professorDP/ravi_namaste.webp';
import tarunsir from '../assets/troffee/dr_tarun.webp';

const notes = [
  {
    id: 1,
    greeting: 'Dear Students,',
    profdesc: `Let's prioritize health and well-being as a community. Your involvement with the Aarogya Club is more than participation — it's a step toward creating a healthier, happier campus for everyone. Together, we can make a lasting difference!`,
    profname: 'Dr. Ravi Verma',
    role: 'Faculty Coordinator',
    dp: raviverma,
    objectPos: '50% 25%',
    tilt: 'lg:-rotate-[0.9deg]',
    pinClass: 'left-1/2 -translate-x-1/2 -rotate-6',
    cardClass: 'bg-white border border-[#19378C]/12 text-[#182230]',
    greetingClass: 'text-[#17399D]',
    quoteMarkClass: 'text-[#17399D]/10',
    dividerClass: 'border-[#19378C]/12',
    nameClass: 'text-[#19378C]',
    roleClass: 'text-[#667085]',
    frameClass: 'bg-[#F4F7FF] border-[#19378C]/10',
    infoLayout: 'sm:flex-row',
    textAlign: 'sm:text-left',
  },
  {
    id: 2,
    greeting: 'Hello Team Aarogya,',
    profdesc: `By fostering health awareness and providing education, we empower individuals and our community to build a brighter, healthier, and more sustainable future for all! Keep running, caring, and showing up for one another.`,
    profname: 'Dr. Tarun Sehgal',
    role: 'Faculty Coordinator',
    dp: tarunsir,
    objectPos: '50% 20%',
    tilt: 'lg:rotate-[0.9deg]',
    pinClass: 'left-1/2 -translate-x-1/2 rotate-6',
    cardClass: 'bg-[#19378C] border border-[#19378C] text-white',
    greetingClass: 'text-blue-200',
    quoteMarkClass: 'text-white/10',
    dividerClass: 'border-white/20',
    nameClass: 'text-white',
    roleClass: 'text-blue-200',
    frameClass: 'bg-white/10 border-white/20',
    infoLayout: 'sm:flex-row-reverse sm:justify-between',
    textAlign: 'sm:text-left',
  },
];

const Professors = () => {
  return (
    <section className="relative w-full overflow-hidden bg-[#F7F9FC] py-16 sm:py-24">
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#19378C] leading-tight">
            Words from our coordinators
          </h2>
          <div className="h-[3.5px] w-16 rounded-full bg-[#159957] mt-3.5" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-9 mt-14 items-stretch">
          {notes.map((details, index) => (
            <motion.article
              key={details.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.1 }}
              className={`group relative rounded-[32px] p-7 sm:p-9 pt-10 sm:pt-11 shadow-card hover:shadow-lift ${details.cardClass} ${details.tilt} hover:rotate-0 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between`}
            >
              {/* Subtle, understated pushpin (kept, scaled down and softened) */}
              <img
                src={pinImg}
                alt=""
                aria-hidden="true"
                className={`pointer-events-none select-none absolute -top-4 w-9 sm:w-10 h-auto opacity-60 saturate-75 z-20 ${details.pinClass}`}
              />

              {/* Coordinator's Words First */}
              <div className="relative flex-1 text-center sm:text-left">
                <p className={`font-hand text-3xl sm:text-[34px] font-bold leading-none ${details.greetingClass}`}>
                  {details.greeting}
                </p>

                <div className="relative mt-4">
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none select-none font-serif text-7xl leading-none absolute -top-5 -left-1 ${details.quoteMarkClass}`}
                  >
                    &ldquo;
                  </span>
                  <blockquote className="relative z-10 text-[15px] sm:text-base leading-relaxed font-medium opacity-95">
                    {details.profdesc}
                  </blockquote>
                </div>
              </div>

              {/* Clean divider */}
              <div className={`my-6 border-t ${details.dividerClass}`} />

              {/* Large Faculty Portrait + Info Below (distinct layout per card) */}
              <div className={`flex flex-col ${details.infoLayout} items-center gap-5 sm:gap-6 text-center ${details.textAlign}`}>
                <div className={`shrink-0 w-36 h-44 sm:w-40 sm:h-48 rounded-[26px] border p-1.5 shadow-soft overflow-hidden ${details.frameClass}`}>
                  <img
                    src={details.dp}
                    style={{ objectPosition: details.objectPos }}
                    className="w-full h-full object-cover rounded-[20px] transition-transform duration-300 group-hover:scale-[1.03]"
                    alt={details.profname}
                  />
                </div>

                <div className="flex flex-col items-center sm:items-start">
                  <h3 className={`font-hand text-3xl sm:text-[36px] font-bold leading-none ${details.nameClass}`}>
                    — {details.profname}
                  </h3>
                  <p className={`mt-2 text-sm font-semibold ${details.roleClass}`}>
                    {details.role}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Professors;
