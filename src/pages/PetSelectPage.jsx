import { PET_IDS, getPetDef } from '../game/data/pets.js';
import PetCard from '../components/PetCard.jsx';
import PetPreview from '../components/PetPreview.jsx';

export default function PetSelectPage({ selectedPetId, onSelect, onPlay }) {
  const selected = getPetDef(selectedPetId || PET_IDS[0]);

  return (
    <main className="min-h-screen flex items-center justify-center p-4 md:p-8 bg-[#1a1a1a] text-[#e5e5e5] font-mono antialiased">
      <section
        className="relative w-full max-w-[360px] md:max-w-[720px] bg-[#222222]
          border-2 border-[#3a3a3a]
          shadow-[3px_3px_0_0_#000000,6px_6px_0_0_rgba(255,255,255,0.04)]"
        style={{ imageRendering: 'pixelated' }}
      >
        {/* Title bar macOS — dots di kanan */}
        <div className="flex items-center justify-between px-3 md:px-4 py-2 md:py-2.5 border-b-2 border-[#3a3a3a] bg-[#2a2a2a]">
          <span className="text-[10px] md:text-[11px] text-[#7a7a7a] tracking-widest uppercase">
            pilih pet
          </span>
          <div className="flex items-center gap-1.5 md:gap-2">
            <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-[#ff5f57] border border-[#c94a43]" />
            <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-[#febc2e] border border-[#c99422]" />
            <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-[#28c840] border border-[#1f9a32]" />
          </div>
        </div>

        <div className="px-4 py-4 md:px-8 md:py-8">
          {/* Header — disembunyikan di mobile biar hemat ruang */}
          <header className="hidden md:flex items-center gap-4 mb-7">
            <div className="shrink-0 p-2 bg-[#1a1a1a] border-2 border-[#3a3a3a]">
              <PetPreview petId={selected.id} size={44} mood="happy" />
            </div>
            <div className="min-w-0">
              <h1 className="m-0 mb-1 text-xl font-bold uppercase tracking-wider text-[#f5f5f5]">
                Pilih Pet Kamu
              </h1>
              <p className="m-0 text-[13px] text-[#8a8a8a] leading-snug">
                8 sahabat pixel 2D — semuanya bisa diajak bermain, makan, tidur, dan joget!
              </p>
            </div>
          </header>

          {/* Grid pet — 4 kolom di mobile, lebih rapat */}
          <section
            aria-label="Daftar pets"
            className="grid grid-cols-4 gap-1.5 md:gap-3"
          >
            {PET_IDS.map((id) => {
              const pet = getPetDef(id);
              return (
                <PetCard
                  key={id}
                  pet={pet}
                  selected={id === selectedPetId}
                  onSelect={onSelect}
                />
              );
            })}
          </section>

          {/* Footer */}
          <footer className="mt-4 md:mt-7 pt-4 md:pt-6 border-t-2 border-[#3a3a3a] flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="shrink-0 p-1.5 bg-[#1a1a1a] border-2 border-[#3a3a3a]">
                <PetPreview petId={selected.id} size={40} mood="happy" />
              </div>
              <div className="min-w-0">
                <strong className="block text-[12px] md:text-sm text-[#f5f5f5] truncate">
                  {selected.name}
                </strong>
                <span className="hidden md:block text-[12px] text-[#8a8a8a] truncate">
                  {selected.tagline}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onPlay}
              className="w-full md:w-auto px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base font-bold uppercase tracking-wider rounded-none
                text-[#1a1a1a] bg-[#e5e5e5] border-2 border-[#e5e5e5]
                transition-colors
                hover:bg-[#ffffff] hover:border-[#ffffff]
                active:translate-x-[2px] active:translate-y-[2px]
                active:shadow-none
                shadow-[2px_2px_0_0_#8a8a8a]
                disabled:opacity-60 disabled:cursor-default"
            >
              Mulai Bermain dengan {selected.name}
            </button>
          </footer>
        </div>
      </section>
    </main>
  );
}