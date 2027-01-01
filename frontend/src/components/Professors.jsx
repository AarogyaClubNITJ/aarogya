import raviverma from '../assets/professorDP/ravi_namaste.jpg';
import tarunsir from '../assets/troffee/dr_tarun.jpg';

const testimonial = [
  {
    id: 1,
    profdesc: `Let's prioritize health and well-being as a community. Your involvement with the Aarogya Club is more than participation—it's a step toward creating a healthier, happier campus for everyone. Together, we can make a lasting difference!`,
    profname: 'Dr. Ravi Verma',
    role: 'Faculty Coordinator',
    institution: 'Dr B R Ambedkar NIT Jalandhar',
    dp: raviverma,
    objectPos: '50% 35%',
  },
  {
    id: 2,
    profdesc: `By fostering health awareness and providing education, we empower individuals and our community to build a brighter, healthier, and more sustainable future for all!`,
    profname: 'Dr. Tarun Sehgal',
    role: 'Faculty Coordinator',
    institution: 'Dr B R Ambedkar NIT Jalandhar',
    dp: tarunsir,
    objectPos: '50% 22%',
  },
];

const Professors = () => {
  return (
    <section className="w-full bg-white py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#159957]">
            Faculty Coordinators
          </p>
          <h2 className="mt-2.5 text-3xl sm:text-4xl font-bold text-[#173B70]">
            Words from our coordinators
          </h2>
          <p className="mt-2.5 text-[#667085] text-sm sm:text-base leading-relaxed">
            Guiding Aarogya Club&apos;s mission for a healthier campus at NIT Jalandhar.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-10">
          {testimonial.map((details) => (
            <article
              key={details.id}
              className="bg-white border border-[#E5E7EB] rounded-[10px] p-6 sm:p-7 flex flex-col justify-between"
            >
              <div className="flex items-center gap-4 pb-5 border-b border-[#E5E7EB]">
                <div className="w-20 h-20 rounded-[8px] border border-[#E5E7EB] bg-[#F7F9F8] shrink-0 overflow-hidden">
                  <img
                    src={details.dp}
                    style={{ objectPosition: details.objectPos }}
                    className="w-full h-full object-cover"
                    alt={details.profname}
                  />
                </div>
                <div>
                  <h3 className="font-semibold text-[#173B70] text-lg leading-snug">
                    {details.profname}
                  </h3>
                  <p className="text-sm font-medium text-[#182230] mt-0.5">
                    {details.role}
                  </p>
                  <p className="text-xs text-[#667085] mt-0.5">
                    {details.institution}
                  </p>
                </div>
              </div>

              <blockquote className="pt-5 text-[#182230] text-[15px] leading-relaxed flex-1">
                &ldquo;{details.profdesc}&rdquo;
              </blockquote>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Professors;
