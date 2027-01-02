import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconArrowRight, IconExternalLink, IconX } from '@tabler/icons-react';
import { alumniApi, resolveMediaUrl } from '../utils/alumniApi';
import { isValidExternalUrl } from '../utils/alumniConstants';

const getDismissKey = (popup) =>
  `aarogya_popup_dismissed_${popup._id}_${popup.updatedAt || ''}`;

const isSafeInternalPath = (url) =>
  typeof url === 'string' && url.startsWith('/') && !url.startsWith('//');

const ctaClass =
  'inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#17399D] px-6 py-2.5 text-[14px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(23,57,157,0.65)] ring-1 ring-inset ring-[#D9C08A]/40 transition-colors hover:bg-[#19378C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B89B62]';

export const WebsitePopupCard = ({ popup, posterSrc: posterSrcOverride, onDismiss, visible = true, closeRef, previewMode = false }) => {
  if (!popup) return null;

  const hasInternalLink = isSafeInternalPath(popup.linkUrl);
  const hasExternalLink = !hasInternalLink && isValidExternalUrl(popup.linkUrl);
  const posterSrc = posterSrcOverride !== undefined ? posterSrcOverride : resolveMediaUrl(popup.posterUrl);
  const buttonLabel = popup.linkLabel || 'Learn More';
  const hasBody = Boolean(popup.badge || popup.title || popup.text);
  const imageOnly = Boolean(posterSrc) && !hasBody;
  const hasLink = hasInternalLink || hasExternalLink;

  const handleLinkClick = (event) => {
    if (previewMode) {
      event.preventDefault();
      return;
    }
    onDismiss?.();
  };

  // Image-only: the box shrinks to the picture, so there is no gap or crop.
  // With text: the picture spans the full width of the box.
  const poster = posterSrc && (
    <img
      src={posterSrc}
      alt={popup.title || 'Aarogya announcement poster'}
      className={
        imageOnly
          ? 'block h-auto max-h-[85vh] w-auto max-w-[min(28rem,calc(100vw-3rem))]'
          : 'block h-auto w-full'
      }
    />
  );

  return (
    <div
      className={`relative transition-transform duration-300 ease-out motion-reduce:transition-none ${
        imageOnly ? 'w-fit' : 'w-full max-w-md'
      } ${visible ? 'translate-y-0 scale-100' : 'translate-y-4 scale-95'}`}
      onClick={(event) => event.stopPropagation()}
    >
      {/* Outside the scroll area, so it stays in place */}
      <button
        ref={closeRef}
        type="button"
        onClick={onDismiss}
        aria-label="Close announcement popup"
        className="absolute -right-[18px] -top-[18px] z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#19378C] shadow-md ring-1 ring-[#B89B62]/40 backdrop-blur transition-colors hover:bg-[#17399D] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B89B62]"
      >
        <IconX className="h-4 w-4" stroke={2.25} aria-hidden="true" />
      </button>

      <div
        className={`max-h-[85vh] overflow-y-auto rounded-[28px] shadow-[0_32px_80px_-20px_rgba(3,12,24,0.75)] ${
          imageOnly ? '' : 'bg-white'
        }`}
      >
        {imageOnly && hasInternalLink ? (
          <Link to={popup.linkUrl} onClick={handleLinkClick} aria-label={buttonLabel}>
            {poster}
          </Link>
        ) : imageOnly && hasExternalLink ? (
          <a
            href={popup.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleLinkClick}
            aria-label={buttonLabel}
          >
            {poster}
          </a>
        ) : (
          poster
        )}

        {hasBody && (
          <div
            className={`px-6 pb-6 text-center sm:px-8 ${
              posterSrc ? 'pt-6' : 'pt-8'
            }`}
          >
            {popup.badge && (
              <span className="inline-block rounded-full border border-[#B89B62]/50 bg-[#FBF7EC] px-3.5 py-1 text-[12px] font-semibold text-[#7A6130]">
                {popup.badge}
              </span>
            )}
            {popup.title && (
              <h2 className="mt-3 text-[22px] font-semibold leading-tight text-[#19378C]">
                {popup.title}
              </h2>
            )}
            {popup.title && popup.text && (
              <div className="mx-auto mt-4 h-px w-16 bg-gradient-to-r from-transparent via-[#B89B62] to-transparent" />
            )}
            {popup.text && (
              <p className="mt-4 whitespace-pre-line text-[14px] leading-relaxed text-[#4A5A70]">
                {popup.text}
              </p>
            )}
          </div>
        )}

        {!imageOnly && hasLink && (
          <div className={`px-6 pb-6 sm:px-8 ${hasBody ? '' : 'pt-6'}`}>
            {hasInternalLink ? (
              <Link to={popup.linkUrl} onClick={handleLinkClick} className={ctaClass}>
                <span>{buttonLabel}</span>
                <IconArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            ) : (
              <a
                href={popup.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLinkClick}
                className={ctaClass}
              >
                <span>{buttonLabel}</span>
                <IconExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const WebsitePopup = () => {
  const [popup, setPopup] = useState(null);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    let active = true;
    alumniApi
      .getActivePopup()
      .then((res) => {
        if (!active || !res?.popup) return;
        const item = res.popup;
        try {
          if (sessionStorage.getItem(getDismissKey(item)) === '1') return;
        } catch {
          // Ignore storage restrictions
        }
        setPopup(item);
        setOpen(true);
      })
      .catch(() => {
        // Keep public pages resilient if backend is unreachable
      });

    return () => {
      active = false;
    };
  }, []);

  const dismiss = useCallback(() => {
    if (popup?._id) {
      try {
        sessionStorage.setItem(getDismissKey(popup), '1');
      } catch {
        // Ignore storage restrictions
      }
    }
    setOpen(false);
  }, [popup]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') dismiss();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    const frame = requestAnimationFrame(() => {
      setVisible(true);
      closeRef.current?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, dismiss]);

  if (!open || !popup) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#07182B]/70 p-6 font-Registan backdrop-blur-md transition-opacity duration-300 motion-reduce:transition-none ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={popup.title || 'Aarogya announcement'}
      onClick={dismiss}
    >
      <WebsitePopupCard popup={popup} onDismiss={dismiss} visible={visible} closeRef={closeRef} />
    </div>
  );
};

export default WebsitePopup;