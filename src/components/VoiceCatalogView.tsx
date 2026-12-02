import React, { useMemo, useState } from 'react';
import { Search, Volume2, Check, Loader2 } from 'lucide-react';
import type { VoiceProfile } from '../types/voice';
import { VOICE_PROFILES } from '../data/voices';
import { VoiceBlobAvatar } from './VoiceBlobAvatar';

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
    <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-indigo-950">
            Natural Voice Catalog
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Curated neural voice personas with authentic breathing, phrasing, and style responsiveness. Audition any voice directly or customize its direction in the studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search voices or tone..."
              aria-label="Search voices"
              className="pl-9 pr-3.5 py-2 text-sm clay-inset rounded-[16px] text-indigo-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 w-56"
            />
          </div>

          <div className="flex items-center gap-1 p-1.5 clay-inset rounded-[18px]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-[13px] transition-all whitespace-nowrap ${
                  category === cat.id
                    ? 'bg-white text-indigo-950 shadow-[0_3px_0_#ddd6fe,0_4px_10px_rgba(79,70,229,0.12)]'
                    : 'text-slate-600 hover:text-indigo-950'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredVoices.length === 0 ? (
        <div className="clay-surface blob-card-a p-10 text-center">
          <p className="text-sm text-slate-600">
            No voice personas matched &quot;{query}&quot;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="clay-btn-soft mt-3 px-4 py-2 text-xs font-semibold rounded-[14px]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVoices.map((voice, index) => {
            const isSelected = voice.id === selectedVoiceId;
            const isAuditioning = auditioningVoiceId === voice.id;
            const tiltClass =
              index % 3 === 0
                ? '-rotate-[0.6deg]'
                : index % 3 === 2
                  ? 'rotate-[0.6deg]'
                  : '';

            return (
              <article
                key={voice.id}
                className={`clay-surface ${
                  index % 2 === 0 ? 'blob-card-a' : 'blob-card-b'
                } ${tiltClass} hover:-translate-y-1 hover:rotate-0 p-5 flex flex-col justify-between gap-4 transition-all duration-200 ${
                  isSelected
                    ? 'ring-2 ring-indigo-500/60 shadow-[0_20px_38px_-12px_rgba(79,70,229,0.25)]'
                    : ''
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <VoiceBlobAvatar voiceName={voice.voiceName} size="md" animated={isSelected} />
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-bold text-indigo-950 truncate">
                        {voice.displayName}
                      </h2>
                      <div className="text-xs text-slate-500">
                        {voice.register} · {voice.voiceName}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {voice.toneSummary}
                  </p>
                  <p className="text-xs text-slate-500">
                    Best for: {voice.bestFor}
                  </p>
                </div>

                <div className="pt-3 border-t border-indigo-100/70 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onAuditionVoice(voice)}
                    disabled={isAuditioning}
                    aria-label={`Audition ${voice.displayName}`}
                    className="clay-btn-soft inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-[14px] disabled:opacity-60 whitespace-nowrap"
                  >
                    {isAuditioning ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                    )}
                    <span>{isAuditioning ? 'Synthesizing...' : 'Audition'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectVoice(voice)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-[14px] transition-all whitespace-nowrap ${
                      isSelected
                        ? 'bg-indigo-100 text-indigo-900 border border-indigo-200 shadow-[0_3px_0_#c7d2fe]'
                        : 'clay-btn-primary'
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
