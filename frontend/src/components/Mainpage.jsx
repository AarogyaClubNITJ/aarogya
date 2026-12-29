import Hero from './Hero';
import WhoAreWe from './WhoAreWe';
import WhatWeDo from './WhatWeDo';
import Professors from './Professors';
import Timeline from './Timeline';

const Mainpage = () => {
  return (
    <main className="bg-white min-h-screen">
      <Hero />
      <WhoAreWe />
      <WhatWeDo />
      <Timeline />
      <Professors />
    </main>
  );
};

export default Mainpage;
