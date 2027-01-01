import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FileUp,
  AlertCircle,
  Loader2,
  Printer,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { GlassButton, GlassLayer, GlassTabs } from '@/components/liquid-glass';

const PORTAL_SCHEDULES_URL = 'https://portal.vhu.edu.vn/student/schedules';

const PLATFORM_OPTIONS = [
  { value: 'desktop', label: 'Máy tính' },
  { value: 'mobile', label: 'Điện thoại' },
];

const DESKTOP_PRINT_SETTINGS = [
  { label: 'Destination', value: 'Save as PDF' },
  { label: 'Pages', value: 'All' },
  { label: 'Layout', value: 'Landscape' },
  { label: 'Paper size', value: 'Tabloid' },
  { label: 'Pages per sheet', value: '1' },
  { label: 'Margins', value: 'Default' },
  { label: 'Scale', value: 'Custom · 100' },
];

const MOBILE_PRINT_SETTINGS = [
  { label: 'Range', value: 'Tất cả trang' },
  { label: 'Paper Size', value: 'Tabloid' },
  { label: 'Orientation', value: 'Landscape' },
  { label: 'Scaling', value: '100%' },
  { label: 'Layout', value: '1 page per sheet' },
];

const GUIDE_LAYER_OPTICS = { shadow: 0 };

function ImageLightbox({
  src,
  alt,
  buttonLabel,
  title,
  dialogWidthClass = 'max-w-md',
  buttonClassName = '',
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-black/[0.055] px-3 py-1.5 text-[12px] font-medium text-neutral-700 transition-colors hover:bg-black/[0.1] active:scale-[0.98] dark:bg-white/[0.1] dark:text-neutral-200 dark:hover:bg-white/[0.16] ${buttonClassName}`}
      >
        <ImageIcon size={13} className="shrink-0 opacity-75" />
        <span>{buttonLabel}</span>
      </button>

      {open &&
        createPortal(
          <div className="modal-backdrop flex! items-center! justify-center! p-4" onClick={() => setOpen(false)}>
            <div
              data-glass-host=""
              role="dialog"
              aria-modal="true"
              aria-label={title}
              onClick={(e) => e.stopPropagation()}
              className={`relative flex w-full flex-col gap-3 rounded-[24px] p-3 shadow-[0_16px_48px_rgb(0_0_0/0.12)] sm:rounded-[30px] sm:p-4 dark:shadow-[0_20px_56px_rgb(0_0_0/0.45)] ${dialogWidthClass}`}
            >
              <GlassLayer
                material="clear"
                surface="liquid"
                swell={false}
                pull={false}
                optics={GUIDE_LAYER_OPTICS}
              />
              <div className="relative z-10 overflow-hidden rounded-[16px] bg-white p-1.5 shadow-sm ring-1 ring-black/[0.06] sm:rounded-[20px] dark:ring-white/[0.1]">
                <img
                  src={src}
                  alt={alt}
                  className="block max-h-[76dvh] w-full rounded-[12px] object-contain sm:rounded-[14px]"
                />
              </div>
              <div className="relative z-10 flex justify-center">
                <GlassButton
                  material="tinted"
                  size="lg"
                  className="w-full justify-center bg-blue-600 text-white"
                  onClick={() => setOpen(false)}
                >
                  Đóng
                </GlassButton>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

function TrackingFace({ variant = 'meh', className = '' }) {
  const svgRef = useRef(null);
  const faceRef = useRef(null);
  const mouthRef = useRef(null);
  const eyesRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let raf = 0;
    let lastTime = 0;
    let targetX = 0;
    let targetY = 0;
    let currFaceX = 0;
    let currFaceY = 0;
    let currMouthX = 0;
    let currMouthY = 0;
    let currEyeX = 0;
    let currEyeY = 0;

    const apply = (el, x, y) => {
      if (el) el.style.transform = `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0)`;
    };

    const tick = (now) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60;
      lastTime = now;

      // Frame-rate independent exponential smoothing (silky at 60/120/144Hz)
      const kFace = 1 - Math.exp(-10 * dt);
      const kMouth = 1 - Math.exp(-13 * dt);
      const kEye = 1 - Math.exp(-18 * dt);

      currFaceX += (targetX * 0.85 - currFaceX) * kFace;
      currFaceY += (targetY * 0.85 - currFaceY) * kFace;
      currMouthX += (targetX * 1.35 - currMouthX) * kMouth;
      currMouthY += (targetY * 1.2 - currMouthY) * kMouth;
      currEyeX += (targetX * 2.2 - currEyeX) * kEye;
      currEyeY += (targetY * 2.0 - currEyeY) * kEye;

      apply(faceRef.current, currFaceX, currFaceY);
      apply(mouthRef.current, currMouthX, currMouthY);
      apply(eyesRef.current, currEyeX, currEyeY);

      const settled =
        Math.abs(targetX * 0.85 - currFaceX) < 0.005 &&
        Math.abs(targetY * 0.85 - currFaceY) < 0.005 &&
        Math.abs(targetX * 2.2 - currEyeX) < 0.005 &&
        Math.abs(targetY * 2.0 - currEyeY) < 0.005;

      if (!settled) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
        lastTime = 0;
      }
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      const el = svgRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy);
      const norm = Math.min(dist / 260, 1);
      // Smooth ease-out curve near the face so there's no harsh snap at center
      const eased = norm * (2 - norm);
      const angle = Math.atan2(dy, dx);
      targetX = Math.cos(angle) * eased;
      targetY = Math.sin(angle) * eased;
      start();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      start();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      width="96"
      height="96"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle ref={faceRef} cx="12" cy="12" r="10" style={{ willChange: 'transform' }} />
      <g ref={mouthRef} style={{ willChange: 'transform' }}>
        {variant === 'smile' ? (
          <path d="M8 14s1.5 2 4 2 4-2 4-2" />
        ) : variant === 'frown' ? (
          <path d="M16 16s-1.5-2-4-2-4 2-4 2" />
        ) : (
          <line x1="9" x2="15" y1="15" y2="15" />
        )}
      </g>
      <g ref={eyesRef} style={{ willChange: 'transform' }}>
        <line x1="9" x2="9.01" y1="9" y2="9" />
        <line x1="15" x2="15.01" y1="9" y2="9" />
      </g>
    </svg>
  );
}

export function UploadZone({
  onFileSelected,
  isLoading,
  isSuccess,
  error,
  guideOpen: controlledGuideOpen,
  onGuideOpenChange,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [internalGuideOpen, setInternalGuideOpen] = useState(false);
  const guideOpen = controlledGuideOpen ?? internalGuideOpen;
  const setGuideOpen = (next) => {
    const value = typeof next === 'function' ? next(guideOpen) : next;
    if (onGuideOpenChange) onGuideOpenChange(value);
    else setInternalGuideOpen(value);
  };
  const [guidePlatform, setGuidePlatform] = useState('desktop');

  const activeSettings =
    guidePlatform === 'desktop' ? DESKTOP_PRINT_SETTINGS : MOBILE_PRINT_SETTINGS;

  const handleFiles = (files) => {
    const file = files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      onFileSelected(null, 'Vui lòng chọn tệp định dạng PDF (.pdf).');
      return;
    }
    onFileSelected(file);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-5.5rem)] max-w-2xl flex-col items-center justify-center px-3.5 py-5 sm:min-h-[75vh] sm:px-4 sm:py-8">
      <div
        className={`grid w-full transition-[grid-template-rows,opacity,transform,margin] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          guideOpen
            ? 'pointer-events-none mb-0 grid-rows-[0fr] scale-[0.96] opacity-0'
            : 'mb-4 grid-rows-[1fr] scale-100 opacity-100 sm:mb-5'
        }`}
      >
        <div className={guideOpen ? 'overflow-hidden' : 'overflow-visible'}>
          <div
            data-glass-host=""
            className={`relative w-full cursor-pointer rounded-[26px] px-5 py-10 text-center transition-transform duration-200 sm:rounded-[32px] sm:px-8 sm:py-14 ${
              dragging ? 'scale-[1.015]' : ''
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
          >
            <GlassLayer material="clear" surface="liquid" swell={false} pull={false} />
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              hidden
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = '';
              }}
            />

            <div className="relative z-10 flex flex-col items-center">
              <div className="relative mb-5 flex size-20 scale-[0.86] items-center justify-center sm:mb-6 sm:size-24 sm:scale-100">
                <TrackingFace
                  variant="meh"
                  className={`absolute text-blue-600 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] dark:text-blue-400 ${
                    !isLoading && !isSuccess && !error
                      ? 'scale-100 opacity-100 blur-0'
                      : 'pointer-events-none scale-75 opacity-0 blur-[3px]'
                  }`}
                />
                <Loader2
                  size={84}
                  strokeWidth={1.6}
                  className={`absolute animate-spin text-blue-600 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] dark:text-blue-400 ${
                    isLoading && !isSuccess
                      ? 'scale-100 opacity-100 blur-0'
                      : 'pointer-events-none scale-75 opacity-0 blur-[3px]'
                  }`}
                />
                <TrackingFace
                  variant="smile"
                  className={`absolute text-emerald-600 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] dark:text-emerald-400 ${
                    isSuccess
                      ? 'scale-110 opacity-100 blur-0'
                      : 'pointer-events-none scale-50 opacity-0 blur-[4px]'
                  }`}
                />
                <TrackingFace
                  variant="frown"
                  className={`absolute text-red-500 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] dark:text-red-400 ${
                    !isLoading && !isSuccess && Boolean(error)
                      ? 'scale-105 opacity-100 blur-0'
                      : 'pointer-events-none scale-50 opacity-0 blur-[4px]'
                  }`}
                />
              </div>

              <p className="mb-6 max-w-md text-[13px] leading-relaxed opacity-70 sm:mb-7 sm:text-sm">
                Kéo thả tệp PDF thời khóa biểu vào đây hoặc nhấn nút bên dưới để chọn tệp từ thiết bị của bạn.
              </p>

              <div onClick={(e) => e.stopPropagation()}>
                <GlassButton
                  material="tinted"
                  size="lg"
                  disabled={isLoading}
                  className="bg-blue-600 text-white"
                  icon={isLoading ? <Loader2 size={17} className="animate-spin" /> : <FileUp size={17} />}
                  onClick={() => inputRef.current?.click()}
                >
                  {isLoading ? 'Đang đọc PDF...' : 'Chọn tệp PDF'}
                </GlassButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section
        data-glass-host=""
        aria-label="Hướng dẫn xuất file PDF từ VHU Portal"
        className="relative w-full origin-top rounded-[22px] px-4 py-3 text-left shadow-[0_6px_24px_rgb(0_0_0/0.045)] transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:rounded-[26px] sm:px-6 sm:py-3.5 dark:shadow-[0_8px_28px_rgb(0_0_0/0.25)]"
      >
        <GlassLayer
          material="clear"
          surface="liquid"
          swell={false}
          pull={false}
          optics={GUIDE_LAYER_OPTICS}
        />
        <div className="relative z-10">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              aria-expanded={guideOpen}
              onClick={() => setGuideOpen((v) => !v)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 py-0.5 text-left transition-opacity hover:opacity-80 sm:gap-2.5"
            >
              <Printer size={16} className="shrink-0 text-blue-600 dark:text-blue-400" />
              <span className="truncate text-[13.5px] font-semibold tracking-tight sm:text-[14px]">
                Hướng dẫn xuất file PDF
              </span>
            </button>

            {guideOpen ? (
              <GlassButton
                size="sm"
                className="size-8! shrink-0 px-0!"
                onClick={() => setGuideOpen(false)}
                aria-label="Đóng hướng dẫn"
                icon={<X size={15} />}
              />
            ) : (
              <GlassButton
                asChild
                material="tinted"
                size="sm"
                className="shrink-0 bg-blue-600 px-3! text-[12px]! text-white sm:px-4! sm:text-[13px]!"
              >
                <a
                  href={PORTAL_SCHEDULES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                >
                  Mở cổng VHU
                </a>
              </GlassButton>
            )}
          </div>

          <div
            className={`grid origin-top transition-[grid-template-rows,opacity,transform] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              guideOpen
                ? 'grid-rows-[1fr] scale-100 opacity-100'
                : 'grid-rows-[0fr] scale-[0.985] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <div className="mt-4 flex flex-col gap-4 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <GlassTabs
                    aria-label="Chọn thiết bị xuất PDF"
                    size="sm"
                    surface="liquid"
                    value={guidePlatform}
                    onValueChange={setGuidePlatform}
                    options={PLATFORM_OPTIONS}
                  />
                  <ImageLightbox
                    src={
                      guidePlatform === 'desktop'
                        ? `${import.meta.env.BASE_URL}guide-desktop-print.png`
                        : `${import.meta.env.BASE_URL}guide-ios-print.png`
                    }
                    alt={
                      guidePlatform === 'desktop'
                        ? 'Ảnh minh họa cài đặt Print trên máy tính'
                        : 'Ảnh minh họa cài đặt Options trên điện thoại'
                    }
                    buttonLabel="Xem ảnh minh họa"
                    title={
                      guidePlatform === 'desktop'
                        ? 'Cài đặt Print trên máy tính'
                        : 'Cài đặt Options trên điện thoại'
                    }
                    buttonClassName="px-2.5! text-[11.5px]! sm:px-3! sm:text-[12px]!"
                    dialogWidthClass={
                      guidePlatform === 'desktop' ? 'max-w-[340px]' : 'max-w-[400px]'
                    }
                  />
                </div>

                <ol className="space-y-3 text-[12.5px] leading-relaxed text-neutral-700 sm:text-[13px] dark:text-neutral-200/90">
                  <li className="flex gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-[11px] font-semibold tabular-nums dark:bg-white/[0.12]">
                      1
                    </span>
                    <span className="min-w-0">
                      Vào{' '}
                      <a
                        href={PORTAL_SCHEDULES_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all font-medium text-blue-600 underline decoration-blue-600/30 underline-offset-2 hover:decoration-blue-600 sm:break-normal dark:text-blue-400 dark:decoration-blue-400/40"
                      >
                        portal.vhu.edu.vn/student/schedules
                      </a>{' '}
                      và chọn tab <strong>TKB PHÒNG</strong>.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-[11px] font-semibold tabular-nums dark:bg-white/[0.12]">
                      2
                    </span>
                    <span>
                      Chọn <strong>Năm học</strong>, <strong>Học kỳ</strong> rồi bấm{' '}
                      <strong>In thời khóa biểu</strong>.
                    </span>
                  </li>
                  <li className="flex flex-col gap-2">
                    <div className="flex gap-2.5">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-[11px] font-semibold tabular-nums dark:bg-white/[0.12]">
                        3
                      </span>
                      <span>
                        {guidePlatform === 'desktop' ? (
                          <>
                            Trong hộp thoại <strong>Print</strong> (mở <strong>More settings</strong>),
                            chỉnh đúng các mục sau:
                          </>
                        ) : (
                          <>
                            Trong màn hình <strong>Options</strong>, chỉnh đúng các mục sau:
                          </>
                        )}
                      </span>
                    </div>
                    <dl className="divide-y divide-black/[0.055] rounded-[16px] bg-black/[0.03] px-3 ring-1 ring-black/[0.04] sm:ml-7 sm:rounded-[18px] sm:px-3.5 dark:divide-white/[0.07] dark:bg-white/[0.06] dark:ring-white/[0.07]">
                      {activeSettings.map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between gap-3 py-2 text-[12px] sm:gap-4 sm:text-[12.5px]"
                        >
                          <dt className="text-neutral-500 dark:text-neutral-400">{item.label}</dt>
                          <dd className="text-right font-semibold tabular-nums text-neutral-900 dark:text-white">
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    {guidePlatform === 'desktop' && (
                      <p className="text-[11.5px] opacity-55 sm:ml-7">
                        Giữ nguyên mặc định <strong>Headers and footers</strong> và{' '}
                        <strong>Background graphics</strong>.
                      </p>
                    )}
                  </li>
                  <li className="flex gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-[11px] font-semibold tabular-nums dark:bg-white/[0.12]">
                      4
                    </span>
                    <span>
                      {guidePlatform === 'desktop' ? (
                        <>
                          Bấm <strong>Save</strong> để lưu file PDF, rồi kéo thả hoặc bấm{' '}
                          <strong>Chọn tệp PDF</strong> ở trên.
                        </>
                      ) : (
                        <>
                          Bấm biểu tượng <strong>Chia sẻ (Share)</strong> góc trên bên phải →{' '}
                          <strong>Lưu vào Tệp (Save to Files)</strong>, rồi tải file PDF đó lên ở
                          trên.
                        </>
                      )}
                    </span>
                  </li>
                </ol>

                <div className="flex flex-col items-stretch justify-between gap-2.5 rounded-[16px] bg-black/[0.03] px-3 py-2.5 text-[12px] leading-relaxed text-neutral-600 ring-1 ring-black/[0.04] sm:flex-row sm:items-center sm:gap-3 sm:rounded-[18px] sm:px-3.5 dark:bg-white/[0.06] dark:text-neutral-300 dark:ring-white/[0.07]">
                  <p className="flex min-w-0 flex-1 items-center gap-2">
                    <AlertCircle size={14} className="shrink-0 opacity-60" />
                    <span className="text-balance">
                      <strong className="font-semibold text-neutral-900 dark:text-white">
                        Lưu ý:
                      </strong>{' '}
                      Đảm bảo PDF đủ cột, không bị cắt chữ.
                      <br className="hidden sm:block" /> Nếu bị cắt, giảm{' '}
                      <strong className="font-semibold text-neutral-900 dark:text-white">
                        {guidePlatform === 'desktop' ? 'Scale' : 'Scaling'}
                      </strong>{' '}
                      xuống{' '}
                      <strong className="font-semibold text-neutral-900 dark:text-white">
                        80–95%
                      </strong>
                      .
                    </span>
                  </p>
                  <ImageLightbox
                    src={`${import.meta.env.BASE_URL}guide-preview-sample.png`}
                    alt="Ảnh mẫu bản xem trước PDF đầy đủ tất cả các cột từ STT đến Địa chỉ"
                    buttonLabel="Xem ảnh mẫu"
                    title="Mẫu bản xem trước PDF đầy đủ"
                    dialogWidthClass="max-w-4xl"
                    buttonClassName="shrink-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
