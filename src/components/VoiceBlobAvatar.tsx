import React from 'react';
import type { PrebuiltVoiceName } from '../types/voice';

interface VoiceBlobAvatarProps {
  voiceName: PrebuiltVoiceName;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

const VOICE_PALETTES: Record<
  PrebuiltVoiceName,
  { from: string; to: string; shadow: string; cheek: string; shape: string }
> = {
  Kore: {
    from: '#fbcfe8',
    to: '#f472b6',
    shadow: 'rgba(236, 72, 153, 0.28)',
    cheek: '#fda4af',
    shape: '54% 46% 62% 38% / 46% 58% 42% 54%',
  },
  Puck: {
    from: '#fde68a',
    to: '#f59e0b',
    shadow: 'rgba(245, 158, 11, 0.28)',
    cheek: '#fca5a5',
    shape: '46% 54% 44% 56% / 56% 44% 58% 42%',
  },
  Charon: {
    from: '#a5b4fc',
    to: '#4f46e5',
    shadow: 'rgba(79, 70, 229, 0.28)',
    cheek: '#c4b5fd',
    shape: '58% 42% 50% 50% / 44% 52% 48% 56%',
  },
  Fenrir: {
    from: '#99f6e4',
    to: '#0d9488',
    shadow: 'rgba(13, 148, 136, 0.28)',
    cheek: '#5eead4',
    shape: '48% 52% 58% 42% / 54% 42% 58% 46%',
  },
  Zephyr: {
    from: '#bae6fd',
    to: '#3b82f6',
    shadow: 'rgba(59, 130, 246, 0.28)',
    cheek: '#f9a8d4',
    shape: '52% 48% 42% 58% / 48% 56% 44% 52%',
  },
};

export function VoiceBlobAvatar({
  voiceName,
  size = 'md',
  animated = false,
}: VoiceBlobAvatarProps) {
  const palette = VOICE_PALETTES[voiceName] ?? VOICE_PALETTES.Kore;
  const dims =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const eyeScale = size === 'sm' ? 'scale-75' : size === 'lg' ? 'scale-110' : 'scale-100';

  return (
    <div
      aria-hidden="true"
      className={`${dims} relative shrink-0 flex items-center justify-center ${
        animated ? 'animate-gentle-bob' : ''
      }`}
      style={{
        borderRadius: palette.shape,
        background: `radial-gradient(circle at 30% 25%, #ffffff 0%, ${palette.from} 32%, ${palette.to} 100%)`,
        boxShadow: `0 8px 16px -4px ${palette.shadow}, inset 0 3px 6px rgba(255, 255, 255, 0.85), inset 0 -4px 8px rgba(15, 23, 42, 0.16)`,
        border: '1.5px solid rgba(255, 255, 255, 0.8)',
      }}
    >
      {/* Cute expressive clay face */}
      <svg
        viewBox="0 0 32 32"
        className={`w-6 h-6 ${eyeScale}`}
        fill="none"
      >
        {/* Specular highlight */}
        <ellipse cx="10" cy="8" rx="3.2" ry="1.6" fill="white" fillOpacity="0.65" transform="rotate(-22 10 8)" />
        {/* Eyes */}
        <circle cx="11.5" cy="15.5" r="1.7" fill="#1e1b2e" />
        <circle cx="20.5" cy="15.5" r="1.7" fill="#1e1b2e" />
        <circle cx="11" cy="14.9" r="0.55" fill="#ffffff" />
        <circle cx="20" cy="14.9" r="0.55" fill="#ffffff" />
        {/* Rosy cheeks */}
        <ellipse cx="8.5" cy="18.2" rx="1.8" ry="1" fill={palette.cheek} fillOpacity="0.7" />
        <ellipse cx="23.5" cy="18.2" rx="1.8" ry="1" fill={palette.cheek} fillOpacity="0.7" />
        {/* Friendly smile */}
        <path
          d="M13.5 18.6C14.5 20.1 17.5 20.1 18.5 18.6"
          stroke="#1e1b2e"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
