import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Linkedin, Mail } from "lucide-react";
import { getimageURL } from "../utils/image-utils";

import hpclLogo from "../assets/companies/hpcl.svg";
import siemensEnergyLogo from "../assets/companies/siemens-energy.svg";
import accentureLogo from "../assets/companies/accenture.svg";
import relianceLogo from "../assets/companies/reliance.svg";
import amazonLogo from "../assets/companies/amazon.svg";
import jindalStainlessLogo from "../assets/companies/jindal-stainless.png";
import sunPharmaLogo from "../assets/companies/sun-pharma.svg";
import unnatiPhoto from "../assets/alumni/unnati.jpg";
import abhishekPhoto from "../assets/alumni/abhishek_yadav.jpg";
import AditiPhoto from "../assets/alumni/AditiPhoto.png";
import AjayPhoto from "../assets/alumni/AjayPhoto.png";
import BasantPhoto from "../assets/alumni/BasantPhoto.jpeg";
import DipeshPhoto from "../assets/alumni/DipeshPhoto.jpg";
import JigyasaPhoto from "../assets/alumni/JigyasaPhoto.jpg";
import KaranPhoto from "../assets/alumni/KaranPhoto.jpeg";
import MuskanPhoto from "../assets/alumni/MuskanPhoto.jpg";
import RahulPhoto from "../assets/alumni/RahulPhoto.png";
import SarthakPhoto from "../assets/alumni/SarthakPhoto.png";
import SouravPhoto from "../assets/alumni/SouravPhoto.jpeg";
import UnnatiPhoto from "../assets/alumni/UnnatiPhoto.jpg";

const alumniCompanies = [
  {
    id: "siemens-energy",
    name: "Siemens Energy India Limited",
    shortName: "Siemens Energy",
    logo: siemensEnergyLogo,
    logoClass: "h-8 sm:h-9 w-auto max-w-full",
    headerLogoClass: "h-9 w-auto max-w-full",
    students: [
      {
        name: "Abhishek Yadav",
        branch: "ICE",
        batch: "2023-2027",
        profilePic: "abhishek_yadav.JPG",
        photo: abhishekPhoto,
        linkedin: "https://www.linkedin.com/in/abhi9840/",
        email: "abhi.ydv98170@gmail.com",
      },
      {
        name: "Muskan Kaur",
        branch: "ICE",
        batch: "2023-2027",
        profilePic: "muskan.jpg",
        photo: MuskanPhoto,
        linkedin: "https://www.linkedin.com/in/muskan-kaur-447337277/",
        email: "kaurmuskankaur76@gmail.com",
      },
    ],
  },
  {
    id: "hpcl",
    name: "Hindustan Petroleum Corporation Limited",
    shortName: "HPCL",
    logo: hpclLogo,
    logoClass: "h-11 w-auto max-w-full",
    headerLogoClass: "h-11 w-auto max-w-full",
    students: [
      {
        name: "Jigyasa Sharma",
        branch: "ICE",
        batch: "2023-2027",
        profilePic: "JIGYASA.jpg",
        photo: JigyasaPhoto,
        linkedin: "https://www.linkedin.com/in/jigyasa-sharma-69666b299/",
        email: "jigyasa14122004@gmail.com",
      },
      {
        name: "Aditi Mahajan",
        branch: "ICE",
        batch: "2023-2027",
        profilePic: "aditimahajan.jpg",
        photo: AditiPhoto,
        linkedin: "https://www.linkedin.com/in/mahajanaditi14/",
        email: "mahajannarula2005@gmail.com",
      },
      {
        name: "Unnati",
        branch: "ICE",
        batch: "2023-2027",
        profilePic: "unnati.jpg",
        photo: UnnatiPhoto,
        linkedin: "https://www.linkedin.com/in/unnati-khadatkar-563a3628b/",
        email: "unnatipskhadatkar3022@gmail.com",
      },
    ],
  },
  {
    id: "accenture",
    name: "Accenture",
    shortName: "Accenture",
    logo: accentureLogo,
    logoClass: "h-7 sm:h-8 w-auto max-w-full",
    headerLogoClass: "h-8 w-auto max-w-full",
    students: [
      {
        name: "Ajay Saini",
        branch: "ICE",
        batch: "2023-2027",
        profilePic: "ajaysaini.png",
        photo: AjayPhoto,
        linkedin: "https://www.linkedin.com/in/ajayyysainii/",
        email: "ajaysaini2003@gmail.com",
      },
      {
        name: "Ashish Gautam",
        branch: "ICE",
        batch: "2023-2027",
        profilePic: "ashish.jpeg",
        linkedin: "https://www.linkedin.com/in/ashishgautam12/",
        email: "gautamashish484@gmail.com",
      },
    ],
  },
  {
    id: "reliance",
    name: "Reliance Industries Limited",
    shortName: "Reliance Industries",
    logo: relianceLogo,
    logoClass: "h-10 sm:h-11 w-auto max-w-full",
    headerLogoClass: "h-10 w-auto max-w-full",
    students: [
      {
        name: "Sourav Sharma",
        branch: "ICE",
        batch: "2023-2027",
        profilePic: "sourav.jpg",
        photo: SouravPhoto,
        linkedin: "https://www.linkedin.com/in/sourav-sharma-nitj-b5581627b/",
        email: "souravsharma113377@gmail.com",
      },
      {
        name: "Karan Bhagel",
        branch: "ICE",
        batch: "2023-2027",
        profilePic: "karanbaghel.jpeg",
        photo: KaranPhoto,
        linkedin: "https://www.linkedin.com/in/karan-kumar-nitj/",
        email: "krnbaghel1002@gmail.com",
      },
      {
        name: "Rahul Saini",
        branch: "ICE",
        batch: "2023-2027",
        profilePic: "rahulsaini.jpg",
        photo: RahulPhoto,
        linkedin: "https://www.linkedin.com/in/rahulsaini776/",
        email: "rahulsaini23112003@gmail.com",
      },
    ],
  },
  {
    id: "amazon",
    name: "Amazon",
    shortName: "Amazon",
    logo: amazonLogo,
    logoClass: "h-7 sm:h-8 w-auto max-w-full translate-y-0.5",
    headerLogoClass: "h-8 w-auto max-w-full translate-y-0.5",
    students: [
      {
        name: "Sarthak Maheshwari",
        branch: "Chem",
        batch: "2023-2027",
        profilePic: "Sarthak Maheshwari.png",
        photo: SarthakPhoto,
        linkedin: "https://www.linkedin.com/in/sarthak-maheshwari-7377b028a/",
        email: "sarthakm.cm.27@nitj.ac.in",
      },
      {
        name: "Archita Agarwal",
        branch: "EE",
        batch: "2023-2027",
        profilePic: "archita.jpeg",
        linkedin: "https://www.linkedin.com/in/archita-agg/",
        email: "architaa.ee.27@nitj.ac.in",
      },
    ],
  },
  {
    id: "jindal-stainless",
    name: "Jindal Stainless",
    shortName: "Jindal Stainless",
    logo: jindalStainlessLogo,
    logoClass: "h-6 sm:h-7 w-auto max-w-full",
    headerLogoClass: "h-7 w-auto max-w-full",
    students: [
      {
        name: "Basant Kumar",
        branch: "ICE",
        batch: "2023-2027",
        profilePic: "basant.jpeg",
        photo: BasantPhoto,
        linkedin: "https://www.linkedin.com/in/basant-kumar-a12982289/",
        email: "basantkaswan04@gmail.com",
      },
    ],
  },
  {
    id: "sun-pharma",
    name: "Sun Pharma",
    shortName: "Sun Pharma",
    logo: sunPharmaLogo,
    logoClass: "h-11 w-auto max-w-full",
    headerLogoClass: "h-11 w-auto max-w-full",
    students: [
      {
        name: "Dipesh Rewar",
        branch: "ME",
        batch: "2023-2027",
        profilePic: "dipesh.jpg",
        photo: DipeshPhoto,
        linkedin: "https://www.linkedin.com/in/dipesh-rewar/",
        email: "rewardipesh8@gmail.com",
      },
    ],
  },
];

const AlumniNetwork = () => {
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    alumniCompanies[0].id
  );

  const selectedCompany = alumniCompanies.find(
    (company) => company.id === selectedCompanyId
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="sm:mx-20 mx-5 rounded-3xl mt-8 mb-14 overflow-hidden flex flex-col items-center font-Basic bg-[#fcfbfc] px-5 sm:px-8 py-10 sm:py-12"
    >
      <p className="bg-[#D8F7FF] text-green-900 px-4 py-1 rounded-3xl text-sm font-medium">
        Alumni Connect
      </p>

      <h2 className="text-3xl sm:text-5xl font-semibold text-green-900 mt-4 text-center leading-tight">
        Where Our Alumni Thrive
      </h2>

      <p className="text-gray-600 text-center max-w-xl mt-2.5 text-sm sm:text-base">
        Select a company to meet Aarogya Club alumni working there.
      </p>

      {/* Horizontal row of 7 companies */}
      <div className="w-full max-w-5xl mt-7 overflow-x-auto pt-3 pb-4 px-2 snap-x snap-mandatory">
        <div className="flex xl:grid xl:grid-cols-7 gap-2.5 min-w-max xl:min-w-0">
          {alumniCompanies.map((company) => {
            const isSelected = company.id === selectedCompanyId;
            return (
              <button
                key={company.id}
                type="button"
                onClick={() => setSelectedCompanyId(company.id)}
                aria-pressed={isSelected}
                aria-label={company.name}
                title={company.name}
                className={`snap-start group flex flex-col items-center justify-between gap-1.5 px-2 py-2.5 h-[92px] w-[128px] xl:w-full shrink-0 rounded-xl border transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#406ED5] ${isSelected
                  ? "border-[#406ED5] bg-[#E8F1FF]/55 ring-2 ring-[#406ED5]/20 shadow-[0_6px_18px_-6px_rgba(64,110,213,0.35)] -translate-y-0.5"
                  : "border-gray-200/80 bg-white hover:border-[#406ED5]/50 hover:shadow-sm"
                  }`}
              >
                <div className="w-full flex-1 flex items-center justify-center px-1.5">
                  <img
                    src={company.logo}
                    alt={`${company.name} logo`}
                    loading="eager"
                    decoding="async"
                    className={`${company.logoClass} object-contain transition-transform duration-200 ${isSelected ? "scale-[1.03]" : "group-hover:scale-[1.03]"
                      }`}
                  />
                </div>
                <span
                  className={`text-[11px] font-semibold text-center leading-tight whitespace-nowrap truncate max-w-full ${isSelected ? "text-[#406ED5]" : "text-gray-700"
                    }`}
                >
                  {company.shortName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected company students */}
      <AnimatePresence mode="wait">
        {selectedCompany && (
          <motion.div
            key={selectedCompany.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="w-full max-w-5xl mt-6 pt-7 border-t border-gray-200/70"
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-7 px-1">
              <div className="flex items-center gap-3.5">
                <div className="h-14 w-24 flex items-center justify-center bg-white rounded-xl px-2.5 py-1.5 border border-gray-200/80 shadow-sm shrink-0">
                  <img
                    src={selectedCompany.logo}
                    alt={`${selectedCompany.name} logo`}
                    decoding="async"
                    className={`${selectedCompany.headerLogoClass} object-contain`}
                  />
                </div>
                <div className="text-center sm:text-left">
                  <h3 className="text-xl sm:text-2xl font-semibold text-green-900">
                    {selectedCompany.name}
                  </h3>
                  <span className="inline-block mt-1 text-xs font-medium bg-[#D8F7FF] text-green-900 px-3 py-0.5 rounded-full">
                    {selectedCompany.students.length}{" "}
                    {selectedCompany.students.length === 1
                      ? "Alumnus"
                      : "Alumni"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-5 sm:gap-6">
              {selectedCompany.students.map((student) => {
                const hasLinkedIn = Boolean(student.linkedin);
                return (
                  <div
                    key={`${selectedCompany.id}-${student.name}`}
                    className="flex flex-col items-center bg-white border border-gray-100 rounded-2xl p-4 w-full max-w-[230px] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <div className="w-full aspect-square rounded-xl overflow-hidden bg-gray-100">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={student.photo || getimageURL(student.profilePic)}
                        alt={student.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>

                    <div className="w-full mt-3.5 flex flex-col items-center text-center">
                      <p className="font-semibold text-base sm:text-lg text-gray-900 leading-snug">
                        {student.name}
                      </p>
                      <p className="text-sm text-gray-600 mt-0.5">
                        {student.branch} • {student.batch}
                      </p>

                      <div className="mt-3 flex items-center justify-center gap-2.5">
                        <a
                          href={hasLinkedIn ? student.linkedin : "#"}
                          target={hasLinkedIn ? "_blank" : undefined}
                          rel={hasLinkedIn ? "noopener noreferrer" : undefined}
                          onClick={(e) => {
                            if (!hasLinkedIn) e.preventDefault();
                          }}
                          aria-label={
                            hasLinkedIn
                              ? `${student.name} on LinkedIn`
                              : `${student.name} LinkedIn link coming soon`
                          }
                          title={
                            hasLinkedIn
                              ? `View ${student.name} on LinkedIn`
                              : "LinkedIn link coming soon"
                          }
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#0A66C2]/10 text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2]"
                        >
                          <Linkedin size={18} />
                        </a>

                        <a
                          href={`mailto:${student.email}`}
                          aria-label={`Email ${student.name} at ${student.email}`}
                          title={student.email}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#EA4335]/10 text-[#EA4335] hover:bg-[#EA4335] hover:text-white transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA4335]"
                        >
                          <Mail size={18} />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AlumniNetwork;
