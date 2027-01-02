import Hero from '../components/Hero';
import WhoAreWe from '../components/WhoAreWe';
import WhatWeDo from '../components/WhatWeDo';
import Professors from '../components/Professors';
import Timeline from '../components/Timeline';
import PastSponsors from '../components/PastSponsors';
import JoinCta from '../components/JoinCta';

const Mainpage = () => {
  return (
    <main className="bg-white min-h-screen">
      <Hero />
      <WhoAreWe />
      <WhatWeDo />
      <Timeline />
      <Professors />
      <PastSponsors />
      <JoinCta />
    </main>
  );
};

export default Mainpage;
