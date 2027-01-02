import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconDeviceDesktop, IconDeviceMobile, IconX } from '@tabler/icons-react';
import { WebsitePopupCard } from './WebsitePopup';

const PopupPreviewModal = ({ popup, posterSrc, onClose }) => {
  const [viewport, setViewport] = useState('desktop');

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const isEmpty = !popup?.badge && !popup?.title && !popup?.text && !posterSrc;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] !m-0 flex flex-col bg-[#07182B]/75 font-Registan backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Website popup live preview"
      onClick={onClose}
    >
      {/* Top Preview Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 bg-[#07182B]/80 px-4 py-3 text-white sm:px-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center rounded-full border border-[#B89B62]/60 bg-[#B89B62]/20 px-3 py-1 text-[12px] font-semibold text-[#F6E6BD]">
            Live Preview
          </span>
          <span className="hidden text-[13px] text-white/75 sm:inline">
            How visitors will see this popup on the website
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-white/15 bg-white/10 p-0.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[12px] font-medium transition-colors ${
                viewport === 'desktop'
                  ? 'bg-white text-[#19378C]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <IconDeviceDesktop className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[12px] font-medium transition-colors ${
                viewport === 'mobile'
                  ? 'bg-white text-[#19378C]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <IconDeviceMobile className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mobile</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup preview"
            className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 text-[13px] font-medium text-white transition-colors hover:bg-white hover:text-[#19378C]"
          >
            <IconX className="h-4 w-4" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Preview Stage */}
      <div className="flex flex-1 items-center justify-center overflow-auto p-6 sm:p-10">
        {isEmpty ? (
          <div
            className="rounded-3xl border border-white/15 bg-white/10 px-6 py-5 text-center text-[14px] text-white/90"
            onClick={(event) => event.stopPropagation()}
          >
            Add a badge, heading, message, or poster image to preview your popup.
          </div>
        ) : viewport === 'mobile' ? (
          <div
            className="relative flex h-[min(680px,calc(100vh-140px))] w-[360px] max-w-full flex-col items-center justify-center rounded-[42px] border-[8px] border-[#0F243D] bg-[#07182B]/70 p-7 shadow-2xl ring-1 ring-white/15"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 h-1.5 w-16 rounded-full bg-white/20" aria-hidden="true" />
            <div className="flex w-full flex-1 items-center justify-center">
              <WebsitePopupCard
                popup={popup}
                posterSrc={posterSrc}
                onDismiss={onClose}
                visible
                previewMode
              />
            </div>
            <p className="mt-3 text-[11px] font-medium text-white/55">
              Mobile view (360 px) · Buttons are disabled in preview
            </p>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center justify-center">
            <WebsitePopupCard
              popup={popup}
              posterSrc={posterSrc}
              onDismiss={onClose}
              visible
              previewMode
            />
            <p className="mt-6 text-[12px] font-medium text-white/60">
              Desktop view · Click outside or press Esc to close · Links are disabled in preview
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default PopupPreviewModal;
