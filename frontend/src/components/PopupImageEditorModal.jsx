import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  IconCheck,
  IconFlipHorizontal,
  IconFlipVertical,
  IconRefresh,
  IconRotate2,
  IconRotateClockwise2,
  IconX,
} from '@tabler/icons-react';

const ASPECT_PRESETS = [
  { label: 'Free', value: null },
  { label: '1:1', value: 1 },
  { label: '4:5', value: 4 / 5 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
];

const MIN_CROP_FRACTION = 0.08;

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

const buildCropForAspect = (imgWidth, imgHeight, aspect) => {
  if (!aspect) {
    return { x: 0, y: 0, w: 1, h: 1 };
  }
  const imgRatio = imgWidth / imgHeight;
  if (imgRatio > aspect) {
    const w = aspect / imgRatio;
    return { x: (1 - w) / 2, y: 0, w, h: 1 };
  }
  const h = imgRatio / aspect;
  return { x: 0, y: (1 - h) / 2, w: 1, h };
};

const renderTransformedCanvas = (sourceImg, rotationDeg, flipH, flipV) => {
  const rad = (rotationDeg * Math.PI) / 180;
  const swapped = Math.abs(rotationDeg % 180) === 90;
  const width = swapped ? sourceImg.naturalHeight : sourceImg.naturalWidth;
  const height = swapped ? sourceImg.naturalWidth : sourceImg.naturalHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.translate(width / 2, height / 2);
  ctx.rotate(rad);
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  ctx.drawImage(sourceImg, -sourceImg.naturalWidth / 2, -sourceImg.naturalHeight / 2);
  return canvas;
};

const PopupImageEditorModal = ({ imageSrc, fileName = 'popup-poster', onCancel, onApply }) => {
  const [sourceImg, setSourceImg] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [rotation, setRotation] = useState(0); // multiples of 90
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [aspect, setAspect] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 1, h: 1 });
  const [workingCanvas, setWorkingCanvas] = useState(null);
  const [workingPreviewUrl, setWorkingPreviewUrl] = useState('');
  const [applying, setApplying] = useState(false);

  const stageRef = useRef(null);
  const dragRef = useRef(null);

  // Load image (with anonymous CORS so existing Cloudinary images can be edited too)
  useEffect(() => {
    let cancelled = false;
    setLoadError('');
    setSourceImg(null);

    const img = new Image();
    if (/^https?:\/\//.test(imageSrc)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (!cancelled) setSourceImg(img);
    };
    img.onerror = () => {
      if (!cancelled) {
        setLoadError('Unable to load this image for editing. If it is an external URL, upload the file directly instead.');
      }
    };
    img.src = imageSrc;

    return () => {
      cancelled = true;
    };
  }, [imageSrc]);

  // Close on Escape
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !applying) {
        event.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onCancel, applying]);

  // Rebuild working canvas whenever rotation/flip changes
  useEffect(() => {
    if (!sourceImg) return undefined;
    const canvas = renderTransformedCanvas(sourceImg, rotation, flipH, flipV);
    setWorkingCanvas(canvas);
    const dataUrl = canvas.toDataURL('image/webp', 0.92);
    setWorkingPreviewUrl(dataUrl);
    return undefined;
  }, [sourceImg, rotation, flipH, flipV]);

  const handleSelectAspect = (nextAspect) => {
    setAspect(nextAspect);
    if (workingCanvas) {
      setCrop(buildCropForAspect(workingCanvas.width, workingCanvas.height, nextAspect));
    }
  };

  const rotateBy = (delta) => {
    setRotation((cur) => (cur + delta + 360) % 360);
    setCrop({ x: 0, y: 0, w: 1, h: 1 });
    setAspect(null);
  };

  const handleReset = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setBrightness(100);
    setContrast(100);
    setAspect(null);
    setCrop({ x: 0, y: 0, w: 1, h: 1 });
  };

  const startDrag = (mode, event) => {
    event.preventDefault();
    event.stopPropagation();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    dragRef.current = {
      mode,
      startX: event.clientX,
      startY: event.clientY,
      startCrop: { ...crop },
      stageWidth: rect.width,
      stageHeight: rect.height,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = useCallback(
    (event) => {
      const drag = dragRef.current;
      if (!drag) return;

      const dx = (event.clientX - drag.startX) / drag.stageWidth;
      const dy = (event.clientY - drag.startY) / drag.stageHeight;
      const s = drag.startCrop;
      const stageRatio = drag.stageWidth / drag.stageHeight;

      if (drag.mode === 'move') {
        const x = clamp(s.x + dx, 0, 1 - s.w);
        const y = clamp(s.y + dy, 0, 1 - s.h);
        setCrop({ ...s, x, y });
        return;
      }

      let x = s.x;
      let y = s.y;
      let w = s.w;
      let h = s.h;

      if (drag.mode.includes('w')) {
        const nextX = clamp(s.x + dx, 0, s.x + s.w - MIN_CROP_FRACTION);
        w = s.w + (s.x - nextX);
        x = nextX;
      }
      if (drag.mode.includes('e')) {
        w = clamp(s.w + dx, MIN_CROP_FRACTION, 1 - s.x);
      }
      if (drag.mode.includes('n')) {
        const nextY = clamp(s.y + dy, 0, s.y + s.h - MIN_CROP_FRACTION);
        h = s.h + (s.y - nextY);
        y = nextY;
      }
      if (drag.mode.includes('s')) {
        h = clamp(s.h + dy, MIN_CROP_FRACTION, 1 - s.y);
      }

      if (aspect) {
        // Lock aspect ratio in real pixel proportions
        const targetH = (w * stageRatio) / aspect;
        if (drag.mode.includes('n')) {
          const anchorBottom = s.y + s.h;
          const clampedH = Math.min(targetH, anchorBottom);
          const clampedW = (clampedH * aspect) / stageRatio;
          h = Math.max(MIN_CROP_FRACTION, clampedH);
          w = Math.max(MIN_CROP_FRACTION, clampedW);
          y = anchorBottom - h;
          if (drag.mode.includes('w')) x = s.x + s.w - w;
        } else {
          const clampedH = Math.min(targetH, 1 - y);
          const clampedW = (clampedH * aspect) / stageRatio;
          h = Math.max(MIN_CROP_FRACTION, clampedH);
          w = Math.max(MIN_CROP_FRACTION, clampedW);
          if (drag.mode.includes('w')) x = s.x + s.w - w;
        }
        x = clamp(x, 0, 1 - w);
        y = clamp(y, 0, 1 - h);
      }

      setCrop({ x, y, w, h });
    },
    [aspect]
  );

  const stopDrag = useCallback(() => {
    dragRef.current = null;
  }, []);

  useEffect(() => {
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', stopDrag);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', stopDrag);
    };
  }, [handlePointerMove, stopDrag]);

  const handleApply = async () => {
    if (!workingCanvas) return;
    setApplying(true);
    setLoadError('');

    try {
      const sx = Math.round(crop.x * workingCanvas.width);
      const sy = Math.round(crop.y * workingCanvas.height);
      const sw = Math.max(1, Math.round(crop.w * workingCanvas.width));
      const sh = Math.max(1, Math.round(crop.h * workingCanvas.height));

      const outCanvas = document.createElement('canvas');
      outCanvas.width = sw;
      outCanvas.height = sh;
      const ctx = outCanvas.getContext('2d');
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      ctx.drawImage(workingCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

      const blob = await new Promise((resolve, reject) => {
        outCanvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Failed to export edited image.'))),
          'image/webp',
          0.92
        );
      });

      const baseName = fileName.replace(/\.[^.]+$/, '') || 'popup-poster';
      const editedFile = new File([blob], `${baseName}-edited.webp`, { type: 'image/webp' });
      onApply(editedFile);
    } catch {
      setLoadError(
        'Could not export this image. External URLs without CORS access cannot be cropped in the browser — please upload the image file first.'
      );
      setApplying(false);
    }
  };

  const outWidth = workingCanvas ? Math.max(1, Math.round(crop.w * workingCanvas.width)) : 0;
  const outHeight = workingCanvas ? Math.max(1, Math.round(crop.h * workingCanvas.height)) : 0;

  return createPortal(
    <div
      className="fixed inset-0 z-[70] !m-0 flex items-center justify-center bg-slate-950/75 p-3 font-sans backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Edit popup poster image"
      onClick={() => !applying && onCancel()}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#E5EAF0] bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5EAF0] px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-[18px] font-bold text-[#1E3A8A]">Edit Poster Image</h2>
            <p className="text-[12px] text-[#718096]">
              Crop, rotate, flip, and tune your poster before uploading (saved as compressed WebP).
            </p>
          </div>
          <button
            type="button"
            disabled={applying}
            onClick={onCancel}
            aria-label="Close image editor"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5EAF0] text-[#718096] transition-colors hover:border-[#19378C] hover:text-[#19378C] disabled:opacity-50"
          >
            <IconX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Workspace */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {loadError && (
            <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
              {loadError}
            </div>
          )}

          {/* Crop Stage */}
          <div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-[#E5EAF0] bg-[#0F1E33] p-4 sm:min-h-[360px]">
            {workingPreviewUrl ? (
              <div
                ref={stageRef}
                className="relative inline-block max-h-[46vh] select-none touch-none overflow-hidden rounded-lg"
              >
                <img
                  src={workingPreviewUrl}
                  alt="Editable poster"
                  draggable={false}
                  style={{ filter: `brightness(${brightness}%) contrast(${contrast}%)` }}
                  className="block max-h-[46vh] w-auto max-w-full select-none"
                />

                {/* Dim outside crop area */}
                <div
                  className="pointer-events-none absolute inset-0"
                  aria-hidden="true"
                >
                  <div
                    className="absolute bg-black/55"
                    style={{ top: 0, left: 0, right: 0, height: `${crop.y * 100}%` }}
                  />
                  <div
                    className="absolute bg-black/55"
                    style={{ top: `${(crop.y + crop.h) * 100}%`, left: 0, right: 0, bottom: 0 }}
                  />
                  <div
                    className="absolute bg-black/55"
                    style={{
                      top: `${crop.y * 100}%`,
                      left: 0,
                      width: `${crop.x * 100}%`,
                      height: `${crop.h * 100}%`,
                    }}
                  />
                  <div
                    className="absolute bg-black/55"
                    style={{
                      top: `${crop.y * 100}%`,
                      left: `${(crop.x + crop.w) * 100}%`,
                      right: 0,
                      height: `${crop.h * 100}%`,
                    }}
                  />
                </div>

                {/* Draggable Crop Box */}
                <div
                  onPointerDown={(e) => startDrag('move', e)}
                  style={{
                    left: `${crop.x * 100}%`,
                    top: `${crop.y * 100}%`,
                    width: `${crop.w * 100}%`,
                    height: `${crop.h * 100}%`,
                  }}
                  className="absolute cursor-move border-2 border-white shadow-[0_0_0_1px_rgba(25,55,140,0.45)]"
                >
                  {/* Rule of thirds grid */}
                  <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                    {Array.from({ length: 9 }).map((_, idx) => (
                      <div key={idx} className="border border-white/25" />
                    ))}
                  </div>

                  {/* Corner resize handles */}
                  {[
                    ['nw', '-left-1.5 -top-1.5 cursor-nwse-resize'],
                    ['ne', '-right-1.5 -top-1.5 cursor-nesw-resize'],
                    ['sw', '-left-1.5 -bottom-1.5 cursor-nesw-resize'],
                    ['se', '-right-1.5 -bottom-1.5 cursor-nwse-resize'],
                  ].map(([dir, posClass]) => (
                    <span
                      key={dir}
                      onPointerDown={(e) => startDrag(dir, e)}
                      className={`absolute h-4 w-4 rounded-sm border border-[#19378C] bg-white shadow ${posClass}`}
                    />
                  ))}
                </div>
              </div>
            ) : !loadError ? (
              <p className="text-[14px] text-white/75">Loading image…</p>
            ) : null}
          </div>

          {/* Controls */}
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Aspect Ratio */}
            <div className="lg:col-span-5">
              <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#718096]">
                Crop Aspect Ratio
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ASPECT_PRESETS.map((preset) => {
                  const active = aspect === preset.value;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleSelectAspect(preset.value)}
                      className={`h-8 rounded-xl border px-3 text-[12px] font-medium transition-colors ${
                        active
                          ? 'border-[#19378C] bg-[#19378C] text-white'
                          : 'border-[#E5EAF0] bg-white text-[#19378C] hover:border-[#19378C]/50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rotate / Flip / Reset */}
            <div className="lg:col-span-7">
              <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#718096]">
                Transform
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => rotateBy(-90)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-white px-3 text-[12px] font-medium text-[#19378C] hover:border-[#19378C]/50"
                >
                  <IconRotate2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Rotate Left</span>
                </button>
                <button
                  type="button"
                  onClick={() => rotateBy(90)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-white px-3 text-[12px] font-medium text-[#19378C] hover:border-[#19378C]/50"
                >
                  <IconRotateClockwise2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Rotate Right</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH((v) => !v)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-3 text-[12px] font-medium transition-colors ${
                    flipH
                      ? 'border-[#19378C] bg-[#19378C] text-white'
                      : 'border-[#E5EAF0] bg-white text-[#19378C] hover:border-[#19378C]/50'
                  }`}
                >
                  <IconFlipHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Flip H</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((v) => !v)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-3 text-[12px] font-medium transition-colors ${
                    flipV
                      ? 'border-[#19378C] bg-[#19378C] text-white'
                      : 'border-[#E5EAF0] bg-white text-[#19378C] hover:border-[#19378C]/50'
                  }`}
                >
                  <IconFlipVertical className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Flip V</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] px-3 text-[12px] font-medium text-[#718096] hover:border-[#19378C]/40 hover:text-[#19378C]"
                >
                  <IconRefresh className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Brightness & Contrast */}
            <label className="block lg:col-span-6">
              <div className="flex items-center justify-between text-[12px] font-medium text-[#19378C]">
                <span>Brightness</span>
                <span className="text-[#718096]">{brightness}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="150"
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#19378C]"
              />
            </label>

            <label className="block lg:col-span-6">
              <div className="flex items-center justify-between text-[12px] font-medium text-[#19378C]">
                <span>Contrast</span>
                <span className="text-[#718096]">{contrast}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="150"
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="mt-1.5 w-full accent-[#19378C]"
              />
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EAF0] bg-[#F7F9FC] px-5 py-3.5 sm:px-6">
          <p className="text-[12px] font-medium text-[#718096]">
            {outWidth > 0 ? `Output: ${outWidth} × ${outHeight} px` : 'Ready'}
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={applying}
              onClick={onCancel}
              className="rounded-xl border border-[#E5EAF0] bg-white px-4 py-2 text-[13px] font-medium text-[#19378C] transition-colors hover:border-[#19378C] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={applying || !workingCanvas}
              onClick={handleApply}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#19378C] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#17399D] disabled:opacity-50"
            >
              <IconCheck className="h-4 w-4" aria-hidden="true" />
              <span>{applying ? 'Applying…' : 'Apply Edit'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default PopupImageEditorModal;
