import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  IconAlertCircle,
  IconCircleCheck,
  IconInfoCircle,
  IconX,
} from '@tabler/icons-react';

const ToastContext = createContext(null);

const MAX_TOASTS = 5;

const THEMES = {
  success: {
    container: 'border-emerald-200 bg-[#ECFDF5] text-emerald-950 shadow-emerald-900/10',
    iconWrap: 'bg-[#15803D] text-white',
    progress: 'bg-[#15803D]',
    close: 'text-emerald-700 hover:bg-emerald-200/70 hover:text-emerald-950',
    Icon: IconCircleCheck,
    role: 'status',
  },
  error: {
    container: 'border-rose-200 bg-[#FFF1F2] text-rose-950 shadow-rose-900/10',
    iconWrap: 'bg-[#E11D48] text-white',
    progress: 'bg-[#E11D48]',
    close: 'text-rose-700 hover:bg-rose-200/70 hover:text-rose-950',
    Icon: IconAlertCircle,
    role: 'alert',
  },
  info: {
    container: 'border-blue-200 bg-[#EFF6FF] text-blue-950 shadow-blue-900/10',
    iconWrap: 'bg-[#1D4ED8] text-white',
    progress: 'bg-[#1D4ED8]',
    close: 'text-[#1D4ED8] hover:bg-blue-200/70 hover:text-[#1E3A8A]',
    Icon: IconInfoCircle,
    role: 'status',
  },
};

export const calculateToastDuration = (message = '') => {
  const len = String(message).trim().length;
  return Math.max(4500, Math.min(10000, 3200 + len * 40));
};

const ToastItem = ({ toast, onDismiss }) => {
  const theme = THEMES[toast.type] || THEMES.info;
  const Icon = theme.Icon;
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(1);
  const remainingRef = useRef(toast.duration);
  const startedAtRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (paused) return undefined;
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      onDismiss(toast.id);
    }, remainingRef.current);

    const rafTick = () => {
      const elapsed = Date.now() - startedAtRef.current;
      const left = Math.max(0, remainingRef.current - elapsed);
      setProgress(left / toast.duration);
    };
    const interval = setInterval(rafTick, 50);

    return () => {
      clearTimeout(timerRef.current);
      clearInterval(interval);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
      setProgress(remainingRef.current / toast.duration);
    };
  }, [paused, toast.id, toast.duration, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.94, transition: { duration: 0.18 } }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      role={theme.role}
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border font-sans shadow-lift backdrop-blur-sm ${theme.container}`}
    >
      <div className="flex items-start gap-3 px-4 py-3.5">
        <span
          className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${theme.iconWrap}`}
        >
          <Icon className="h-4 w-4" stroke={2.2} aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          {toast.title && (
            <p className="font-display text-[13px] font-bold leading-snug">{toast.title}</p>
          )}
          <p className={`${toast.title ? 'mt-0.5' : ''} break-words text-[13px] font-medium leading-snug`}>
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Dismiss notification"
          className={`-mr-1 -mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${theme.close}`}
        >
          <IconX className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Auto-dismiss progress bar */}
      <div className="h-1 w-full bg-black/5">
        <div
          className={`h-full origin-left transition-transform duration-75 ease-linear ${theme.progress}`}
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </motion.div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const idCounterRef = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((message, options = {}) => {
    const text = String(message || '').trim();
    if (!text) return null;

    const type = ['success', 'error', 'info'].includes(options.type)
      ? options.type
      : 'info';
    const duration =
      typeof options.duration === 'number' && options.duration > 0
        ? options.duration
        : calculateToastDuration(`${options.title || ''} ${text}`);

    idCounterRef.current += 1;
    const id = `toast-${Date.now()}-${idCounterRef.current}`;

    setToasts((prev) => [
      ...prev.slice(-(MAX_TOASTS - 1)),
      { id, type, title: options.title || '', message: text, duration },
    ]);
    return id;
  }, []);

  const api = useMemo(
    () => ({
      notify,
      dismiss,
      success: (message, options = {}) => notify(message, { ...options, type: 'success' }),
      error: (message, options = {}) => notify(message, { ...options, type: 'error' }),
      info: (message, options = {}) => notify(message, { ...options, type: 'info' }),
    }),
    [notify, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            aria-label="Notifications"
            className="pointer-events-none fixed right-4 top-4 z-[90] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:right-5 sm:top-5"
          >
            <AnimatePresence initial={false}>
              {toasts.map((toast) => (
                <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
              ))}
            </AnimatePresence>
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider.');
  }
  return ctx;
};
