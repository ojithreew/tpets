import { useEffect, useRef, useState } from 'react';

const TABS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'top', label: 'Top', icon: 'trophy' },
  { id: 'chat', label: 'Chat', icon: 'chat' },
  { id: 'exit', label: 'Exit', icon: 'exit' },
];

const ICON_GRIDS = {
  home: [
    '...#...',
    '..###..',
    '.#####.',
    '#######',
    '.#...#.',
    '.#.#.#.',
    '.#...#.',
  ],
  trophy: [
    '#######',
    '#.#.#.#',
    '#.###.#',
    '.#####.',
    '..###..',
    '...#...',
    '..###..',
  ],
  chat: [
    '#######',
    '#.....#',
    '#.#.#.#',
    '#.....#',
    '#######',
    '.#.....',
    '#......',
  ],
  exit: [
    '..####.',
    '.#....#',
    '#.....#',
    '#..###.',
    '#.....#',
    '.#....#',
    '..####.',
  ],
};

const ICON_COLORS = {
  home: '#e5e5e5',
  trophy: '#e5c07b',
  chat: '#b8c4d4',
  exit: '#e05a5a',
};

function DockIcon({ name, size = 18, active }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const rows = ICON_GRIDS[name];
    if (!rows) return;
    const w = rows[0].length;
    const h = rows.length;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    const color = active ? ICON_COLORS[name] : '#8a8a8a';
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (rows[y][x] !== '#') continue;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }, [name, active]);
  return (
    <canvas
      ref={ref}
      className="inline-block shrink-0"
      style={{
        width: size,
        height: Math.round(size * (ICON_GRIDS[name].length / ICON_GRIDS[name][0].length)),
        imageRendering: 'pixelated',
      }}
      aria-hidden="true"
    />
  );
}

function ExitDialog({ onCancel, onConfirm }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-dialog-title"
        className="w-full max-w-[260px] md:max-w-[340px] bg-[#222222]
          border-2 border-[#3a3a3a]
          shadow-[3px_3px_0_0_#000000,6px_6px_0_0_rgba(255,255,255,0.04)]"
      >
        <div className="flex items-center justify-between px-2.5 md:px-3.5 py-1.5 md:py-2 border-b-2 border-[#3a3a3a] bg-[#2a2a2a]">
          <span className="text-[9px] md:text-[11px] text-[#7a7a7a] tracking-widest uppercase">
            exit
          </span>
          <div className="flex items-center gap-1 md:gap-1.5">
            <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#ff5f57] border border-[#c94a43]" />
            <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#febc2e] border border-[#c99422]" />
            <span className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-[#28c840] border border-[#1f9a32]" />
          </div>
        </div>

        <div className="px-4 py-4 md:px-5 md:py-5">
          <h2
            id="exit-dialog-title"
            className="m-0 mb-1.5 text-[12px] md:text-sm font-bold uppercase tracking-wider text-[#f5f5f5]"
          >
            Keluar dari game?
          </h2>
          <p className="m-0 text-[11px] md:text-[12px] text-[#8a8a8a] leading-snug">
            Progres pet kamu tetap tersimpan. Kamu bisa kembali kapan saja.
          </p>

          <div className="mt-4 md:mt-5 flex items-center gap-1.5 md:gap-2 justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="px-2.5 md:px-3 py-1.5 md:py-2 text-[10px] md:text-[11px] font-bold uppercase tracking-wider rounded-none
                text-[#e5e5e5] bg-[#1a1a1a] border-2 border-[#3a3a3a]
                transition-colors
                hover:border-[#5a5a5a]
                active:translate-x-[2px] active:translate-y-[2px]
                shadow-[2px_2px_0_0_#000000]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="px-2.5 md:px-3 py-1.5 md:py-2 text-[10px] md:text-[11px] font-bold uppercase tracking-wider rounded-none
                text-[#1a1a1a] bg-[#e5e5e5] border-2 border-[#e5e5e5]
                transition-colors
                hover:bg-[#ffffff] hover:border-[#ffffff]
                active:translate-x-[2px] active:translate-y-[2px]
                active:shadow-none
                shadow-[2px_2px_0_0_#8a8a8a]"
            >
              Keluar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BottomDock({ active, onNavigate, onExit }) {
  const [confirmingExit, setConfirmingExit] = useState(false);

  const handleTab = (tab) => {
    if (tab.id === 'exit') {
      setConfirmingExit(true);
    } else {
      onNavigate?.(tab.id);
    }
  };

  const confirmExit = () => {
    setConfirmingExit(false);
    onExit?.();
  };

  return (
    <>
      <nav
        aria-label="Game navigation"
        className="fixed left-0 right-0 bottom-0 z-40
          flex items-stretch justify-around
          bg-[#222222] border-t-2 border-[#3a3a3a]
          shadow-[0_-2px_0_0_#000000]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {TABS.map((tab) => {
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTab(tab)}
              className={`flex-1 flex flex-col items-center justify-center gap-1
                px-2 py-2 md:py-3 rounded-none
                transition-colors
                ${isActive
                  ? 'bg-[#1a1a1a] text-[#e5e5e5]'
                  : 'bg-[#222222] text-[#8a8a8a] hover:bg-[#2a2a2a] hover:text-[#b8b8b8]'
                }`}
            >
              <DockIcon name={tab.icon} size={18} active={isActive} />
              <span
                className={`text-[9px] md:text-[11px] font-bold uppercase tracking-widest ${
                  isActive ? 'text-[#e5e5e5]' : 'text-[#8a8a8a]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {confirmingExit && (
        <ExitDialog
          onCancel={() => setConfirmingExit(false)}
          onConfirm={confirmExit}
        />
      )}
    </>
  );
}