export default function ChampionCard({ champion, checked, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={checked}
      title={`${champion.name} — ${champion.title}`}
      className={`group relative flex flex-col items-center rounded-xl border p-2 transition ${
        checked
          ? 'border-gold-400 bg-hextech-800 shadow-lg shadow-gold-400/10'
          : 'border-hextech-800 bg-hextech-900 hover:border-hextech-700'
      }`}
    >
      <img
        src={champion.imageUrl}
        alt=""
        loading="lazy"
        width={120}
        height={120}
        className={`aspect-square w-full rounded-lg object-cover transition ${
          checked ? '' : 'opacity-45 grayscale group-hover:opacity-80 group-hover:grayscale-0'
        }`}
      />

      <span
        className={`mt-2 line-clamp-1 text-center text-xs font-medium ${
          checked ? 'text-gold-400' : 'text-gold-300/60'
        }`}
      >
        {champion.name}
      </span>

      {checked && (
        <span
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-gold-400 text-sm font-bold text-hextech-950"
        >
          ✓
        </span>
      )}
    </button>
  );
}
