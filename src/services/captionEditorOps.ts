import type { CaptionSegment, CaptionWord } from '@/types/caption';

function createWordId(segId: string, idx: number): string {
  return `${segId}-w-${idx}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createSegmentId(): string {
  return `seg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function distributeWordsInRange(
  rawText: string,
  start: number,
  end: number,
  segId: string,
): CaptionWord[] {
  const parts = rawText.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return [];
  const safeEnd = Math.max(start + 0.1, end);
  const step = (safeEnd - start) / parts.length;
  return parts.map((text, idx) => ({
    id: createWordId(segId, idx),
    text,
    start: Number((start + idx * step).toFixed(3)),
    end: Number((start + (idx + 1) * step).toFixed(3)),
  }));
}

export function updateSegmentText(
  segments: CaptionSegment[],
  segmentId: string,
  newText: string,
): CaptionSegment[] {
  return segments.map((seg) => {
    if (seg.id !== segmentId) return seg;
    const cleaned = newText.replace(/\s+/g, ' ').trimStart();
    const words = distributeWordsInRange(cleaned, seg.start, seg.end, seg.id);
    return {
      ...seg,
      text: cleaned,
      words,
    };
  });
}

export function updateWordText(
  segments: CaptionSegment[],
  segmentId: string,
  wordId: string,
  newWordText: string,
): CaptionSegment[] {
  return segments.map((seg) => {
    if (seg.id !== segmentId) return seg;
    const words = seg.words
      .map((w) => (w.id === wordId ? { ...w, text: newWordText.trim() } : w))
      .filter((w) => w.text.length > 0);
    return {
      ...seg,
      words,
      text: words.map((w) => w.text).join(' '),
    };
  });
}

export function updateSegmentTiming(
  segments: CaptionSegment[],
  segmentId: string,
  rawStart: number,
  rawEnd: number,
): CaptionSegment[] {
  const start = Number(Math.max(0, rawStart).toFixed(3));
  const end = Number(Math.max(start + 0.1, rawEnd).toFixed(3));

  return segments
    .map((seg) => {
      if (seg.id !== segmentId) return seg;
      const oldSpan = Math.max(0.1, seg.end - seg.start);
      const newSpan = end - start;
      const words = seg.words.map((w) => {
        const relStart = (w.start - seg.start) / oldSpan;
        const relEnd = (w.end - seg.start) / oldSpan;
        return {
          ...w,
          start: Number((start + Math.max(0, Math.min(1, relStart)) * newSpan).toFixed(3)),
          end: Number((start + Math.max(0.05, Math.min(1, relEnd)) * newSpan).toFixed(3)),
        };
      });
      return {
        ...seg,
        start,
        end,
        words,
      };
    })
    .sort((a, b) => a.start - b.start);
}

export function splitSegment(
  segments: CaptionSegment[],
  segmentId: string,
  splitAtWordIndex?: number,
): CaptionSegment[] {
  const idx = segments.findIndex((s) => s.id === segmentId);
  if (idx === -1) return segments;

  const target = segments[idx];
  const words =
    target.words.length > 0
      ? target.words
      : distributeWordsInRange(target.text, target.start, target.end, target.id);

  if (words.length < 2) return segments;

  const splitIdx =
    typeof splitAtWordIndex === 'number' && splitAtWordIndex > 0 && splitAtWordIndex < words.length
      ? splitAtWordIndex
      : Math.floor(words.length / 2);

  const firstWords = words.slice(0, splitIdx);
  const secondWords = words.slice(splitIdx);
  const midTime = Number(firstWords[firstWords.length - 1].end.toFixed(3));

  const firstSeg: CaptionSegment = {
    id: target.id,
    start: target.start,
    end: Math.max(target.start + 0.1, midTime),
    text: firstWords.map((w) => w.text).join(' '),
    words: firstWords,
  };

  const secondId = createSegmentId();
  const secondSeg: CaptionSegment = {
    id: secondId,
    start: Math.max(firstSeg.end, secondWords[0].start),
    end: Math.max(firstSeg.end + 0.1, target.end),
    text: secondWords.map((w) => w.text).join(' '),
    words: secondWords.map((w, wIdx) => ({ ...w, id: createWordId(secondId, wIdx) })),
  };

  return [...segments.slice(0, idx), firstSeg, secondSeg, ...segments.slice(idx + 1)];
}

export function mergeWithNextSegment(
  segments: CaptionSegment[],
  segmentId: string,
): CaptionSegment[] {
  const idx = segments.findIndex((s) => s.id === segmentId);
  if (idx === -1 || idx >= segments.length - 1) return segments;

  const current = segments[idx];
  const next = segments[idx + 1];
  const mergedWords = [...current.words, ...next.words];

  const merged: CaptionSegment = {
    id: current.id,
    start: Math.min(current.start, next.start),
    end: Math.max(current.end, next.end),
    text: [current.text, next.text].filter(Boolean).join(' ').trim(),
    words: mergedWords,
  };

  return [...segments.slice(0, idx), merged, ...segments.slice(idx + 2)];
}

export function addSegmentAtTime(
  segments: CaptionSegment[],
  atTime: number,
  initialText = 'New caption segment',
): { segments: CaptionSegment[]; addedId: string } {
  const start = Number(Math.max(0, atTime).toFixed(3));
  const end = Number((start + 2).toFixed(3));
  const id = createSegmentId();
  const newSeg: CaptionSegment = {
    id,
    start,
    end,
    text: initialText,
    words: distributeWordsInRange(initialText, start, end, id),
  };

  const next = [...segments, newSeg].sort((a, b) => a.start - b.start);
  return { segments: next, addedId: id };
}

export function deleteSegmentById(
  segments: CaptionSegment[],
  segmentId: string,
): CaptionSegment[] {
  return segments.filter((s) => s.id !== segmentId);
}
