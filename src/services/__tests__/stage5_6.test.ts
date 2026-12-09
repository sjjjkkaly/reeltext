import { describe, expect, it } from 'vitest';
import { CAPTION_TEMPLATES } from '@/data/templates';
import {
  addSegmentAtTime,
  deleteSegmentById,
  mergeWithNextSegment,
  splitSegment,
  updateSegmentText,
  updateSegmentTiming,
  updateWordText,
} from '@/services/captionEditorOps';
import {
  applyTextCase,
  decorateWithEmoji,
  getActiveCaptionFrame,
  hexToRgba,
} from '@/services/captionStyleEngine';
import type { CaptionSegment } from '@/types/caption';

const SAMPLE_SEGMENTS: CaptionSegment[] = [
  {
    id: 'seg-1',
    start: 0.5,
    end: 2.5,
    text: 'Guys aaj AI tool dekho',
    words: [
      { id: 'w1', text: 'Guys', start: 0.5, end: 0.9 },
      { id: 'w2', text: 'aaj', start: 0.9, end: 1.3 },
      { id: 'w3', text: 'AI', start: 1.3, end: 1.7 },
      { id: 'w4', text: 'tool', start: 1.7, end: 2.1 },
      { id: 'w5', text: 'dekho', start: 2.1, end: 2.5 },
    ],
  },
  {
    id: 'seg-2',
    start: 2.6,
    end: 4.6,
    text: 'Bahut kamaal hai',
    words: [
      { id: 'w6', text: 'Bahut', start: 2.6, end: 3.2 },
      { id: 'w7', text: 'kamaal', start: 3.2, end: 3.9 },
      { id: 'w8', text: 'hai', start: 3.9, end: 4.6 },
    ],
  },
];

describe('Stage 5 & 6 Caption Editor Operations and Templates', () => {
  it('supports editing sentences, individual words, and timestamps', () => {
    const editedText = updateSegmentText(SAMPLE_SEGMENTS, 'seg-1', 'Hello creators');
    expect(editedText[0].text).toBe('Hello creators');
    expect(editedText[0].words.map((w) => w.text)).toEqual(['Hello', 'creators']);

    const editedWord = updateWordText(SAMPLE_SEGMENTS, 'seg-1', 'w2', 'kal');
    expect(editedWord[0].text).toBe('Guys kal AI tool dekho');

    const retimed = updateSegmentTiming(SAMPLE_SEGMENTS, 'seg-1', 1.0, 3.0);
    expect(retimed[0].start).toBe(1.0);
    expect(retimed[0].end).toBe(3.0);
    expect(retimed[0].words[0].start).toBe(1.0);
  });

  it('supports splitting, merging, adding, and deleting segments', () => {
    const split = splitSegment(SAMPLE_SEGMENTS, 'seg-1', 2);
    expect(split).toHaveLength(3);
    expect(split[0].text).toBe('Guys aaj');
    expect(split[1].text).toBe('AI tool dekho');

    const merged = mergeWithNextSegment(SAMPLE_SEGMENTS, 'seg-1');
    expect(merged).toHaveLength(1);
    expect(merged[0].text).toBe('Guys aaj AI tool dekho Bahut kamaal hai');
    expect(merged[0].end).toBe(4.6);

    const added = addSegmentAtTime(SAMPLE_SEGMENTS, 5.0, 'Subscribe now');
    expect(added.segments).toHaveLength(3);
    expect(added.segments[2].text).toBe('Subscribe now');

    const deleted = deleteSegmentById(added.segments, added.addedId);
    expect(deleted).toHaveLength(2);
  });

  it('computes active caption frame and word highlighting across all 10 templates', () => {
    for (const preset of CAPTION_TEMPLATES) {
      const frame = getActiveCaptionFrame(SAMPLE_SEGMENTS, 1.45, preset.style);
      expect(frame).not.toBeNull();
      expect(frame!.activeWordIndex).toBe(2); // "AI" at 1.3..1.7s
      expect(frame!.words.length).toBe(5);
    }

    expect(applyTextCase('Hello', 'uppercase')).toBe('HELLO');
    expect(applyTextCase('Hello', 'lowercase')).toBe('hello');
    expect(decorateWithEmoji('Amazing AI tool', true)).toContain('🤖');
    expect(hexToRgba('#6D28D9', 0.5)).toBe('rgba(109, 40, 217, 0.5)');
  });
});
