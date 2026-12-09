import type { CaptionSegment, CaptionStyleConfig } from '@/types/caption';

const EMOJI_KEYWORDS: readonly [RegExp, string][] = [
  [/\b(ai|tool|tech|app|software)\b/i, '🤖'],
  [/\b(amazing|awesome|kamaal|zabardast|crazy|insane)\b/i, '🔥'],
  [/\b(video|reel|camera|shoot|edit)\b/i, '🎬'],
  [/\b(money|free|paisa|save|earn)\b/i, '💸'],
  [/\b(love|like|subscribe|dil)\b/i, '💜'],
  [/\b(fast|seconds|speed|jaldi)\b/i, '⚡'],
];

export function applyTextCase(text: string, transform: CaptionStyleConfig['textTransform']): string {
  switch (transform) {
    case 'uppercase':
      return text.toUpperCase();
    case 'lowercase':
      return text.toLowerCase();
    case 'none':
      return text;
  }
}

export function decorateWithEmoji(text: string, showEmojis: boolean): string {
  if (!showEmojis) return text;
  for (const [pattern, emoji] of EMOJI_KEYWORDS) {
    if (pattern.test(text) && !text.includes(emoji)) {
      return `${text} ${emoji}`;
    }
  }
  return text;
}

export interface ActiveCaptionFrame {
  segment: CaptionSegment;
  words: string[];
  activeWordIndex: number;
}

export function getActiveCaptionFrame(
  segments: CaptionSegment[],
  currentTime: number,
  style: CaptionStyleConfig,
): ActiveCaptionFrame | null {
  const segment = segments.find((s) => currentTime >= s.start && currentTime <= s.end);
  if (!segment) return null;

  const rawWords =
    segment.words.length > 0
      ? segment.words.map((w) => w.text)
      : segment.text.trim().split(/\s+/).filter(Boolean);

  if (rawWords.length === 0) return null;

  let activeWordIndex = -1;
  if (segment.words.length > 0) {
    activeWordIndex = segment.words.findIndex(
      (w) => currentTime >= w.start && currentTime <= w.end,
    );
    if (activeWordIndex === -1) {
      // Fall back to nearest preceding word inside the segment
      for (let i = segment.words.length - 1; i >= 0; i--) {
        if (currentTime >= segment.words[i].start) {
          activeWordIndex = i;
          break;
        }
      }
      if (activeWordIndex === -1) activeWordIndex = 0;
    }
  } else {
    const progress =
      segment.end > segment.start
        ? (currentTime - segment.start) / (segment.end - segment.start)
        : 0;
    activeWordIndex = Math.min(
      rawWords.length - 1,
      Math.max(0, Math.floor(progress * rawWords.length)),
    );
  }

  const transformedWords = rawWords.map((w) => applyTextCase(w, style.textTransform));
  if (style.showEmojis && transformedWords.length > 0) {
    const joined = decorateWithEmoji(segment.text, true);
    const addedEmoji = joined.slice(segment.text.length).trim();
    if (addedEmoji) {
      transformedWords[transformedWords.length - 1] = `${
        transformedWords[transformedWords.length - 1]
      } ${addedEmoji}`;
    }
  }

  return {
    segment,
    words: transformedWords,
    activeWordIndex,
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace('#', '').trim();
  if (cleaned.length === 3) {
    const r = Number.parseInt(cleaned[0] + cleaned[0], 16);
    const g = Number.parseInt(cleaned[1] + cleaned[1], 16);
    const b = Number.parseInt(cleaned[2] + cleaned[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (cleaned.length === 6) {
    const r = Number.parseInt(cleaned.slice(0, 2), 16);
    const g = Number.parseInt(cleaned.slice(2, 4), 16);
    const b = Number.parseInt(cleaned.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(16, 11, 25, ${alpha})`;
}
