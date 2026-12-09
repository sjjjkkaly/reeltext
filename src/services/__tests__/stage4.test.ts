import { describe, expect, it } from 'vitest';
import {
  applyLanguagePostProcessing,
  devanagariToRomanHinglish,
  formatEnglishCaption,
  resegmentCaptions,
} from '../multilingualProcessor';
import type { CaptionSegment } from '@/types/caption';

describe('Stage 4 Multilingual & Hinglish Processor', () => {
  it('preserves natural Roman Hinglish code-switching from mixed Devanagari/English input', () => {
    const mixed = 'Guys, आज मैं आपको एक amazing AI tool दिखाने वाला हूँ।';
    const roman = devanagariToRomanHinglish(mixed);
    expect(roman).toBe('Guys, aaj main aapko ek amazing AI tool dikhane wala hoon.');
  });

  it('keeps pure English Hinglish input intact without forced translation', () => {
    const input = 'Guys, aaj main aapko ek amazing AI tool dikhane wala hoon.';
    expect(devanagariToRomanHinglish(input)).toBe(input);
  });

  it('preserves Devanagari script in Hindi mode and formats English captions cleanly', () => {
    const hindiSegs: CaptionSegment[] = [
      {
        id: 'seg-0',
        start: 0,
        end: 2.5,
        text: 'नमस्ते   दोस्तों !',
        words: [
          { id: 'w-0', text: 'नमस्ते', start: 0, end: 1.2 },
          { id: 'w-1', text: 'दोस्तों!', start: 1.2, end: 2.5 },
        ],
      },
    ];
    const processedHindi = applyLanguagePostProcessing(hindiSegs, 'hindi');
    expect(processedHindi[0].text).toBe('नमस्ते दोस्तों!');

    expect(formatEnglishCaption('i built this for creators .')).toBe(
      'I built this for creators.',
    );
  });

  it('re-chunks captions by wordsPerLine and maxCharsPerLine while keeping word timestamps', () => {
    const segs: CaptionSegment[] = [
      {
        id: 'seg-0',
        start: 0,
        end: 3,
        text: 'One two three four five six',
        words: [
          { id: 'w0', text: 'One', start: 0, end: 0.5 },
          { id: 'w1', text: 'two', start: 0.5, end: 1.0 },
          { id: 'w2', text: 'three', start: 1.0, end: 1.5 },
          { id: 'w3', text: 'four', start: 1.5, end: 2.0 },
          { id: 'w4', text: 'five', start: 2.0, end: 2.5 },
          { id: 'w5', text: 'six', start: 2.5, end: 3.0 },
        ],
      },
    ];

    const chunked = resegmentCaptions(segs, 3, 40);
    expect(chunked).toHaveLength(2);
    expect(chunked[0].text).toBe('One two three');
    expect(chunked[0].start).toBe(0);
    expect(chunked[0].end).toBe(1.5);
    expect(chunked[1].text).toBe('four five six');
    expect(chunked[1].start).toBe(1.5);
    expect(chunked[1].end).toBe(3.0);
  });
});
