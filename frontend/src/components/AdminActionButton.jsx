import { useEffect, useRef, useState } from 'react';
import { IconDotsVertical } from '@tabler/icons-react';

const ACTION_BUTTON_VARIANTS = {
  approve:
    'border-[#168A55]/45 bg-transparent text-[#168A55] hover:border-[#168A55] focus-visible:ring-[#168A55]/40',
  reject:
    'border-[#C0392B]/35 bg-transparent text-[#C0392B] hover:border-[#C0392B] focus-visible:ring-[#C0392B]/30',
  edit:
    'border-[#E2E8F0] bg-transparent text-[#12345A] hover:border-[#12345A]/50 focus-visible:ring-[#12345A]/25',
  neutral:
    'border-[#E2E8F0] bg-transparent text-[#24364B] hover:border-[#12345A]/40 focus-visible:ring-[#12345A]/25',
  hiddenState:
    'border-[#CBD5E1] bg-transparent text-[#64748B] hover:border-[#12345A]/40 hover:text-[#24364B] focus-visible:ring-[#12345A]/25',
  featured:
    'border-[#B89B62] bg-transparent text-[#B89B62] hover:border-[#9E824D] focus-visible:ring-[#B89B62]/40',
  danger:
    'border-[#C0392B]/35 bg-transparent text-[#C0392B] hover:border-[#C0392B] focus-visible:ring-[#C0392B]/30',
};

const BASE_BUTTON_CLASSES =
  'inline-flex h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-[8px] border px-2 xl:px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50';

/**
 * Standardized compact button for admin table row actions.
 */
export const AdminActionButton = ({
  variant = 'neutral',
  className = '',
  children,
  ...props
}) => (
  <button
    type="button"
    className={`${BASE_BUTTON_CLASSES} ${
      ACTION_BUTTON_VARIANTS[variant] || ACTION_BUTTON_VARIANTS.neutral
    } ${className}`}
    {...props}
  >
    {children}
  </button>
);

const MENU_ITEM_TONES = {
  approve: 'text-[#168A55] hover:bg-[#168A55]/10',
  reject: 'text-[#C0392B] hover:bg-[#C0392B]/[0.08]',
  danger: 'text-[#C0392B] hover:bg-[#C0392B]/[0.08]',
  featured: 'text-[#12345A] bg-[#B89B62]/10 hover:bg-[#B89B62]/20',
  edit: 'text-[#12345A] hover:bg-[#F8FAFC]',
  neutral: 'text-[#24364B] hover:bg-[#F8FAFC]',
  hiddenState: 'text-[#24364B] bg-[#F8FAFC] hover:bg-[#E2E8F0]/50',
};

/**
 * Compact dropdown menu for admin row actions on smaller viewports.
 */
export const AdminRowActionMenu = ({
  items,
  label = 'Actions',
  disabled = false,
  openUpward = false,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative inline-block text-left ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={label}
        title={label}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-[8px] border border-[#E2E8F0] bg-transparent p-0 text-[#24364B] transition-colors duration-150 hover:border-[#12345A]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12345A]/25 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <IconDotsVertical className="h-4 w-4 shrink-0 text-[#24364B]" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute right-0 z-40 w-44 rounded-[8px] border border-[#E2E8F0] bg-white p-1.5 shadow-sm ${
            openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {items.map((action) => (
            <button
              key={action.key}
              type="button"
              role="menuitem"
              disabled={disabled || action.disabled}
              title={action.title || action.label}
              onClick={() => {
                setOpen(false);
                action.onClick();
              }}
              className={`flex h-[36px] w-full items-center gap-2 rounded-[6px] px-2.5 text-left text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12345A]/25 disabled:cursor-not-allowed disabled:opacity-50 ${
                MENU_ITEM_TONES[action.variant] || MENU_ITEM_TONES.neutral
              }`}
            >
              {action.icon}
              <span>{action.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
