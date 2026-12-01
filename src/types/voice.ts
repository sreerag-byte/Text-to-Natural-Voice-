export type PrebuiltVoiceName = 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';

export type StudioMode = 'single' | 'dialogue';

export type EngineTier = 'lite' | 'studio';

export type ExportFormat = 'wav' | 'pcm';

export interface VoiceProfile {
  id: string;
  voiceName: PrebuiltVoiceName;
  displayName: string;
  register: string;
  toneSummary: string;
  defaultStyle: string;
  bestFor: string;
  sampleLine: string;
  category: 'warm' | 'crisp' | 'deep' | 'bright';
}

export interface StylePreset {
  id: string;
  label: string;
  prompt: string;
  description: string;
}

export interface DialogueLine {
  id: string;
  speakerSlot: 'A' | 'B';
  text: string;
}

export interface SpeakerConfig {
  name: string;
  voiceId: string;
  voiceName: PrebuiltVoiceName;
  style: string;
}

export interface HistoryTake {
  id: string;
  title: string;
  mode: StudioMode;
  engine: EngineTier;
  voiceSummary: string;
  styleSummary: string;
  scriptPreview: string;
  fullText: string;
  dialogueLines?: DialogueLine[];
  speakerA?: SpeakerConfig;
  speakerB?: SpeakerConfig;
  createdAt: number;
  durationSec: number;
  speed: number;
  pitchSemitones: number;
  peaks: number[];
  isDemo?: boolean;
  audioBase64: string;
}
