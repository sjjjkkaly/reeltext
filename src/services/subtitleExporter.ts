import { applyTextCase, decorateWithEmoji } from '@/services/captionStyleEngine';
import type { CaptionSegment, CaptionStyleConfig } from '@/types/caption';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

export function formatSrtTimestamp(seconds: number): string {
  const clamped = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const totalMs = Math.round(clamped * 1000);
  const ms = totalMs % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const s = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const m = totalMin % 60;
  const h = Math.floor(totalMin / 60);
  return `${pad2(h)}:${pad2(m)}:${pad2(s)},${pad3(ms)}`;
}

export function formatVttTimestamp(seconds: number): string {
  const clamped = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const totalMs = Math.round(clamped * 1000);
  const ms = totalMs % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const s = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const m = totalMin % 60;
  const h = Math.floor(totalMin / 60);
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}.${pad3(ms)}`;
}

function formatSubtitleText(text: string, style?: CaptionStyleConfig): string {
  if (!style) return text.trim();
  const cased = applyTextCase(text.trim(), style.textTransform);
  return decorateWithEmoji(cased, style.showEmojis);
}

export function generateSrt(
  segments: CaptionSegment[],
  style?: CaptionStyleConfig,
): string {
  const sorted = [...segments]
    .filter((s) => s.text.trim().length > 0)
    .sort((a, b) => a.start - b.start);

  return (
    sorted
      .map((seg, idx) => {
        const start = formatSrtTimestamp(seg.start);
        const end = formatSrtTimestamp(Math.max(seg.start + 0.1, seg.end));
        const body = formatSubtitleText(seg.text, style);
        return `${idx + 1}\n${start} --> ${end}\n${body}`;
      })
      .join('\n\n') + (sorted.length > 0 ? '\n' : '')
  );
}

export function generateVtt(
  segments: CaptionSegment[],
  style?: CaptionStyleConfig,
): string {
  const sorted = [...segments]
    .filter((s) => s.text.trim().length > 0)
    .sort((a, b) => a.start - b.start);

  const cues = sorted
    .map((seg, idx) => {
      const start = formatVttTimestamp(seg.start);
      const end = formatVttTimestamp(Math.max(seg.start + 0.1, seg.end));
      const body = formatSubtitleText(seg.text, style);
      return `${idx + 1}\n${start} --> ${end}\n${body}`;
    })
    .join('\n\n');

  return cues ? `WEBVTT\n\n${cues}\n` : 'WEBVTT\n\n';
}

export function sanitizeDownloadFilename(name: string, fallback = 'reeltext-captions'): string {
  const cleaned = name
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || fallback;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSrtFile(
  segments: CaptionSegment[],
  baseFilename: string,
  style?: CaptionStyleConfig,
): void {
  const srt = generateSrt(segments, style);
  const safeName = sanitizeDownloadFilename(baseFilename);
  triggerBlobDownload(new Blob([srt], { type: 'text/plain;charset=utf-8' }), `${safeName}.srt`);
}

export function downloadVttFile(
  segments: CaptionSegment[],
  baseFilename: string,
  style?: CaptionStyleConfig,
): void {
  const vtt = generateVtt(segments, style);
  const safeName = sanitizeDownloadFilename(baseFilename);
  triggerBlobDownload(new Blob([vtt], { type: 'text/vtt;charset=utf-8' }), `${safeName}.vtt`);
}
