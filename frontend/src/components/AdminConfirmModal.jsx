import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { IconAlertTriangle, IconX } from '@tabler/icons-react';

const AdminConfirmModal = ({
  open = false,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
  withInput = false,
  inputLabel = '',
  inputPlaceholder = '',
  initialValue = '',
  onCancel,
  onConfirm,
}) => {
  const [inputValue, setInputValue] = useState(initialValue);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (open) {
      setInputValue(initialValue || '');
    }
  }, [open, initialValue]);

  useEffect(() => {
    if (!open || loading) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  const isDanger = tone === 'danger';

  const handleSubmit = (event) => {
    event.preventDefault();
    if (loading) return;
    onConfirm(inputValue.trim());
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-900/45 p-4 font-sans backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClick={() => {
        if (!loading) onCancel();
      }}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lift"
      >
        <div
          className={`h-1 w-full ${
            isDanger
              ? 'bg-gradient-to-r from-[#E11D48] via-rose-400 to-amber-400'
              : 'bg-gradient-to-r from-[#1D4ED8] via-[#E5A538] to-[#16A34A]'
          }`}
        />
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${
                  isDanger
                    ? 'border-rose-200 bg-[#FFF1F2] text-[#E11D48]'
                    : 'border-blue-200 bg-[#EFF6FF] text-[#1D4ED8]'
                }`}
              >
                <IconAlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id={titleId}
                  className="font-display text-[18px] font-bold leading-snug text-[#1E3A8A]"
                >
                  {title}
                </h2>
                {description && (
                  <p
                    id={descriptionId}
                    className="mt-1 text-[13.5px] leading-relaxed text-slate-500"
                  >
                    {description}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              aria-label="Close confirmation dialog"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700 disabled:opacity-50"
            >
              <IconX className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {withInput && (
            <label className="mt-4 block">
              {inputLabel && (
                <span className="block text-[13px] font-semibold text-slate-700">
                  {inputLabel}
                </span>
              )}
              <textarea
                rows={3}
                autoFocus
                disabled={loading}
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder={inputPlaceholder}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-[14px] text-slate-800 placeholder:text-slate-400 transition-colors focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 disabled:opacity-60"
              />
            </label>
          )}

          <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="inline-flex h-[38px] items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/30 disabled:opacity-50"
            >
              {cancelLabel}
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`inline-flex h-[38px] items-center justify-center rounded-full px-5 text-[13px] font-semibold text-white shadow-sm transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-60 ${
                isDanger
                  ? 'bg-[#E11D48] hover:bg-rose-700 focus-visible:ring-rose-400/50'
                  : 'bg-[#1D4ED8] hover:bg-[#1E3A8A] focus-visible:ring-blue-400/50'
              }`}
            >
              {loading ? 'Please wait…' : confirmLabel}
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
};

export default AdminConfirmModal;
