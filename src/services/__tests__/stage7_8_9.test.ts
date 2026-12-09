import { describe, expect, it } from 'vitest';
import { getTemplatePreset } from '@/data/templates';
import {
  buildFfconcatManifest,
  buildFfmpegArgs,
  buildOverlayTimeline,
  computeExportDimensions,
  parseFfmpegTimeSeconds,
} from '../ffmpegExportService';
import {
  formatSrtTimestamp,
  formatVttTimestamp,
  generateSrt,
  generateVtt,
  sanitizeDownloadFilename,
} from '../subtitleExporter';
import {
  clearAllSessionApiKeys,
  clearSessionApiKey,
  getSessionApiKey,
  hasSessionApiKey,
  parseGeminiSegmentsPayload,
  parseOpenAiVerbosePayload,
  setSessionApiKey,
} from '../byoAiService';
import {
  isValidAdSlotId,
  isValidPublisherId,
  normalizePublisherId,
  shouldRenderAdPlacement,
  toAdsTxtPublisherId,
} from '@/config/adsense';
import type { CaptionSegment } from '@/types/caption';

const SEGMENTS: CaptionSegment[] = [
  {
    id: 's1',
    start: 0.5,
    end: 2.0,
    text: 'Guys aaj AI tool dekho',
    words: [
      { id: 'w1', text: 'Guys', start: 0.5, end: 0.8 },
      { id: 'w2', text: 'aaj', start: 0.8, end: 1.1 },
      { id: 'w3', text: 'AI', start: 1.1, end: 1.5 },
      { id: 'w4', text: 'tool', start: 1.5, end: 1.75 },
      { id: 'w5', text: 'dekho', start: 1.75, end: 2.0 },
    ],
  },
];

describe('Stage 7 Export, Stage 8 BYO AI, and Stage 9 AdSense Gating', () => {
  it('generates valid SRT and VTT subtitles with accurate timestamps', () => {
    expect(formatSrtTimestamp(62.45)).toBe('00:01:02,450');
    expect(formatVttTimestamp(62.45)).toBe('00:01:02.450');

    const srt = generateSrt(SEGMENTS);
    expect(srt).toContain('00:00:00,500 --> 00:00:02,000');
    expect(srt).toContain('Guys aaj AI tool dekho');

    const vtt = generateVtt(SEGMENTS);
    expect(vtt.startsWith('WEBVTT\n\n')).toBe(true);
    expect(vtt).toContain('00:00:00.500 --> 00:00:02.000');

    expect(sanitizeDownloadFilename('my: reel/video?')).toBe('my-reel-video');
  });

  it('computes even MP4 dimensions and builds FFmpeg overlay args', () => {
    const v916 = computeExportDimensions(1920, 1080, '9:16', 'medium');
    expect(v916.width % 2).toBe(0);
    expect(v916.height % 2).toBe(0);
    expect(v916.width).toBeLessThan(v916.height);

    const v11 = computeExportDimensions(1920, 1080, '1:1', 'fast');
    expect(v11.width).toBe(v11.height);

    const preset = getTemplatePreset('creator');
    const slices = buildOverlayTimeline(SEGMENTS, preset.style, 4.0);
    expect(slices.length).toBeGreaterThanOrEqual(3); // gap + 5 words + tail gap
    const manifest = buildFfconcatManifest(
      slices,
      slices.map((_, i) => `f_${i}.png`),
    );
    expect(manifest).toContain('ffconcat version 1.0');

    const args = buildFfmpegArgs('input.mp4', 'output.mp4', v916, 'medium', true);
    expect(args.join(' ')).toContain('overlay=0:0:eof_action=pass[outv]');
    expect(args).toContain('libx264');
    expect(args).toContain('-threads');
    expect(args).toContain('1');
    expect(parseFfmpegTimeSeconds('frame=  120 fps= 24 q=23.0 size= 256kB time=00:01:04.25 bitrate=32.6kbits/s')).toBeCloseTo(64.25, 2);
    expect(parseFfmpegTimeSeconds('no timestamp here')).toBeNull();
  });

  it('stores BYO AI keys strictly in session memory and parses provider payloads', () => {
    clearAllSessionApiKeys();
    expect(hasSessionApiKey('gemini')).toBe(false);

    setSessionApiKey('gemini', 'test-session-secret');
    expect(hasSessionApiKey('gemini')).toBe(true);
    expect(getSessionApiKey('gemini')).toBe('test-session-secret');

    clearSessionApiKey('gemini');
    expect(hasSessionApiKey('gemini')).toBe(false);
    expect(getSessionApiKey('gemini')).toBe('');

    const geminiSegs = parseGeminiSegmentsPayload(
      '```json\n{"segments":[{"start_seconds":0.2,"end_seconds":1.8,"text":"Aaj amazing reel banate hain","words":[{"word":"Aaj","start_seconds":0.2,"end_seconds":0.5},{"word":"amazing","start_seconds":0.5,"end_seconds":0.9},{"word":"reel","start_seconds":0.9,"end_seconds":1.2},{"word":"banate","start_seconds":1.2,"end_seconds":1.5},{"word":"hain","start_seconds":1.5,"end_seconds":1.8}]}]}\n```',
    );
    expect(geminiSegs).toHaveLength(1);
    expect(geminiSegs[0].words).toHaveLength(5);
    expect(geminiSegs[0].words[1].start).toBe(0.5);

    const oaiSegs = parseOpenAiVerbosePayload({
      segments: [{ start: 0, end: 1.5, text: 'Hello world' }],
      words: [
        { word: 'Hello', start: 0, end: 0.7 },
        { word: 'world', start: 0.7, end: 1.5 },
      ],
    });
    expect(oaiSegs).toHaveLength(1);
    expect(oaiSegs[0].words).toHaveLength(2);
  });

  it('keeps AdSense placements disabled by default and enables them only when approved with valid IDs', () => {
    expect(isValidPublisherId('')).toBe(false);
    expect(isValidPublisherId('invalid-id')).toBe(false);
    expect(isValidPublisherId('ca-pub-2791898546368668')).toBe(true);
    expect(normalizePublisherId('pub-2791898546368668')).toBe('ca-pub-2791898546368668');
    expect(toAdsTxtPublisherId('ca-pub-2791898546368668')).toBe('pub-2791898546368668');
    expect(isValidAdSlotId('1234567890')).toBe(true);
    expect(isValidAdSlotId('')).toBe(false);

    const disabledConfig = {
      publisherId: 'ca-pub-2791898546368668',
      adsEnabled: false,
      slots: {
        'header-banner': '1234567890',
        'between-sections': '1234567890',
        'bottom-banner': '1234567890',
        'desktop-sidebar': '1234567890',
        'below-editor': '1234567890',
      },
    };
    expect(shouldRenderAdPlacement('header-banner', disabledConfig)).toBe(false);

    const enabledConfig = {
      ...disabledConfig,
      adsEnabled: true,
    };
    expect(shouldRenderAdPlacement('header-banner', enabledConfig)).toBe(true);
  });
});
