import { IconBrandInstagram } from '@tabler/icons-react';

const MinimalFooter = () => (
  <footer className="border-t border-[#E5E7EB] bg-white font-Registan text-[#182230]">
    <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 px-4 py-5 sm:px-6 lg:px-8 text-center">
      <p className="text-sm font-semibold text-[#19378C]">Aarogya Club · NIT Jalandhar</p>
      <a
        href="https://www.instagram.com/aarogya_nitj/"
        target="_blank"
        rel="noreferrer"
        aria-label="Aarogya NITJ on Instagram"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#667085] transition-colors hover:text-[#17399D]"
      >
        <IconBrandInstagram className="h-4 w-4 text-[#17399D]" aria-hidden="true" />
        <span>@aarogya_nitj</span>
      </a>
    </div>
  </footer>
);

export default MinimalFooter;
