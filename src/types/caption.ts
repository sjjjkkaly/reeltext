export type LanguageMode = 'hinglish' | 'hindi' | 'english';

export type CaptionTemplateId =
  | 'hormozi'
  | 'mrbeast'
  | 'karaoke'
  | 'minimal'
  | 'neon'
  | 'pop'
  | 'gradient'
  | 'podcast'
  | 'classic'
  | 'creator';

export type CaptionPosition = 'top' | 'middle' | 'bottom';
export type CaptionAlignment = 'left' | 'center' | 'right';
export type CaptionAnimation = 'none' | 'pop' | 'karaoke' | 'slide' | 'glow';
export type TextCaseTransform = 'none' | 'uppercase' | 'lowercase';

export interface CaptionStyleConfig {
  templateId: CaptionTemplateId;
  fontFamily: string;
  fontSize: number; // px relative to 1080p reference height or preview scale
  fontWeight: number;
  textColor: string;
  highlightColor: string;
  backgroundColor: string;
  backgroundOpacity: number; // 0 to 1
  outlineColor: string;
  outlineWidth: number; // px
  shadowColor: string;
  shadowBlur: number; // px
  position: CaptionPosition;
  alignment: CaptionAlignment;
  lineSpacing: number;
  letterSpacing: number;
  wordsPerLine: number;
  maxCharsPerLine: number;
  animation: CaptionAnimation;
  animationSpeed: number; // multiplier: 0.5 to 2
  wordHighlight: boolean;
  showEmojis: boolean;
  textTransform: TextCaseTransform;
  marginVertical: number; // % from edge
  marginHorizontal: number; // % from side
}

export interface CaptionTemplatePreset {
  id: CaptionTemplateId;
  name: string;
  badge: string;
  description: string;
  sampleLine: string;
  highlightWordIndex: number;
  style: CaptionStyleConfig;
}

export interface CaptionWord {
  id: string;
  text: string;
  start: number; // seconds
  end: number; // seconds
  confidence?: number;
}

export interface CaptionSegment {
  id: string;
  start: number;
  end: number;
  text: string;
  words: CaptionWord[];
}
