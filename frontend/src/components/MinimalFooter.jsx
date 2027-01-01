import { IconBrandInstagram } from '@tabler/icons-react';

const MinimalFooter = () => (
  <footer className="border-t border-[#E5E7EB] bg-white font-Registan text-[#182230]">
    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold text-[#173B70]">Aarogya Club · NIT Jalandhar</p>
      <a
        href="https://www.instagram.com/aarogya_nitj/"
        target="_blank"
        rel="noreferrer"
        aria-label="Aarogya NITJ on Instagram"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#667085] transition-colors hover:text-[#173B70]"
      >
        <IconBrandInstagram className="h-4 w-4 text-[#173B70]" aria-hidden="true" />
        <span>@aarogya_nitj</span>
      </a>
    </div>
  </footer>
);

export default MinimalFooter;
