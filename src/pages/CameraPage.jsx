import { useEffect, useRef, useState } from 'react';
import { deletePhoto, listPhotos } from '../db/photos.js';

const EFFECTS = [
  { id: 'normal', label: 'Normal', css: 'none' },
  { id: 'grayscale', label: 'Gray', css: 'grayscale(1)' },
  { id: 'sepia', label: 'Sepia', css: 'sepia(1)' },
  { id: 'invert', label: 'Invert', css: 'invert(1)' },
  { id: 'bright', label: 'Bright', css: 'brightness(1.4)' },
  { id: 'dark', label: 'Dark', css: 'brightness(0.6)' },
  { id: 'contrast', label: 'Contrast', css: 'contrast(1.6)' },
  { id: 'saturate', label: 'Vivid', css: 'saturate(2)' },
  { id: 'hue', label: 'Hue', css: 'hue-rotate(90deg)' },
  { id: 'blur', label: 'Blur', css: 'blur(2px)' },
  { id: 'pixel', label: 'Pixel', css: 'contrast(1.2) saturate(1.5)' },
];

function dataUrlToBlob(dataUrl) {
  const [meta, b64] = dataUrl.split(',');
  const mime = /:(.*?);/.exec(meta)?.[1] || 'image/png';
  const bin = atob(b64);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return new Blob([buf], { type: mime });
}

async function applyEffectToDataUrl(dataUrl, cssFilter) {
  if (!cssFilter || cssFilter === 'none') return dataUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.filter = cssFilter;
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export default function CameraPage({ photo, onBack }) {
  const [photos, setPhotos] = useState(() => listPhotos());
  const [current, setCurrent] = useState(photo || photos[0]?.dataUrl || null);
  const [toast, setToast] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [effectOpen, setEffectOpen] = useState(false);
  const [effect, setEffect] = useState('normal');
  const holdTimer = useRef(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const currentIndex = photos.findIndex((p) => p.dataUrl === current);
  const activeEffect = EFFECTS.find((e) => e.id === effect) || EFFECTS[0];

  const goPrev = () => {
    if (photos.length < 2) return;
    const i = currentIndex > 0 ? currentIndex - 1 : photos.length - 1;
    setCurrent(photos[i].dataUrl);
    setEffect('normal');
  };

  const goNext = () => {
    if (photos.length < 2) return;
    const i = currentIndex < photos.length - 1 ? currentIndex + 1 : 0;
    setCurrent(photos[i].dataUrl);
    setEffect('normal');
  };

  useEffect(() => {
    const onKey = (e) => {
      if (deleteTarget || effectOpen) return;
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'Escape') onBack();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [deleteTarget, effectOpen, currentIndex, photos.length]);

  const download = async () => {
    if (!current) return;
    const finalUrl = await applyEffectToDataUrl(current, activeEffect.css);
    const a = document.createElement('a');
    a.href = finalUrl;
    a.download = `pixel-pet-${Date.now()}.png`;
    a.click();
    setToast('Foto diunduh');
  };

  const share = async () => {
    if (!current) return;
    const finalUrl = await applyEffectToDataUrl(current, activeEffect.css);
    const blob = dataUrlToBlob(finalUrl);
    const file = new File([blob], `pixel-pet-${Date.now()}.png`, { type: 'image/png' });

    if (navigator.share) {
      try {
        const canShareFiles = navigator.canShare && navigator.canShare({ files: [file] });
        if (canShareFiles) {
          await navigator.share({
            files: [file],
            title: 'Pixel Pet',
            text: 'Lihat pet pixel art saya!',
          });
        } else {
          await navigator.share({
            title: 'Pixel Pet',
            text: 'Lihat pet pixel art saya di Pixel Pet!',
            url: window.location.href,
          });
        }
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }

    const encoded = encodeURIComponent(window.location.href);
    const text = encodeURIComponent('Lihat pet pixel art saya di Pixel Pet!');
    window.open(
      `https://wa.me/?text=${text}%20${encoded}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const startHold = (p) => {
    clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => {
      setDeleteTarget(p);
    }, 550);
  };

  const cancelHold = () => {
    clearTimeout(holdTimer.current);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deletePhoto(deleteTarget.id);
    const next = listPhotos();
    setPhotos(next);
    if (current && !next.some((p) => p.dataUrl === current)) {
      setCurrent(next[0]?.dataUrl || null);
    }
    setDeleteTarget(null);
  };

  const cancelDelete = () => setDeleteTarget(null);

  return (
    <main className="fixed inset-0 z-20 flex flex-col bg-[#1a1a1a] text-[#e5e5e5] font-mono antialiased">
      <header className="shrink-0 flex items-center justify-between gap-2 px-3 md:px-8 py-2 md:py-4 border-b-2 border-[#3a3a3a] bg-[#222222]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="flex items-center gap-1.5 px-2 md:px-3 py-1 md:py-2 rounded-none
            text-[10px] md:text-[12px] font-bold uppercase tracking-wider
            text-[#e5e5e5] bg-[#1a1a1a] border-2 border-[#3a3a3a]
            transition-transform duration-100
            hover:border-[#5a5a5a]
            active:scale-95
            shadow-[2px_2px_0_0_#000000]"
        >
          Back
        </button>

        <h1 className="m-0 text-xs md:text-lg font-bold uppercase tracking-wider text-[#f5f5f5]">
          Photo
        </h1>

        <div className="flex items-center gap-1.5 md:gap-2">
          <button
            type="button"
            onClick={() => setEffectOpen(true)}
            disabled={!current}
            aria-label="Edit photo"
            className="flex items-center justify-center px-2 md:px-3 py-1 md:py-2 rounded-none
              bg-[#1a1a1a] border-2 border-[#3a3a3a]
              transition-transform duration-100
              hover:border-[#5a5a5a]
              active:scale-95
              shadow-[2px_2px_0_0_#000000]
              disabled:opacity-50 disabled:cursor-default"
          >
            <i className="fa-solid fa-wand-magic-sparkles text-[12px] md:text-[14px]" />
          </button>

          <button
            type="button"
            onClick={download}
            disabled={!current}
            aria-label="Download photo"
            className="flex items-center justify-center px-2 md:px-3 py-1 md:py-2 rounded-none
              bg-[#1a1a1a] border-2 border-[#3a3a3a]
              transition-transform duration-100
              hover:border-[#5a5a5a]
              active:scale-95
              shadow-[2px_2px_0_0_#000000]
              disabled:opacity-50 disabled:cursor-default"
          >
            <i className="fa-solid fa-download text-[12px] md:text-[14px]" />
          </button>

          <button
            type="button"
            onClick={share}
            disabled={!current}
            aria-label="Share photo"
            className="flex items-center justify-center px-2 md:px-3 py-1 md:py-2 rounded-none
              bg-[#1a1a1a] border-2 border-[#3a3a3a]
              transition-transform duration-100
              hover:border-[#5a5a5a]
              active:scale-95
              shadow-[2px_2px_0_0_#000000]
              disabled:opacity-50 disabled:cursor-default"
          >
            <i className="fa-solid fa-share-nodes text-[12px] md:text-[14px]" />
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 flex items-center justify-center relative bg-[#0f0f0f] overflow-hidden">
        {current ? (
          <>
            <img
              src={current}
              alt="photo"
              className="w-full h-full object-cover"
              style={{ imageRendering: 'pixelated', filter: activeEffect.css }}
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2
                    flex items-center justify-center w-9 h-9 md:w-11 md:h-11
                    bg-[#1a1a1a] border-2 border-[#3a3a3a]
                    transition-transform duration-100
                    hover:border-[#5a5a5a]
                    active:scale-90
                    shadow-[2px_2px_0_0_#000000]"
                >
                  <i className="fa-solid fa-chevron-left text-[12px] md:text-[14px]" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2
                    flex items-center justify-center w-9 h-9 md:w-11 md:h-11
                    bg-[#1a1a1a] border-2 border-[#3a3a3a]
                    transition-transform duration-100
                    hover:border-[#5a5a5a]
                    active:scale-90
                    shadow-[2px_2px_0_0_#000000]"
                >
                  <i className="fa-solid fa-chevron-right text-[12px] md:text-[14px]" />
                </button>
                <div className="absolute bottom-2 md:bottom-4 left-1/2 -translate-x-1/2
                  px-2 md:px-3 py-0.5 md:py-1
                  bg-[#1a1a1a]/90 border-2 border-[#3a3a3a]
                  text-[10px] md:text-[12px] font-bold text-[#e5e5e5] tracking-widest">
                  {currentIndex + 1} / {photos.length}
                </div>
              </>
            )}
            {effect !== 'normal' && (
              <div className="absolute top-2 md:top-4 left-1/2 -translate-x-1/2
                px-2 md:px-3 py-0.5 md:py-1
                bg-[#1a1a1a]/90 border-2 border-[#3a3a3a]
                text-[10px] md:text-[12px] font-bold text-[#e5e5e5] tracking-widest uppercase">
                {activeEffect.label}
              </div>
            )}
          </>
        ) : (
          <div className="text-[11px] md:text-[13px] text-[#5a5a5a] font-bold uppercase tracking-widest">
            No Photo
          </div>
        )}
      </div>

      <div
        className="shrink-0 border-t-2 border-[#3a3a3a] bg-[#222222]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex items-center gap-1.5 md:gap-2 px-3 md:px-8 pt-2 pb-3 md:py-3 overflow-x-auto">
          {photos.map((p) => (
            <button
              key={p.id}
              type="button"
              onMouseDown={() => startHold(p)}
              onMouseUp={cancelHold}
              onMouseLeave={cancelHold}
              onTouchStart={() => startHold(p)}
              onTouchEnd={cancelHold}
              onTouchCancel={cancelHold}
              onContextMenu={(e) => { e.preventDefault(); setDeleteTarget(p); }}
              onClick={() => { setCurrent(p.dataUrl); setEffect('normal'); }}
              className={`relative shrink-0 w-14 h-14 md:w-16 md:h-16
                border-2 transition-colors
                ${p.dataUrl === current
                  ? 'border-[#e5e5e5] shadow-[2px_2px_0_0_#e5e5e5]'
                  : 'border-[#3a3a3a] hover:border-[#5a5a5a]'
                }`}
            >
              <img
                src={p.dataUrl}
                alt="saved"
                className="w-full h-full object-cover"
                style={{ imageRendering: 'pixelated' }}
              />
            </button>
          ))}
          {!photos.length && (
            <div className="flex-1 text-center text-[10px] md:text-[12px] text-[#5a5a5a] font-bold uppercase tracking-widest py-3">
              Kosong
            </div>
          )}
        </div>
      </div>

      {effectOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/70"
          onClick={(e) => { if (e.target === e.currentTarget) setEffectOpen(false); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="effect-dialog-title"
            className="w-full md:w-auto md:max-w-[420px] bg-[#222222]
              border-t-2 md:border-2 border-[#3a3a3a]
              shadow-[3px_3px_0_0_#000000,6px_6px_0_0_rgba(255,255,255,0.04)]"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <div className="flex items-center justify-between px-2.5 md:px-3.5 py-1.5 md:py-2 border-b-2 border-[#3a3a3a] bg-[#2a2a2a]">
              <span className="text-[9px] md:text-[11px] text-[#7a7a7a] tracking-widest uppercase">
                edit
              </span>
              <div className="flex items-center gap-1 md:gap-1.5">
                <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#ff5f57] border border-[#c94a43]" />
                <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#febc2e] border border-[#c99422]" />
                <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#28c840] border border-[#1f9a32]" />
              </div>
            </div>

            <div className="px-4 py-4 md:px-5 md:py-5">
              <h2
                id="effect-dialog-title"
                className="m-0 mb-3 text-[12px] md:text-sm font-bold uppercase tracking-wider text-[#f5f5f5]"
              >
                Pilih efek
              </h2>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 md:gap-2">
                {EFFECTS.map((ef) => (
                  <button
                    key={ef.id}
                    type="button"
                    onClick={() => setEffect(ef.id)}
                    className={`relative aspect-square flex flex-col items-center justify-center
                      border-2 transition-colors overflow-hidden
                      ${effect === ef.id
                        ? 'border-[#e5e5e5] shadow-[2px_2px_0_0_#e5e5e5]'
                        : 'border-[#3a3a3a] hover:border-[#5a5a5a]'
                      }`}
                  >
                    {current && (
                      <img
                        src={current}
                        alt={ef.label}
                        className="absolute inset-0 w-full h-full object-cover opacity-60"
                        style={{ imageRendering: 'pixelated', filter: ef.css }}
                      />
                    )}
                    <span className="relative z-10 px-1 py-0.5 text-[9px] md:text-[10px] font-bold uppercase tracking-wider text-[#e5e5e5] bg-[#1a1a1a]/70">
                      {ef.label}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-4 md:mt-5 flex items-center gap-1.5 md:gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setEffect('normal')}
                  className="px-2.5 md:px-3 py-1.5 md:py-2 text-[10px] md:text-[11px] font-bold uppercase tracking-wider rounded-none
                    text-[#e5e5e5] bg-[#1a1a1a] border-2 border-[#3a3a3a]
                    transition-transform duration-100
                    hover:border-[#5a5a5a]
                    active:scale-95
                    shadow-[2px_2px_0_0_#000000]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setEffectOpen(false)}
                  className="px-2.5 md:px-3 py-1.5 md:py-2 text-[10px] md:text-[11px] font-bold uppercase tracking-wider rounded-none
                    text-[#1a1a1a] bg-[#e5e5e5] border-2 border-[#e5e5e5]
                    transition-transform duration-100
                    hover:bg-[#ffffff] hover:border-[#ffffff]
                    active:scale-95
                    shadow-[2px_2px_0_0_#8a8a8a]"
                >
                  Selesai
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          onClick={(e) => { if (e.target === e.currentTarget) cancelDelete(); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            className="w-full max-w-[260px] md:max-w-[340px] bg-[#222222]
              border-2 border-[#3a3a3a]
              shadow-[3px_3px_0_0_#000000,6px_6px_0_0_rgba(255,255,255,0.04)]"
          >
            <div className="flex items-center justify-between px-2.5 md:px-3.5 py-1.5 md:py-2 border-b-2 border-[#3a3a3a] bg-[#2a2a2a]">
              <span className="text-[9px] md:text-[11px] text-[#7a7a7a] tracking-widest uppercase">
                hapus
              </span>
              <div className="flex items-center gap-1 md:gap-1.5">
                <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#ff5f57] border border-[#c94a43]" />
                <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#febc2e] border border-[#c99422]" />
                <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#28c840] border border-[#1f9a32]" />
              </div>
            </div>

            <div className="px-4 py-4 md:px-5 md:py-5">
              <h2
                id="delete-dialog-title"
                className="m-0 mb-1.5 text-[12px] md:text-sm font-bold uppercase tracking-wider text-[#f5f5f5]"
              >
                Hapus foto ini?
              </h2>
              <p className="m-0 text-[11px] md:text-[12px] text-[#8a8a8a] leading-snug">
                Foto akan dihapus permanen dari galeri.
              </p>

              <div className="mt-4 md:mt-5 flex items-center gap-1.5 md:gap-2 justify-end">
                <button
                  type="button"
                  onClick={cancelDelete}
                  className="px-2.5 md:px-3 py-1.5 md:py-2 text-[10px] md:text-[11px] font-bold uppercase tracking-wider rounded-none
                    text-[#e5e5e5] bg-[#1a1a1a] border-2 border-[#3a3a3a]
                    transition-transform duration-100
                    hover:border-[#5a5a5a]
                    active:scale-95
                    shadow-[2px_2px_0_0_#000000]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="px-2.5 md:px-3 py-1.5 md:py-2 text-[10px] md:text-[11px] font-bold uppercase tracking-wider rounded-none
                    text-[#1a1a1a] bg-[#e5e5e5] border-2 border-[#e5e5e5]
                    transition-transform duration-100
                    hover:bg-[#ffffff] hover:border-[#ffffff]
                    active:scale-95
                    shadow-[2px_2px_0_0_#8a8a8a]"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-24 md:bottom-28 z-50
            px-3 md:px-4 py-2 md:py-2.5
            bg-[#222222] border-2 border-[#3a3a3a]
            shadow-[2px_2px_0_0_#000000]
            text-[11px] md:text-[12px] font-bold text-[#e5e5e5] uppercase tracking-wider"
        >
          {toast}
        </div>
      )}
    </main>
  );
}