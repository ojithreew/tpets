import PetPreview from './PetPreview.jsx';

export default function PetCard({ pet, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(pet.id)}
      className={`flex flex-col items-center gap-1 md:gap-1.5 p-1.5 md:p-3 rounded-none text-center
        border-2 transition-colors cursor-pointer
        ${selected
          ? 'bg-[#1a1a1a] border-[#e5e5e5] shadow-[2px_2px_0_0_#e5e5e5]'
          : 'bg-[#1a1a1a] border-[#3a3a3a] hover:border-[#5a5a5a]'
        }`}
    >
      <PetPreview petId={pet.id} size={36} mood="happy" />
      <div className="min-w-0 w-full">
        <div className="text-[10px] md:text-[12px] font-bold text-[#f5f5f5] truncate">
          {pet.name}
        </div>
      </div>
    </button>
  );
}