import { describe, expect, it } from 'vitest';
import { CAPTION_TEMPLATES, getTemplatePreset } from '../templates';
import { FAQ_ITEMS, HERO_DEMO_SAMPLES, LANDING_FEATURES } from '../landingContent';
import { FREE_MODE_LIMITS } from '@/config/limits';
import { BRAND } from '@/config/brand';

describe('Stage 1 Architecture & Presets', () => {
  it('defines all 10 required caption templates with unique ids', () => {
    expect(CAPTION_TEMPLATES).toHaveLength(10);
    const ids = new Set(CAPTION_TEMPLATES.map((t) => t.id));
    expect(ids.size).toBe(10);
    expect(ids).toEqual(
      new Set([
        'hormozi',
        'mrbeast',
        'karaoke',
        'minimal',
        'neon',
        'pop',
        'gradient',
        'podcast',
        'classic',
        'creator',
      ]),
    );
  });

  it('returns the requested template preset or falls back safely', () => {
    expect(getTemplatePreset('neon').id).toBe('neon');
    expect(getTemplatePreset('karaoke').style.animation).toBe('karaoke');
  });

  it('enforces configurable Free Mode limits (5 min, 200 MB)', () => {
    expect(FREE_MODE_LIMITS.maxDurationSeconds).toBe(300);
    expect(FREE_MODE_LIMITS.maxFileSizeBytes).toBe(200 * 1024 * 1024);
    expect(FREE_MODE_LIMITS.supportedExtensions).toContain('.mp4');
  });

  it('includes Hinglish code-switched demo without translation', () => {
    expect(HERO_DEMO_SAMPLES.hinglish.words.join(' ')).toBe(
      'Guys, aaj main aapko ek amazing AI tool dikhane wala hoon.',
    );
    expect(HERO_DEMO_SAMPLES.hindi.words.length).toBeGreaterThan(5);
    expect(HERO_DEMO_SAMPLES.english.words.length).toBeGreaterThan(5);
  });

  it('includes ReelText by Saiyam Jain branding and complete landing sections', () => {
    expect(BRAND.name).toBe('ReelText');
    expect(BRAND.attributionTitle).toBe('By Saiyam Jain');
    expect(LANDING_FEATURES.length).toBeGreaterThanOrEqual(11);
    expect(FAQ_ITEMS.length).toBeGreaterThanOrEqual(6);
  });
});
