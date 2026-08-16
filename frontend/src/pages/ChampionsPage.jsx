import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import { fetchChampions } from '../api/ddragon.js';
import ChampionCard from '../components/ChampionCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const FILTERS = [
  { key: 'all', label: 'Tous' },
  { key: 'checked', label: 'Cochés' },
  { key: 'unchecked', label: 'Non cochés' },
];

export default function ChampionsPage() {
  const { user, logout } = useAuth();
  const [champions, setChampions] = useState([]);
  const [selected, setSelected] = useState(() => new Set());
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchChampions(), api.listSelectedChampions()])
      .then(([roster, selectedIds]) => {
        if (cancelled) return;
        setChampions(roster.champions);
        setSelected(new Set(selectedIds));
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function toggle(championId) {
    const wasChecked = selected.has(championId);

    // Optimistic: the grid reacts instantly, and we roll back if the API refuses.
    setSelected((current) => {
      const next = new Set(current);
      if (wasChecked) next.delete(championId);
      else next.add(championId);
      return next;
    });

    try {
      setError(null);
      if (wasChecked) await api.deselectChampion(championId);
      else await api.selectChampion(championId);
    } catch (err) {
      setError(err.message);
      setSelected((current) => {
        const next = new Set(current);
        if (wasChecked) next.add(championId);
        else next.delete(championId);
        return next;
      });
    }
  }

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return champions.filter((champion) => {
      const checked = selected.has(champion.id);
      if (filter === 'checked' && !checked) return false;
      if (filter === 'unchecked' && checked) return false;
      return !needle || champion.name.toLowerCase().includes(needle);
    });
  }, [champions, selected, query, filter]);

  return (
    <div className="mx-auto min-h-full max-w-7xl px-4 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hextech-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-gold-400">Mes champions</h1>
          <p className="mt-1 text-sm text-gold-300/60">
            {selected.size} / {champions.length || '…'} cochés
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-gold-300/60">{user?.email}</span>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-hextech-700 px-3 py-1.5 text-gold-300 transition hover:border-gold-400 hover:text-gold-400"
          >
            Déconnexion
          </button>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un champion…"
          className="min-w-60 flex-1 rounded-lg border border-hextech-700 bg-hextech-900 px-3 py-2 text-gold-300 outline-none placeholder:text-gold-300/30 focus:border-gold-400"
        />
        <div className="flex gap-1 rounded-lg border border-hextech-700 bg-hextech-900 p-1">
          {FILTERS.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setFilter(option.key)}
              className={`rounded-md px-3 py-1.5 text-sm transition ${
                filter === option.key
                  ? 'bg-gold-400 font-semibold text-hextech-950'
                  : 'text-gold-300/70 hover:text-gold-400'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-950/60 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-12 text-center text-gold-300/60">Chargement des champions…</p>
      ) : visible.length === 0 ? (
        <p className="mt-12 text-center text-gold-300/60">Aucun champion ne correspond.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
          {visible.map((champion) => (
            <li key={champion.id}>
              <ChampionCard
                champion={champion}
                checked={selected.has(champion.id)}
                onToggle={() => toggle(champion.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
