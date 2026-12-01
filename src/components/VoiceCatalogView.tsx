import React, { useMemo, useState } from 'react';
import { Search, Volume2, Check, Loader2 } from 'lucide-react';
import type { VoiceProfile } from '../types/voice';
import { VOICE_PROFILES } from '../data/voices';

interface VoiceCatalogViewProps {
  selectedVoiceId: string;
  onSelectVoice: (voice: VoiceProfile) => void;
  onAuditionVoice: (voice: VoiceProfile) => void;
  auditioningVoiceId: string | null;
}

const CATEGORIES: { id: 'all' | VoiceProfile['category']; label: string }[] = [
  { id: 'all', label: 'All Voices' },
  { id: 'warm', label: 'Warm' },
  { id: 'bright', label: 'Bright' },
  { id: 'deep', label: 'Deep' },
  { id: 'crisp', label: 'Crisp' },
];

export function VoiceCatalogView({
  selectedVoiceId,
  onSelectVoice,
  onAuditionVoice,
  auditioningVoiceId,
}: VoiceCatalogViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | VoiceProfile['category']>('all');

  const filteredVoices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VOICE_PROFILES.filter((v) => {
      if (category !== 'all' && v.category !== category) return false;
      if (!q) return true;
      return (
        v.displayName.toLowerCase().includes(q) ||
        v.register.toLowerCase().includes(q) ||
        v.toneSummary.toLowerCase().includes(q) ||
        v.bestFor.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Natural Voice Catalog
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Curated neural voice personas with authentic breathing, phrasing, and style responsiveness. Audition any voice directly or customize its direction in the studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search voices or tone..."
              aria-label="Search voices"
              className="pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 w-56"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  category === cat.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredVoices.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600">
            No voice personas matched &quot;{query}&quot;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="mt-3 px-4 py-2 text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVoices.map((voice) => {
            const isSelected = voice.id === selectedVoiceId;
            const isAuditioning = auditioningVoiceId === voice.id;
            return (
              <article
                key={voice.id}
                className={`bg-white rounded-xl p-5 flex flex-col justify-between gap-4 border transition-colors ${
                  isSelected
                    ? 'border-blue-600 ring-1 ring-blue-600/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      {voice.displayName}
                    </h2>
                    <span className="text-xs text-slate-500 shrink-0">
                      {voice.register} · {voice.voiceName}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {voice.toneSummary}
                  </p>
                  <p className="text-xs text-slate-500 pt-1">
                    Best for: {voice.bestFor}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onAuditionVoice(voice)}
                    disabled={isAuditioning}
                    aria-label={`Audition ${voice.displayName}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {isAuditioning ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{isAuditioning ? 'Synthesizing...' : 'Audition'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectVoice(voice)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{isSelected ? 'Selected' : 'Use in Studio'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
