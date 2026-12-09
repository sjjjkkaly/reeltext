import type { LanguageMode } from '@/types/caption';

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  iconName:
    | 'sparkles'
    | 'languages'
    | 'globe'
    | 'message'
    | 'palette'
    | 'highlighter'
    | 'edit'
    | 'sliders'
    | 'film'
    | 'file-text'
    | 'shield-check';
}

export const LANDING_FEATURES: readonly FeatureItem[] = [
  {
    id: 'auto-ai-captions',
    title: 'Free-Key AI Captions',
    description: 'Plug in your free Google Gemini API key for fast, studio-accurate captions with timestamps.',
    iconName: 'sparkles',
  },
  {
    id: 'hindi-transcription',
    title: 'Hindi Transcription',
    description: 'Recognizes spoken Hindi and preserves clean Devanagari script.',
    iconName: 'languages',
  },
  {
    id: 'english-transcription',
    title: 'English Transcription',
    description: 'Punctuated English captions tuned for creators, tutorials, and podcasts.',
    iconName: 'globe',
  },
  {
    id: 'hinglish-transcription',
    title: 'Hinglish Code-Switching',
    description: 'Preserves natural Roman Hinglish without forcing robotic translations.',
    iconName: 'message',
  },
  {
    id: 'trending-templates',
    title: '10 Trending Templates',
    description: 'Hormozi, MrBeast, Karaoke, Neon, Podcast, Creator, and more built in.',
    iconName: 'palette',
  },
  {
    id: 'word-highlighting',
    title: 'Word-by-Word Highlighting',
    description: 'Synchronized active word emphasis that boosts short-form watch time.',
    iconName: 'highlighter',
  },
  {
    id: 'editable-transcripts',
    title: 'Editable Transcripts',
    description: 'Fix any word, split or merge segments, and nudge timestamps cleanly.',
    iconName: 'edit',
  },
  {
    id: 'custom-fonts-colors',
    title: 'Custom Fonts & Colors',
    description: 'Control size, outline, shadow, alignment, margins, and highlight palettes.',
    iconName: 'sliders',
  },
  {
    id: 'video-export',
    title: 'Local MP4 Export',
    description: 'Render captioned videos directly in your browser with FFmpeg.wasm in 9:16, 16:9, or 1:1.',
    iconName: 'film',
  },
  {
    id: 'srt-vtt',
    title: 'SRT & VTT Downloads',
    description: 'Export industry-standard subtitle files for YouTube, Premiere, or CapCut.',
    iconName: 'file-text',
  },
  {
    id: 'no-login',
    title: '100% Free & No Login',
    description: 'No pricing tiers, no paywalls, and no account wall—just open and create.',
    iconName: 'shield-check',
  },
];

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
}

export const HOW_IT_WORKS_STEPS: readonly HowItWorksStep[] = [
  {
    step: 1,
    title: 'Upload Your Video',
    description: 'Drop an MP4, MOV, or WebM clip. Your video file stays in your browser.',
  },
  {
    step: 2,
    title: 'Paste Your Free AI Key',
    description: 'Connect your free Google Gemini API key (held in session memory only).',
  },
  {
    step: 3,
    title: 'Select Your Language',
    description: 'Pick Roman Hinglish, Devanagari Hindi, or English for natural recognition.',
  },
  {
    step: 4,
    title: 'Customize Your Style',
    description: 'Choose from 10 viral templates, tweak colors, and edit any word live.',
  },
  {
    step: 5,
    title: 'Export Your Video',
    description: 'Render a burned-in MP4 locally or download clean SRT and VTT files.',
  },
];

export interface WhyReelTextItem {
  title: string;
  description: string;
  badge: string;
}

export const WHY_REELTEXT_ITEMS: readonly WhyReelTextItem[] = [
  {
    title: '100% Free Forever',
    badge: 'No Pricing Tiers',
    description:
      'Every template, timeline tool, MP4 export, and SRT/VTT download is completely free. There are no subscriptions, watermarks, or upgrade walls.',
  },
  {
    title: 'Bring Your Free Gemini Key',
    badge: 'Google AI Studio',
    description:
      'Use Google’s free-tier Gemini API key directly from your browser for super-accurate Hindi, English, and Hinglish captions in seconds.',
  },
  {
    title: 'Zero Video Server Uploads',
    badge: 'Browser FFmpeg & IndexedDB',
    description:
      'Your raw video stays in your browser for playback, editing, IndexedDB autosave, and FFmpeg.wasm MP4 rendering—only lightweight extracted audio goes to your chosen AI API.',
  },
  {
    title: 'Session-Only Key Security',
    badge: 'Never Saved or Proxied',
    description:
      'Your API key lives strictly in browser session memory. It is never stored in LocalStorage or sent to any ReelText server.',
  },
  {
    title: 'No Compulsory Account',
    badge: 'Instant Studio',
    description:
      'Start captioning immediately without creating an account, confirming emails, or entering credit card details.',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'is-it-free',
    question: 'Is ReelText really 100% free with no pricing plans?',
    answer:
      'Yes. ReelText has zero paid plans, subscriptions, or watermarks. You simply bring your own API key—such as a free-tier Google Gemini API key from Google AI Studio—so there are no middleman SaaS fees.',
  },
  {
    id: 'get-gemini-key',
    question: 'How do I get a free Gemini API key?',
    answer:
      'Visit Google AI Studio (aistudio.google.com/apikey), sign in with your Google account, and click "Create API key" on the free tier. Paste it into ReelText and start generating captions in seconds.',
  },
  {
    id: 'languages',
    question: 'Which languages does ReelText support?',
    answer:
      'ReelText is built specifically for Hindi (Devanagari script), English, and natural Roman Hinglish code-switching—so mixed sentences like "Guys, aaj main aapko ek amazing AI tool dikhane wala hoon" stay authentic without forced translation. You can edit any word manually in the editor.',
  },
  {
    id: 'formats',
    question: 'What video formats and limits are supported?',
    answer:
      'ReelText supports MP4, MOV, and WebM files (MP4 is recommended for maximum browser reliability). Default browser limits are 5 minutes duration and 200 MB file size so browser audio extraction and MP4 rendering stay smooth.',
  },
  {
    id: 'privacy',
    question: 'Are my videos or API keys sent to a ReelText server?',
    answer:
      'No. ReelText has no backend server storing your videos or API keys. Your video stays in your browser (IndexedDB + FFmpeg.wasm), and your API key stays strictly in session memory. When you run AI transcription, only the lightweight extracted audio track is sent directly from your browser to your selected AI provider (Google Gemini or OpenAI).',
  },
  {
    id: 'exporting',
    question: 'What can I export after editing my captions?',
    answer:
      'You can export a burned-in MP4 video locally via FFmpeg.wasm (with your chosen template, fonts, colors, highlights, and 9:16, 16:9, 1:1, or original aspect ratio) plus standard .srt and .vtt subtitle files.',
  },
];

export interface HeroDemoSample {
  language: LanguageMode;
  label: string;
  words: readonly string[];
}

export const HERO_DEMO_SAMPLES: Record<LanguageMode, HeroDemoSample> = {
  hinglish: {
    language: 'hinglish',
    label: 'Hinglish',
    words: ['Guys,', 'aaj', 'main', 'aapko', 'ek', 'amazing', 'AI', 'tool', 'dikhane', 'wala', 'hoon.'],
  },
  hindi: {
    language: 'hindi',
    label: 'हिंदी (Hindi)',
    words: ['गाइज़,', 'आज', 'मैं', 'आपको', 'एक', 'कमाल', 'का', 'AI', 'टूल', 'दिखाने', 'वाला', 'हूँ।'],
  },
  english: {
    language: 'english',
    label: 'English',
    words: ['Creators,', 'here', 'is', 'an', 'amazing', 'AI', 'caption', 'tool', 'for', 'your', 'reels.'],
  },
};
