import { describe, expect, it } from 'vitest';
import {
  formatDuration,
  formatFileSize,
  validateVideoDuration,
  validateVideoFile,
} from '../videoService';
import { FREE_MODE_LIMITS } from '@/config/limits';

describe('Stage 2 Video Validation & Formatters', () => {
  it('accepts valid MP4, MOV, and WebM files within size limits', () => {
    const mp4 = validateVideoFile({ name: 'reel.mp4', size: 12 * 1024 * 1024, type: 'video/mp4' });
    expect(mp4.valid).toBe(true);
    expect(mp4.warning).toBeUndefined();

    const mov = validateVideoFile({ name: 'clip.MOV', size: 5 * 1024 * 1024, type: 'video/quicktime' });
    expect(mov.valid).toBe(true);
    expect(mov.warning).toContain('MP4');

    const webm = validateVideoFile({ name: 'screen.webm', size: 8 * 1024 * 1024, type: '' });
    expect(webm.valid).toBe(true);
    expect(webm.normalizedExtension).toBe('.webm');
  });

  it('rejects empty, unsupported, and oversized files with clear error messages', () => {
    const empty = validateVideoFile({ name: 'empty.mp4', size: 0, type: 'video/mp4' });
    expect(empty.valid).toBe(false);
    expect(empty.error).toContain('empty');

    const badType = validateVideoFile({ name: 'doc.pdf', size: 2048, type: 'application/pdf' });
    expect(badType.valid).toBe(false);
    expect(badType.error).toContain('Unsupported file format');

    const tooBig = validateVideoFile({
      name: 'huge.mp4',
      size: FREE_MODE_LIMITS.maxFileSizeBytes + 1,
      type: 'video/mp4',
    });
    expect(tooBig.valid).toBe(false);
    expect(tooBig.error).toContain('200 MB');
  });

  it('validates video duration against Free Mode limits', () => {
    expect(validateVideoDuration(45).valid).toBe(true);
    expect(validateVideoDuration(300).valid).toBe(true);

    const tooLong = validateVideoDuration(301);
    expect(tooLong.valid).toBe(false);
    expect(tooLong.error).toContain('5-minute');

    expect(validateVideoDuration(0).valid).toBe(false);
    expect(validateVideoDuration(Number.NaN).valid).toBe(false);
  });

  it('formats durations and file sizes accurately', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(65)).toBe('01:05');
    expect(formatDuration(3661)).toBe('1:01:01');

    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(10 * 1024 * 1024)).toBe('10.0 MB');
  });
});
