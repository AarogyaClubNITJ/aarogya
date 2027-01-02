import { useEffect, useRef, useState } from 'react';
import { IconDotsVertical } from '@tabler/icons-react';

const ACTION_BUTTON_VARIANTS = {
  approve:
    'border-emerald-200 bg-[#ECFDF5] text-[#15803D] hover:border-emerald-400 hover:bg-emerald-100 focus-visible:ring-emerald-400/40',
  reject:
    'border-rose-200 bg-[#FFF1F2] text-[#E11D48] hover:border-rose-300 hover:bg-rose-100 focus-visible:ring-rose-400/40',
  edit:
    'border-blue-200 bg-[#EFF6FF] text-[#1D4ED8] hover:border-blue-300 hover:bg-blue-100 focus-visible:ring-blue-400/40',
  neutral:
    'border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-[#EFF6FF] hover:text-[#1E3A8A] focus-visible:ring-blue-400/30',
  hiddenState:
    'border-slate-200 bg-slate-100 text-slate-600 hover:border-blue-300 hover:bg-[#EFF6FF] hover:text-[#1E3A8A] focus-visible:ring-blue-400/30',
  featured:
    'border-amber-300 bg-[#FFFBEB] text-amber-800 hover:border-amber-400 hover:bg-amber-100 focus-visible:ring-amber-400/40',
  danger:
    'border-rose-200 bg-white text-[#E11D48] hover:border-rose-300 hover:bg-[#FFF1F2] focus-visible:ring-rose-400/40',
};

const BASE_BUTTON_CLASSES =
  'inline-flex h-[34px] shrink-0 items-center justify-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100';

/**
 * Standardized compact pill button for admin table row actions.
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
  approve: 'text-[#15803D] hover:bg-[#ECFDF5]',
  reject: 'text-[#E11D48] hover:bg-[#FFF1F2]',
  danger: 'text-[#E11D48] hover:bg-[#FFF1F2]',
  featured: 'text-amber-800 bg-[#FFFBEB]/70 hover:bg-amber-100',
  edit: 'text-[#1D4ED8] hover:bg-[#EFF6FF]',
  neutral: 'text-slate-700 hover:bg-slate-50',
  hiddenState: 'text-slate-600 bg-slate-50 hover:bg-slate-100',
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
        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full border border-slate-200 bg-white p-0 text-slate-600 shadow-sm transition-colors duration-150 hover:border-blue-300 hover:bg-[#EFF6FF] hover:text-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/35 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <IconDotsVertical className="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute right-0 z-40 w-48 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lift ${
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
              className={`flex h-[36px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/30 disabled:cursor-not-allowed disabled:opacity-45 ${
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
