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
    container: 'border-emerald-300 bg-emerald-50 text-emerald-950 shadow-emerald-900/10',
    iconWrap: 'bg-emerald-600 text-white',
    progress: 'bg-emerald-600',
    close: 'text-emerald-700 hover:bg-emerald-200/70 hover:text-emerald-950',
    Icon: IconCircleCheck,
    role: 'status',
  },
  error: {
    container: 'border-red-300 bg-red-50 text-red-950 shadow-red-900/10',
    iconWrap: 'bg-red-600 text-white',
    progress: 'bg-red-600',
    close: 'text-red-700 hover:bg-red-200/70 hover:text-red-950',
    Icon: IconAlertCircle,
    role: 'alert',
  },
  info: {
    container: 'border-blue-300 bg-blue-50 text-blue-950 shadow-blue-900/10',
    iconWrap: 'bg-[#19378C] text-white',
    progress: 'bg-[#19378C]',
    close: 'text-[#19378C] hover:bg-blue-200/70 hover:text-blue-950',
    Icon: IconInfoCircle,
    role: 'status',
  },
};

export const calculateToastDuration = (message = '') => {
  const len = String(message).trim().length;
  return Math.max(5000, Math.min(12000, 3500 + len * 45));
};

const ToastItem = ({ toast, onDismiss }) => {
  const theme = THEMES[toast.type] || THEMES.info;
  const Icon = theme.Icon;
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(toast.duration);
  const startedAtRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (paused) return undefined;
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      onDismiss(toast.id);
    }, remainingRef.current);

    return () => {
      clearTimeout(timerRef.current);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    };
  }, [paused, toast.id, onDismiss]);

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
      className={`pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border shadow-lg backdrop-blur-sm font-Registan ${theme.container}`}
    >
      <div className="flex items-start gap-3 px-4 py-3.5">
        <span
          className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${theme.iconWrap}`}
        >
          <Icon className="h-4 w-4" stroke={2.2} aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          {toast.title && (
            <p className="text-[13px] font-semibold leading-snug">{toast.title}</p>
          )}
          <p className={`${toast.title ? 'mt-0.5' : ''} break-words text-[13px] font-medium leading-snug`}>
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          aria-label="Dismiss notification"
          className={`-mr-1 -mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${theme.close}`}
        >
          <IconX className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Auto-dismiss progress bar */}
      <div className="h-1 w-full bg-black/5">
        <div
          className={`h-full origin-left ${theme.progress}`}
          style={{
            animationName: 'aarogya-toast-shrink',
            animationDuration: `${toast.duration}ms`,
            animationTimingFunction: 'linear',
            animationFillMode: 'forwards',
            animationPlayState: paused ? 'paused' : 'running',
          }}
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
