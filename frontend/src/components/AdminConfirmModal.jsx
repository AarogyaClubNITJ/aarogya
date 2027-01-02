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
      className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-black/50 p-4 font-Registan backdrop-blur-sm"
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
        className="w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-lg sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border ${
                isDanger
                  ? 'border-[#C0392B]/25 bg-[#C0392B]/[0.06] text-[#C0392B]'
                  : 'border-[#19378C]/20 bg-[#F8FAFC] text-[#19378C]'
              }`}
            >
              <IconAlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            </div>
            <div>
              <h2
                id={titleId}
                className="text-[18px] font-semibold leading-snug text-[#19378C]"
              >
                {title}
              </h2>
              {description && (
                <p
                  id={descriptionId}
                  className="mt-1 text-[14px] font-normal leading-relaxed text-[#718096]"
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
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white text-[#718096] transition-colors hover:border-[#19378C]/40 hover:text-[#19378C] disabled:opacity-50"
          >
            <IconX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {withInput && (
          <label className="mt-4 block">
            {inputLabel && (
              <span className="block text-[13px] font-medium text-[#24364B]">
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
              className="mt-1.5 w-full rounded-2xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-[14px] font-normal text-[#24364B] placeholder:text-[#718096] transition-colors focus:border-[#19378C] focus:outline-none focus:ring-2 focus:ring-[#19378C]/15 disabled:opacity-60"
            />
          </label>
        )}

        <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="inline-flex h-[36px] items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white px-4 text-[13px] font-medium text-[#24364B] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19378C]/25 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`inline-flex h-[36px] items-center justify-center rounded-2xl px-4 text-[13px] font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-60 ${
              isDanger
                ? 'bg-[#C0392B] hover:bg-[#A93226] focus-visible:ring-[#C0392B]/40'
                : 'bg-[#19378C] hover:bg-[#17399D] focus-visible:ring-[#19378C]/40'
            }`}
          >
            {loading ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};

export default AdminConfirmModal;
