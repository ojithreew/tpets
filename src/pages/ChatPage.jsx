import { useCallback, useEffect, useRef, useState } from 'react';
import { listMessages, sendMessage, subscribeChat } from '../db/chats.js';
import PetPreview from '../components/PetPreview.jsx';

const ROOMS = [
  { id: 'indonesia', label: 'Indonesia', flag: 'id' },
  { id: 'malaysia', label: 'Malaysia', flag: 'my' },
  { id: 'singapore', label: 'Singapore', flag: 'sg' },
  { id: 'japan', label: 'Japan', flag: 'jp' },
  { id: 'korea', label: 'Korea', flag: 'kr' },
];

const FLAG_GRIDS = {
  id: ['rrrrrrrrr', 'rrrrrrrrr', 'rrrrrrrrr', 'wwwwwwwww', 'wwwwwwwww', 'wwwwwwwww'],
  my: ['rrrrrrrrr', 'rwwrrrrrr', 'rwwrrrrrr', 'rrrrrrrrr', 'wwwwwwwww', 'wwwwwwwww'],
  sg: ['rrrrrrrrr', 'rwwrrrrrr', 'rwwrrrrrr', 'rrrrrrrrr', 'wwwwwwwww', 'wwwwwwwww'],
  jp: ['wwwwwwwww', 'wwwwwwwww', 'wwwrrrwww', 'wwwrrrwww', 'wwwwwwwww', 'wwwwwwwww'],
  kr: ['wwwwwwwww', 'wwrrrrrww', 'wrrwwrrrw', 'wrrwwrrrw', 'wwrrrrrww', 'wwwwwwwww'],
};

const FLAG_COLORS = {
  r: '#e05a5a',
  w: '#e8e8e8',
  b: '#5a7ae0',
  k: '#2a2a2a',
};

const LINK_PATTERNS = [
  /\bhttps?:\/\/\S+/i,
  /\bwww\.\S+/i,
  /\b(?:wa\.me|chat\.whatsapp\.com|t\.me|telegram\.me|instagram\.com|instagr\.am|facebook\.com|fb\.com|fb\.me|twitter\.com|x\.com|tiktok\.com|youtube\.com|youtu\.be|discord\.gg|discord\.com|line\.me|snapchat\.com|pinterest\.com|reddit\.com|linkedin\.com)\b/i,
  /\b[a-z0-9-]+\.(?:com|net|org|id|io|co|me|gg|ly|link|site|online|xyz|app|dev|tv|cc|info|biz|shop|store|pro)\b/i,
  /\b\d{1,3}(?:\.\d{1,3}){3}\b/,
];

function containsLink(text) {
  return LINK_PATTERNS.some((re) => re.test(text));
}

function FlagIcon({ code, size = 16 }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const rows = FLAG_GRIDS[code];
    if (!rows) return;
    const w = rows[0].length;
    const h = rows.length;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = rows[y][x];
        if (ch === '.') continue;
        ctx.fillStyle = FLAG_COLORS[ch] || '#000';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }, [code]);
  return (
    <canvas
      ref={ref}
      className="inline-block shrink-0"
      style={{
        width: size,
        height: Math.round(size * (6 / 9)),
        imageRendering: 'pixelated',
      }}
      aria-hidden="true"
    />
  );
}

function RefreshIcon({ size = 14 }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const rows = [
      '..####.',
      '.#....#',
      '#......',
      '#...#..',
      '#....#.',
      '.#....#',
      '..####.',
    ];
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
        ctx.fillStyle = '#e5e5e5';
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
        height: Math.round(size * (7 / 7)),
        imageRendering: 'pixelated',
      }}
      aria-hidden="true"
    />
  );
}

function SendIcon({ size = 20 }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const rows = [
      '.....##...',
      '......##..',
      '.......##.',
      '##########',
      '.......##.',
      '......##..',
      '.....##...',
    ];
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
        ctx.fillStyle = '#1a1a1a';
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
        height: Math.round(size * (7 / 10)),
        imageRendering: 'pixelated',
      }}
      aria-hidden="true"
    />
  );
}

function RoomSelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const current = ROOMS.find((r) => r.id === value) || ROOMS[0];

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-1 md:py-2 rounded-none
          text-[10px] md:text-[12px] font-bold uppercase tracking-wider
          text-[#e5e5e5] bg-[#1a1a1a] border-2 border-[#3a3a3a]
          transition-colors
          hover:border-[#5a5a5a]
          active:translate-x-[2px] active:translate-y-[2px]
          shadow-[2px_2px_0_0_#000000]"
      >
        <FlagIcon code={current.flag} size={14} />
        <span>{current.label}</span>
        <span className="text-[8px] text-[#8a8a8a]">▾</span>
      </button>

      {open && (
        <div
          className="absolute right-0 mt-1 z-50 min-w-[140px]
            bg-[#222222] border-2 border-[#3a3a3a]
            shadow-[3px_3px_0_0_#000000]"
        >
          {ROOMS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => { onChange(r.id); setOpen(false); }}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-left
                text-[11px] md:text-[12px] font-bold uppercase tracking-wider
                transition-colors
                ${r.id === value
                  ? 'bg-[#1a1a1a] text-[#e5e5e5]'
                  : 'bg-[#222222] text-[#b8b8b8] hover:bg-[#2a2a2a] hover:text-[#e5e5e5]'
                }`}
            >
              <FlagIcon code={r.flag} size={14} />
              <span>{r.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ChatPage({ user, onBack }) {
  const [roomId, setRoomId] = useState(ROOMS[0].id);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const listRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await listMessages(roomId);
      setMessages(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    setMessages([]);
    load();
  }, [load]);

  useEffect(() => {
    const off = subscribeChat(roomId, (message) => {
      setMessages((old) =>
        old.some((item) => item.id === message.id) ? old : [...old, message]
      );
    });
    return () => { off?.(); };
  }, [roomId]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  async function submit(e) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    if (containsLink(value)) {
      setError('Link tidak diizinkan di chat.');
      return;
    }
    setError('');
    try {
      const message = await sendMessage(roomId, value);
      setMessages((old) =>
        old.some((item) => item.id === message.id) ? old : [...old, message]
      );
      setText('');
    } catch (e2) {
      setError(e2.message);
    }
  }

  return (
    <main className="fixed inset-0 flex flex-col bg-[#1a1a1a] text-[#e5e5e5] font-mono antialiased">
      <header className="shrink-0 flex items-center justify-between gap-2 px-3 md:px-8 py-2 md:py-4 border-b-2 border-[#3a3a3a] bg-[#222222]">
        <button
          type="button"
          onClick={onBack}
          className="px-2 md:px-3 py-1 md:py-2 text-[10px] md:text-[12px] font-bold uppercase tracking-wider rounded-none
            text-[#e5e5e5] bg-[#1a1a1a] border-2 border-[#3a3a3a]
            transition-colors
            hover:border-[#5a5a5a]
            active:translate-x-[2px] active:translate-y-[2px]
            shadow-[2px_2px_0_0_#000000]"
        >
          Back
        </button>

        <div className="flex items-center gap-1.5 md:gap-2">
          <RoomSelect value={roomId} onChange={setRoomId} />

          <button
            type="button"
            onClick={load}
            disabled={loading}
            aria-label="Refresh chat"
            className="flex items-center justify-center px-2 md:px-3 py-1 md:py-2 rounded-none
              bg-[#1a1a1a] border-2 border-[#3a3a3a]
              transition-colors
              hover:border-[#5a5a5a]
              active:translate-x-[2px] active:translate-y-[2px]
              shadow-[2px_2px_0_0_#000000]
              disabled:opacity-50 disabled:cursor-default"
          >
            <RefreshIcon size={14} />
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="shrink-0 mx-4 md:mx-8 mt-2 md:mt-4 px-2.5 md:px-3.5 py-2 md:py-3 text-[12px] md:text-[13px] leading-snug rounded-none
            text-[#ff8a8a] bg-[#2a1515] border-2 border-[#5a2525]"
        >
          {error}
        </div>
      )}

      <div
        ref={listRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 md:px-8 py-3 md:py-6"
      >
        <div className="flex flex-col gap-2 md:gap-3 max-w-[720px] mx-auto">
          {messages.length ? (
            messages.map((m) => {
              const isMe = m.userId === user.id || m.username === user.username;
              const petId = m.petId || (isMe ? user.petId : null);
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-2 md:gap-3 px-2 md:px-3.5 py-1.5 md:py-2.5 rounded-none
                    border-2 bg-[#222222] transition-colors
                    ${isMe ? 'border-[#4a4a4a]' : 'border-[#3a3a3a]'}`}
                >
                  <div className="shrink-0 w-7 h-7 md:w-10 md:h-10 flex items-center justify-center bg-[#1a1a1a] border-2 border-[#3a3a3a] overflow-hidden">
                    {petId ? (
                      <PetPreview petId={petId} size={24} mood="happy" />
                    ) : (
                      <span className="text-[10px] md:text-[12px] text-[#5a5a5a]">
                        {m.username?.[0]?.toUpperCase() || '?'}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span
                        className={`text-[11px] md:text-[12px] font-bold truncate ${
                          isMe ? 'text-[#e5e5e5]' : 'text-[#b8c4d4]'
                        }`}
                      >
                        {m.username}
                      </span>
                      {isMe && (
                        <span className="text-[9px] md:text-[10px] text-[#8a8a8a] tracking-widest uppercase">
                          Kamu
                        </span>
                      )}
                    </div>
                    <p className="m-0 text-[12px] md:text-sm text-[#d8d8d8] leading-snug break-words whitespace-pre-wrap">
                      {m.text}
                    </p>
                  </div>
                </div>
              );
            })
          ) : loading ? (
            <p className="m-0 py-6 text-center text-[12px] md:text-[13px] text-[#8a8a8a]">
              Memuat…
            </p>
          ) : (
            <p className="m-0 py-6 text-center text-[12px] md:text-[13px] text-[#8a8a8a]">
              Belum ada chat di room ini. Mulai percakapan!
            </p>
          )}
        </div>
      </div>

      <form
        onSubmit={submit}
        className="shrink-0 border-t-2 border-[#3a3a3a] bg-[#222222]"
      >
        <div className="max-w-[720px] mx-auto flex items-center gap-1.5 md:gap-2 px-3 md:px-8 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:py-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            placeholder={`Tulis pesan di ${ROOMS.find((r) => r.id === roomId)?.label || ''}…`}
            className="flex-1 min-w-0 px-2.5 md:px-3.5 py-2 md:py-2.5 text-[13px] md:text-base rounded-none
              bg-[#1a1a1a] border-2 border-[#3a3a3a] text-[#f5f5f5]
              placeholder:text-[#5a5a5a]
              transition-colors
              hover:border-[#4a4a4a]
              focus:outline-none focus:border-[#8a8a8a]
              focus:shadow-[2px_2px_0_0_#8a8a8a]"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="shrink-0 flex items-center justify-center px-2.5 md:px-4 py-2 md:py-2.5 rounded-none
              bg-[#e5e5e5] border-2 border-[#e5e5e5]
              transition-colors
              hover:bg-[#ffffff] hover:border-[#ffffff]
              active:translate-x-[2px] active:translate-y-[2px]
              active:shadow-none
              shadow-[2px_2px_0_0_#8a8a8a]"
          >
            <SendIcon size={20} />
          </button>
        </div>
      </form>
    </main>
  );
}