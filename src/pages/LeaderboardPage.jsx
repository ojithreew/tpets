import { useEffect, useRef, useState } from 'react';
import { topScores, getUserRank } from '../db/leaderboard.js';

const USERNAME_COLORS = [
  'text-[#d4b8c4]',
  'text-[#b8d0d4]',
  'text-[#c9c0dc]',
  'text-[#d4c8b8]',
  'text-[#b8d4c0]',
  'text-[#d0bcd0]',
  'text-[#c0d0dc]',
  'text-[#d4c4b8]',
];

const TOP_USERNAME_COLORS = [
  'text-[#f0a0a0]',
  'text-[#f0d28a]',
  'text-[#a8d8b0]',
];

const TROPHY_GRID = [
  '..#####..',
  '.#######.',
  '##.###.##',
  '##.###.##',
  '.#######.',
  '..#####..',
  '...###...',
  '...###...',
  '..#####..',
  '.#######.',
];

const COIN_GRID = [
  '.###.',
  '#...#',
  '#.#.#',
  '#...#',
  '.###.',
];

const STAR_GRID = [
  '..#..',
  '.###.',
  '#####',
  '.###.',
  '.#.#.',
];

const TIERS = [
  { body: '#f5d76e', shade: '#d4a93a', text: '#3a2a0a' },
  { body: '#e0e6f0', shade: '#a8b4c8', text: '#2a3040' },
  { body: '#f0b88a', shade: '#c48a5a', text: '#3a2010' },
];

function TrophyBadge({ rank, size = 28 }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const rows = TROPHY_GRID;
    const w = rows[0].length;
    const h = rows.length;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    const tier = TIERS[Math.min(rank - 1, TIERS.length - 1)];

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (rows[y][x] !== '#') continue;
        ctx.fillStyle = y < 5 ? tier.body : tier.shade;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    ctx.fillStyle = tier.text;
    ctx.font = 'bold 3px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(rank), w / 2, 2.5);
  }, [rank]);

  return (
    <canvas
      ref={ref}
      className="inline-block shrink-0"
      style={{
        width: size,
        height: Math.round(size * (TROPHY_GRID.length / TROPHY_GRID[0].length)),
        imageRendering: 'pixelated',
      }}
      aria-label={`Rank ${rank}`}
    />
  );
}

function CoinIcon({ size = 12 }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const rows = COIN_GRID;
    const w = rows[0].length;
    const h = rows.length;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (rows[y][x] !== '#') continue;
        ctx.fillStyle = y < 2 ? '#f5d76e' : '#d4a93a';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }, []);

  return (
    <canvas
      ref={ref}
      className="inline-block shrink-0"
      style={{
        width: size,
        height: Math.round(size * (COIN_GRID.length / COIN_GRID[0].length)),
        imageRendering: 'pixelated',
      }}
      aria-hidden="true"
    />
  );
}

function LevelIcon({ size = 12 }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const rows = STAR_GRID;
    const w = rows[0].length;
    const h = rows.length;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (rows[y][x] !== '#') continue;
        ctx.fillStyle = y < 2 ? '#a8d8e8' : '#6aa8c8';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }, []);

  return (
    <canvas
      ref={ref}
      className="inline-block shrink-0"
      style={{
        width: size,
        height: Math.round(size * (STAR_GRID.length / STAR_GRID[0].length)),
        imageRendering: 'pixelated',
      }}
      aria-hidden="true"
    />
  );
}

function numSize(n) {
  const len = String(n).length;
  if (len <= 3) return 'text-[10px] md:text-[11px]';
  if (len <= 5) return 'text-[9px] md:text-[10px]';
  if (len <= 7) return 'text-[8px] md:text-[9px]';
  return 'text-[7px] md:text-[8px]';
}

export default function LeaderboardPage({ user, onBack }) {
  const [rows, setRows] = useState([]);
  const [rank, setRank] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([topScores(), getUserRank(user.id)])
      .then(([list, position]) => {
        if (cancelled) return;
        setRows(list);
        setRank(position);
      })
      .catch((e) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, [user.id]);

  return (
    <main className="h-screen flex flex-col bg-[#1a1a1a] text-[#e5e5e5] font-mono antialiased overflow-hidden">
      <header className="shrink-0 flex items-center justify-between gap-3 px-4 md:px-8 py-3 md:py-4 border-b-2 border-[#3a3a3a] bg-[#222222]">
        <button
          type="button"
          onClick={onBack}
          className="px-2.5 md:px-3 py-1.5 md:py-2 text-[10px] md:text-[12px] font-bold uppercase tracking-wider rounded-none
            text-[#e5e5e5] bg-[#1a1a1a] border-2 border-[#3a3a3a]
            transition-colors
            hover:border-[#5a5a5a]
            active:translate-x-[2px] active:translate-y-[2px]
            shadow-[2px_2px_0_0_#000000]"
        >
          Back
        </button>

        <h1 className="m-0 text-sm md:text-lg font-bold uppercase tracking-wider text-[#f5f5f5]">
          Top Pets
        </h1>

        <div className="px-2 md:px-3 py-1 md:py-1.5 border-2 border-[#3a3a3a] bg-[#1a1a1a] flex items-center gap-1.5">
          {rank && rank <= 3 ? (
            <>
              <TrophyBadge rank={rank} size={20} />
              <span className="text-[10px] md:text-[12px] font-bold text-[#e5e5e5] tracking-widest uppercase">
                Kamu
              </span>
            </>
          ) : (
            <span className="text-[10px] md:text-[12px] font-bold text-[#e5e5e5] tracking-widest uppercase">
              {rank ? `Kamu #${rank}` : 'Belum ranked'}
            </span>
          )}
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="shrink-0 mx-4 md:mx-8 mt-3 md:mt-4 px-2.5 md:px-3.5 py-2 md:py-3 text-[12px] md:text-[13px] leading-snug rounded-none
            text-[#ff8a8a] bg-[#2a1515] border-2 border-[#5a2525]"
        >
          {error}
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-8 py-4 md:py-6">
        <div className="flex flex-col gap-1.5 md:gap-2 max-w-[560px] mx-auto">
          {rows.length ? (
            rows.map((row, i) => {
              const isMe = row.user_id === user.id;
              const nameColor = isMe
                ? 'text-[#e5e5e5]'
                : i < 3
                  ? TOP_USERNAME_COLORS[i]
                  : USERNAME_COLORS[i % USERNAME_COLORS.length];
              return (
                <div
                  key={row.user_id}
                  className="flex items-center gap-2 md:gap-3 px-2.5 md:px-3.5 py-2 md:py-2.5 rounded-none
                    border-2 border-[#3a3a3a] bg-[#222222] transition-colors"
                >
                  {i < 3 ? (
                    <TrophyBadge rank={i + 1} size={28} />
                  ) : (
                    <span className="w-7 md:w-9 text-center text-[11px] md:text-[13px] font-bold text-[#8a8a8a]">
                      #{i + 1}
                    </span>
                  )}
                  <span
                    className={`flex-1 min-w-0 text-[12px] md:text-sm font-bold truncate ${nameColor}`}
                  >
                    {row.username}
                    {isMe && (
                      <span className="ml-2 text-[9px] md:text-[10px] text-[#8a8a8a] tracking-widest uppercase">
                        Kamu
                      </span>
                    )}
                  </span>
                  <div className="flex items-center gap-2 md:gap-3 shrink-0">
                    <span className="flex items-center gap-1 text-[#8a8a8a] whitespace-nowrap">
                      <CoinIcon size={10} />
                      <span className={`${numSize(row.coins)} text-[#e5e5e5] font-bold`}>
                        {row.coins}
                      </span>
                    </span>
                    <span className="flex items-center gap-1 text-[#8a8a8a] whitespace-nowrap">
                      <LevelIcon size={10} />
                      <span className={`${numSize(row.level)} text-[#e5e5e5] font-bold`}>
                        {row.level}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="m-0 py-6 text-center text-[12px] md:text-[13px] text-[#8a8a8a]">
              Belum ada skor online.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}