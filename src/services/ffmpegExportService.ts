import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { drawCaptionFrameOnCanvas } from '@/services/captionCanvasRenderer';
import { applyTextCase, decorateWithEmoji } from '@/services/captionStyleEngine';
import type { CaptionSegment, CaptionStyleConfig } from '@/types/caption';
import type { AspectRatioPreset, ExportQuality } from '@/types/project';

export interface ExportDimensions {
  width: number;
  height: number;
}

export interface OverlayStateSlice {
  start: number;
  end: number;
  words: string[];
  activeWordIndex: number;
}

export interface Mp4ExportProgress {
  phase: 'loading-ffmpeg' | 'rendering-overlays' | 'encoding-mp4' | 'completed' | 'canceled' | 'error';
  percent: number;
  message: string;
}

export interface Mp4ExportOptions {
  videoBlob: Blob;
  inputFilename: string;
  originalWidth: number;
  originalHeight: number;
  durationSeconds: number;
  aspectRatio: AspectRatioPreset;
  quality: ExportQuality;
  segments: CaptionSegment[];
  style: CaptionStyleConfig;
  onProgress?: (progress: Mp4ExportProgress) => void;
}

function makeEven(n: number): number {
  const rounded = Math.max(2, Math.round(n));
  return rounded % 2 === 0 ? rounded : rounded - 1;
}

/**
 * Computes target even MP4 dimensions preserving original quality where practical.
 */
export function computeExportDimensions(
  origWidth: number,
  origHeight: number,
  aspectRatio: AspectRatioPreset,
  quality: ExportQuality,
): ExportDimensions {
  const w = origWidth > 0 ? origWidth : 1080;
  const h = origHeight > 0 ? origHeight : 1920;
  const maxLongEdge = quality === 'fast' ? 720 : quality === 'medium' ? 1080 : 1920;

  let targetW = w;
  let targetH = h;

  if (aspectRatio === '9:16') {
    const baseH = Math.min(maxLongEdge, Math.max(h, 1280));
    targetH = baseH;
    targetW = (baseH * 9) / 16;
  } else if (aspectRatio === '16:9') {
    const baseW = Math.min(maxLongEdge, Math.max(w, 1280));
    targetW = baseW;
    targetH = (baseW * 9) / 16;
  } else if (aspectRatio === '1:1') {
    const side = Math.min(maxLongEdge, Math.max(Math.min(w, h), 1080));
    targetW = side;
    targetH = side;
  } else {
    const longEdge = Math.max(w, h);
    if (longEdge > maxLongEdge) {
      const scale = maxLongEdge / longEdge;
      targetW = w * scale;
      targetH = h * scale;
    }
  }

  return {
    width: makeEven(targetW),
    height: makeEven(targetH),
  };
}

/**
 * Builds deterministic timeline slices for caption overlay PNGs (gaps have words=[]).
 */
export function buildOverlayTimeline(
  segments: CaptionSegment[],
  style: CaptionStyleConfig,
  totalDuration: number,
): OverlayStateSlice[] {
  const sorted = [...segments]
    .filter((s) => s.text.trim().length > 0 && s.end > s.start)
    .sort((a, b) => a.start - b.start);

  if (sorted.length === 0) return [];

  const rawSlices: OverlayStateSlice[] = [];
  let cursor = 0;

  for (const seg of sorted) {
    if (seg.start > cursor + 0.02) {
      rawSlices.push({
        start: cursor,
        end: seg.start,
        words: [],
        activeWordIndex: -1,
      });
    }

    const wordsList =
      seg.words.length > 0
        ? seg.words
        : seg.text
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((t, i, arr) => {
              const step = (seg.end - seg.start) / arr.length;
              return {
                id: `${seg.id}-${i}`,
                text: t,
                start: seg.start + i * step,
                end: seg.start + (i + 1) * step,
              };
            });

    const formattedWords = wordsList.map((w) => applyTextCase(w.text, style.textTransform));
    if (style.showEmojis && formattedWords.length > 0) {
      const decorated = decorateWithEmoji(seg.text, true);
      const extra = decorated.slice(seg.text.length).trim();
      if (extra) {
        formattedWords[formattedWords.length - 1] = `${
          formattedWords[formattedWords.length - 1]
        } ${extra}`;
      }
    }

    if (style.wordHighlight && wordsList.length > 1) {
      let wordCursor = seg.start;
      for (let i = 0; i < wordsList.length; i++) {
        const wStart = i === 0 ? seg.start : Math.max(wordCursor, wordsList[i].start);
        const wEnd =
          i === wordsList.length - 1
            ? seg.end
            : Math.max(wStart + 0.04, Math.min(seg.end, wordsList[i + 1].start));
        if (wEnd > wStart + 0.01) {
          rawSlices.push({
            start: wStart,
            end: wEnd,
            words: formattedWords,
            activeWordIndex: i,
          });
          wordCursor = wEnd;
        }
      }
    } else {
      rawSlices.push({
        start: seg.start,
        end: seg.end,
        words: formattedWords,
        activeWordIndex: 0,
      });
    }

    cursor = Math.max(cursor, seg.end);
  }

  if (totalDuration > cursor + 0.05) {
    rawSlices.push({
      start: cursor,
      end: totalDuration,
      words: [],
      activeWordIndex: -1,
    });
  }

  return rawSlices;
}

export function buildFfconcatManifest(
  slices: OverlayStateSlice[],
  fileNames: string[],
): string {
  const lines = ['ffconcat version 1.0'];
  for (let i = 0; i < slices.length; i++) {
    const dur = Math.max(0.04, slices[i].end - slices[i].start).toFixed(3);
    lines.push(`file ${fileNames[i]}`);
    lines.push(`duration ${dur}`);
  }
  if (fileNames.length > 0) {
    lines.push(`file ${fileNames[fileNames.length - 1]}`);
  }
  return lines.join('\n') + '\n';
}

export function buildFfmpegArgs(
  inputName: string,
  outputName: string,
  dimensions: ExportDimensions,
  quality: ExportQuality,
  hasOverlayTrack: boolean,
): string[] {
  const crf = quality === 'high' ? '19' : quality === 'medium' ? '23' : '28';
  const preset = quality === 'high' ? 'medium' : quality === 'medium' ? 'veryfast' : 'ultrafast';

  const baseFilter = `scale=${dimensions.width}:${dimensions.height}:force_original_aspect_ratio=decrease,pad=${dimensions.width}:${dimensions.height}:(ow-iw)/2:(oh-ih)/2:black,setsar=1`;

  if (!hasOverlayTrack) {
    return [
      '-i',
      inputName,
      '-vf',
      baseFilter,
      '-c:v',
      'libx264',
      '-preset',
      preset,
      '-crf',
      crf,
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '160k',
      '-movflags',
      '+faststart',
      outputName,
    ];
  }

  return [
    '-i',
    inputName,
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    'captions.txt',
    '-filter_complex',
    `[0:v]${baseFilter}[base];[base][1:v]overlay=0:0:eof_action=pass[outv]`,
    '-map',
    '[outv]',
    '-map',
    '0:a?',
    '-c:v',
    'libx264',
    '-preset',
    preset,
    '-crf',
    crf,
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '160k',
    '-movflags',
    '+faststart',
    outputName,
  ];
}

async function canvasToPngBytes(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Failed to encode caption overlay PNG.'));
    }, 'image/png');
  });
  return new Uint8Array(await blob.arrayBuffer());
}

export class FfmpegExportController {
  private ffmpeg: FFmpeg | null = null;
  private canceled = false;

  async exportMp4(options: Mp4ExportOptions): Promise<Blob> {
    this.canceled = false;
    const ffmpeg = new FFmpeg();
    this.ffmpeg = ffmpeg;

    const dims = computeExportDimensions(
      options.originalWidth,
      options.originalHeight,
      options.aspectRatio,
      options.quality,
    );

    const progressListener = ({ progress }: { progress: number }) => {
      if (this.canceled) return;
      const pct = Math.max(0, Math.min(99, Math.round(progress * 100)));
      options.onProgress?.({
        phase: 'encoding-mp4',
        percent: pct,
        message: `Encoding captioned MP4 (${dims.width}×${dims.height}) — ${pct}%...`,
      });
    };

    ffmpeg.on('progress', progressListener);

    try {
      const useMt =
        typeof SharedArrayBuffer !== 'undefined' && globalThis.crossOriginIsolated === true;
      const baseURL = useMt
        ? 'https://cdn.jsdelivr.net/npm/@ffmpeg/core-mt@0.12.10/dist/esm'
        : 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm';

      options.onProgress?.({
        phase: 'loading-ffmpeg',
        percent: 5,
        message: `Loading FFmpeg.wasm (${useMt ? 'Multi-Threaded' : 'Single-Threaded'})...`,
      });

      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
        ...(useMt
          ? {
              workerURL: await toBlobURL(`${baseURL}/ffmpeg-core.worker.js`, 'text/javascript'),
            }
          : {}),
      });

      if (this.canceled) {
        throw new DOMException('Export canceled.', 'AbortError');
      }

      const extMatch = options.inputFilename.match(/\.(mp4|mov|webm)$/i);
      const inputName = `input${extMatch ? extMatch[0].toLowerCase() : '.mp4'}`;
      const outputName = 'output.mp4';

      await ffmpeg.writeFile(inputName, await fetchFile(options.videoBlob));

      const slices = buildOverlayTimeline(
        options.segments,
        options.style,
        options.durationSeconds,
      );

      let hasOverlayTrack = false;
      if (slices.length > 0) {
        hasOverlayTrack = true;
        options.onProgress?.({
          phase: 'rendering-overlays',
          percent: 15,
          message: `Rendering ${slices.length} styled caption frames...`,
        });

        const canvas = document.createElement('canvas');
        canvas.width = dims.width;
        canvas.height = dims.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Could not acquire Canvas2D context for caption rendering.');
        }

        // Render shared transparent blank PNG once for gaps
        ctx.clearRect(0, 0, dims.width, dims.height);
        const blankPng = await canvasToPngBytes(canvas);
        await ffmpeg.writeFile('blank.png', blankPng);

        const sliceFiles: string[] = [];
        let capCounter = 0;

        for (let i = 0; i < slices.length; i++) {
          if (this.canceled) {
            throw new DOMException('Export canceled.', 'AbortError');
          }
          const slice = slices[i];
          if (slice.words.length === 0) {
            sliceFiles.push('blank.png');
          } else {
            drawCaptionFrameOnCanvas({
              ctx,
              width: dims.width,
              height: dims.height,
              words: slice.words,
              activeWordIndex: slice.activeWordIndex,
              style: options.style,
              scaleFactor: dims.height / 1080,
            });
            const pngName = `cap_${capCounter++}.png`;
            await ffmpeg.writeFile(pngName, await canvasToPngBytes(canvas));
            sliceFiles.push(pngName);
          }

          if (i % 10 === 0) {
            const renderPct = 15 + Math.round((i / slices.length) * 20);
            options.onProgress?.({
              phase: 'rendering-overlays',
              percent: renderPct,
              message: `Preparing caption overlay frame ${i + 1} of ${slices.length}...`,
            });
          }
        }

        const manifest = buildFfconcatManifest(slices, sliceFiles);
        await ffmpeg.writeFile('captions.txt', new TextEncoder().encode(manifest));
      }

      if (this.canceled) {
        throw new DOMException('Export canceled.', 'AbortError');
      }

      options.onProgress?.({
        phase: 'encoding-mp4',
        percent: 38,
        message: `Encoding final MP4 (${dims.width}×${dims.height}) locally...`,
      });

      const args = buildFfmpegArgs(inputName, outputName, dims, options.quality, hasOverlayTrack);
      const exitCode = await ffmpeg.exec(args);

      if (this.canceled) {
        throw new DOMException('Export canceled.', 'AbortError');
      }

      if (exitCode !== 0) {
        throw new Error(`FFmpeg exited with code ${exitCode}. Try "Fast" quality or a standard MP4 input.`);
      }

      const outputData = await ffmpeg.readFile(outputName);
      const bytes =
        outputData instanceof Uint8Array
          ? new Uint8Array(outputData)
          : new TextEncoder().encode(outputData);
      const mp4Blob = new Blob([bytes], { type: 'video/mp4' });

      options.onProgress?.({
        phase: 'completed',
        percent: 100,
        message: 'MP4 rendering complete!',
      });

      return mp4Blob;
    } catch (err) {
      if (this.canceled || (err instanceof DOMException && err.name === 'AbortError')) {
        options.onProgress?.({
          phase: 'canceled',
          percent: 0,
          message: 'Export canceled.',
        });
        throw new DOMException('Export canceled.', 'AbortError');
      }

      const msg =
        err instanceof Error
          ? err.message
          : 'FFmpeg.wasm encountered an unexpected error during rendering.';
      options.onProgress?.({
        phase: 'error',
        percent: 0,
        message: msg,
      });
      throw new Error(msg);
    } finally {
      ffmpeg.off('progress', progressListener);
      try {
        ffmpeg.terminate();
      } catch {
        // ignore termination cleanup error
      }
      this.ffmpeg = null;
    }
  }

  cancel(): void {
    this.canceled = true;
    try {
      this.ffmpeg?.terminate();
    } catch {
      // ignore
    }
    this.ffmpeg = null;
  }
}
