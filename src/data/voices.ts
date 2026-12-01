import type { StylePreset, VoiceProfile, DialogueLine } from '../types/voice';

export const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: 'kore-narrator',
    voiceName: 'Kore',
    displayName: 'Kore',
    register: 'Warm Alto',
    toneSummary: 'Balanced, articulate, and effortlessly natural with gentle warmth.',
    defaultStyle: 'Clear, warm, conversational studio narrator',
    bestFor: 'Podcasts, documentaries, product explainers',
    sampleLine: 'Welcome to Cadence. Notice how natural pacing brings every sentence to life.',
    category: 'warm',
  },
  {
    id: 'puck-host',
    voiceName: 'Puck',
    displayName: 'Puck',
    register: 'Bright Tenor',
    toneSummary: 'Upbeat, expressive, and agile with crisp articulation.',
    defaultStyle: 'Engaging, energetic host with natural cadence',
    bestFor: 'Conversational dialogue, tech reviews, trailers',
    sampleLine: 'Wait until you hear how smooth a two-person conversation sounds when the timing clicks.',
    category: 'bright',
  },
  {
    id: 'charon-documentary',
    voiceName: 'Charon',
    displayName: 'Charon',
    register: 'Deep Baritone',
    toneSummary: 'Grounded, resonant, and unhurried with quiet authority.',
    defaultStyle: 'Calm, resonant documentary voice with steady pacing',
    bestFor: 'Long-form essays, audiobooks, cinema narration',
    sampleLine: 'Across the quiet valley, the morning mist lifted just before the first train arrived.',
    category: 'deep',
  },
  {
    id: 'fenrir-cinema',
    voiceName: 'Fenrir',
    displayName: 'Fenrir',
    register: 'Textured Bass-Baritone',
    toneSummary: 'Rich, dramatic timbre built for gravitas and character.',
    defaultStyle: 'Rich, dramatic storyteller with subtle intensity',
    bestFor: 'Fiction audiobooks, trailers, dramatic monologues',
    sampleLine: 'Some stories wait decades to be told, and others demand to be heard tonight.',
    category: 'deep',
  },
  {
    id: 'zephyr-concierge',
    voiceName: 'Zephyr',
    displayName: 'Zephyr',
    register: 'Crisp Soprano',
    toneSummary: 'Light, poised, and reassuring with crystal-clear diction.',
    defaultStyle: 'Friendly, poised, articulate guide',
    bestFor: 'Tutorials, meditation guides, customer concierge',
    sampleLine: 'Take a slow breath in, and let us walk through each step together at your own pace.',
    category: 'crisp',
  },
  {
    id: 'kore-editorial',
    voiceName: 'Kore',
    displayName: 'Kore · Editorial',
    register: 'Intimate Alto',
    toneSummary: 'Close-mic, thoughtful delivery suited for essays and journals.',
    defaultStyle: 'Intimate, close-microphone editorial reader, thoughtful pauses',
    bestFor: 'Newsletters, memoirs, reflective essays',
    sampleLine: 'The best ideas rarely arrive during meetings; they surface on quiet walks home.',
    category: 'warm',
  },
  {
    id: 'puck-storyteller',
    voiceName: 'Puck',
    displayName: 'Puck · Storyteller',
    register: 'Expressive Tenor',
    toneSummary: 'Playful and nimble, ideal for dynamic dialogue and humor.',
    defaultStyle: 'Playful, expressive storyteller with warm smile',
    bestFor: 'Podcast banter, character reads, educational videos',
    sampleLine: 'Honestly, I thought the microphone was muted <laugh> until everyone started nodding.',
    category: 'bright',
  },
  {
    id: 'zephyr-news',
    voiceName: 'Zephyr',
    displayName: 'Zephyr · Broadcast',
    register: 'Crisp Anchor',
    toneSummary: 'Clean, authoritative broadcast clarity without robotic stiffness.',
    defaultStyle: 'Crisp, authoritative morning broadcast anchor',
    bestFor: 'Daily briefings, financial updates, announcements',
    sampleLine: 'Good morning. Here are the three major shifts shaping global energy markets today.',
    category: 'crisp',
  },
];

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'natural',
    label: 'Natural Conversational',
    prompt: 'Natural, relaxed conversational voice with authentic breathing and warmth',
    description: 'Everyday human cadence without broadcast stiffness',
  },
  {
    id: 'podcast',
    label: 'Podcast Host',
    prompt: 'Enthusiastic, articulate podcast host speaking naturally into a studio mic',
    description: 'Lively, engaging rhythm for interviews and intros',
  },
  {
    id: 'documentary',
    label: 'Documentary',
    prompt: 'Unhurried, grounded documentary narrator with measured pauses and gravitas',
    description: 'Thoughtful pacing for essays and storytelling',
  },
  {
    id: 'broadcast',
    label: 'News Briefing',
    prompt: 'Clear, poised, professional broadcast anchor delivering concise updates',
    description: 'Crisp diction for briefings and product updates',
  },
  {
    id: 'calm',
    label: 'Calm & Restorative',
    prompt: 'Soft, soothing, unhurried guide with gentle tone and unforced pauses',
    description: 'Ideal for mindfulness, sleep stories, and tutorials',
  },
  {
    id: 'storyteller',
    label: 'Dramatic Fiction',
    prompt: 'Expressive audiobook narrator shifting subtly with emotional tension',
    description: 'Dynamic range for novels and scripted scenes',
  },
];

export const VOCAL_CUES = [
  { label: 'Breath', token: '<breath>', title: 'Insert subtle inhale pause' },
  { label: 'Laugh', token: '<laugh>', title: 'Insert natural light laugh' },
  { label: 'Gasp', token: '<gasp>', title: 'Insert surprised gasp' },
];

export const DIALOGUE_CUES = [
  ...VOCAL_CUES,
  { label: '|mhm|', token: '|mhm|', title: 'Insert subtle listener backchannel' },
  { label: '|yeah|', token: '|yeah|', title: 'Insert natural agreement backchannel' },
];

export const SINGLE_SAMPLES: { id: string; label: string; styleId: string; text: string }[] = [
  {
    id: 'essay',
    label: 'Editorial Essay',
    styleId: 'documentary',
    text: 'Good audio does not feel synthesized; it feels present. <breath> When pacing, emphasis, and breath align with meaning, listeners stop noticing the technology and simply lean into the story.',
  },
  {
    id: 'product',
    label: 'Product Launch',
    styleId: 'podcast',
    text: 'Meet the new standard for spoken audio. Write naturally, add a quick pause or <laugh> where it feels right, and export studio-grade speech in seconds—without captchas or robotic phrasing.',
  },
  {
    id: 'calm',
    label: 'Guided Reset',
    styleId: 'calm',
    text: 'Drop your shoulders away from your ears. <breath> Notice the quiet weight of your hands resting on the desk, and take one slow, unhurried breath before moving to the next task.',
  },
];

export const DEFAULT_DIALOGUE_LINES: DialogueLine[] = [
  {
    id: 'line-1',
    speakerSlot: 'A',
    text: 'Welcome back to Soundcraft. <breath> Today we are testing whether AI voices can finally sound like two people sharing a real studio.',
  },
  {
    id: 'line-2',
    speakerSlot: 'B',
    text: '|mhm| What gives it away for me is always the timing—how someone reacts mid-thought instead of waiting politely for a timer.',
  },
  {
    id: 'line-3',
    speakerSlot: 'A',
    text: 'Exactly! |yeah| Even a tiny breath or a genuine laugh <laugh> changes the entire room feel.',
  },
];
