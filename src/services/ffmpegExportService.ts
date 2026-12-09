import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { drawCaptionFrameOnCanvas } from '@/services/captionCanvasRenderer';
import {
  applyTextCase,
  decorateWithEmoji,
  getActiveCaptionFrame,
} from '@/services/captionStyleEngine';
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

const SINGLE_THREAD_CORE_CDNS = [
  'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm',
  'https://unpkg.com/@ffmpeg/core@0.12.10/dist/esm',
] as const;

const H264_CODEC_CANDIDATES = [
  'avc1.4d002a', // Main Profile Level 4.2 (up to 1080p60)
  'avc1.640028', // High Profile Level 4.0 (up to 1080p30)
  'avc1.420028', // Baseline Level 4.0
  'avc1.42001f', // Baseline Level 3.1 (720p / 608x1080)
  'avc1.42E01E', // Constrained Baseline Level 3.0
] as const;

const EXPORT_FPS = 30;
const FFMPEG_STALL_TIMEOUT_MS = 45_000;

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
  const preset = quality === 'high' ? 'superfast' : 'ultrafast';

  const baseFilter = `scale=${dimensions.width}:${dimensions.height}:force_original_aspect_ratio=decrease,pad=${dimensions.width}:${dimensions.height}:(ow-iw)/2:(oh-ih)/2:black,setsar=1`;

  if (!hasOverlayTrack) {
    return [
      '-i',
      inputName,
      '-vf',
      baseFilter,
      '-threads',
      '1',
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
    '-threads',
    '1',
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

export function parseFfmpegTimeSeconds(logMessage: string): number | null {
  const match = logMessage.match(/time=(\d{2}):(\d{2}):(\d{2}(?:\.\d+)?)/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes) || !Number.isFinite(seconds)) {
    return null;
  }
  return hours * 3600 + minutes * 60 + seconds;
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

function getSafeInputName(inputFilename: string): string {
  const extMatch = inputFilename.match(/\.(mp4|mov|webm)$/i);
  return `input${extMatch ? extMatch[0].toLowerCase() : '.mp4'}`;
}

function concatUint8Arrays(chunks: Uint8Array[]): Uint8Array {
  let totalLength = 0;
  for (const chunk of chunks) {
    totalLength += chunk.byteLength;
  }
  const combined = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

async function findSupportedH264Config(
  width: number,
  height: number,
  quality: ExportQuality,
  fps: number,
): Promise<VideoEncoderConfig | null> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return null;
  }

  const bitrate = quality === 'high' ? 8_000_000 : quality === 'medium' ? 4_500_000 : 2_500_000;
  const accelModes: HardwareAcceleration[] = ['prefer-hardware', 'no-preference'];

  for (const hardwareAcceleration of accelModes) {
    for (const codec of H264_CODEC_CANDIDATES) {
      const config: VideoEncoderConfig = {
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
        hardwareAcceleration,
        avc: { format: 'annexb' },
      };
      try {
        const result = await VideoEncoder.isConfigSupported(config);
        if (result.supported && result.config) {
          return {
            ...result.config,
            avc: { format: 'annexb' },
          };
        }
      } catch {
        // try next codec candidate
      }
    }
  }

  return null;
}

async function loadVideoElement(blob: Blob): Promise<{ video: HTMLVideoElement; objectUrl: string }> {
  const objectUrl = URL.createObjectURL(blob);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = objectUrl;

  try {
    await new Promise<void>((resolve, reject) => {
      if (video.readyState >= 2) {
        resolve();
        return;
      }
      const timer = window.setTimeout(() => {
        cleanup();
        reject(new Error('Timed out while loading video frames in browser decoder.'));
      }, 12_000);

      const onLoaded = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(new Error('Browser video decoder could not read this file format.'));
      };
      const cleanup = () => {
        window.clearTimeout(timer);
        video.removeEventListener('loadeddata', onLoaded);
        video.removeEventListener('error', onError);
      };

      video.addEventListener('loadeddata', onLoaded);
      video.addEventListener('error', onError);
      video.load();
    });
    return { video, objectUrl };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

async function seekVideoToTime(video: HTMLVideoElement, targetTime: number): Promise<void> {
  if (Math.abs(video.currentTime - targetTime) <= 0.002 && video.readyState >= 2) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error(`Video seek stalled at ${targetTime.toFixed(2)}s.`));
    }, 4_000);

    const onSeeked = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('Video frame seek error during export.'));
    };
    const cleanup = () => {
      window.clearTimeout(timer);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
    };

    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onError);
    video.currentTime = targetTime;
  });
}

async function loadSingleThreadFfmpeg(ffmpeg: FFmpeg): Promise<void> {
  let lastError: unknown;
  for (const baseURL of SINGLE_THREAD_CORE_CDNS) {
    try {
      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });
      return;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error('Unable to load FFmpeg.wasm core from CDN.');
}

export class FfmpegExportController {
  private ffmpeg: FFmpeg | null = null;
  private canceled = false;

  /**
   * Executes ffmpeg.exec with a stall watchdog so a hung WASM worker never blocks forever.
   */
  private async execWithWatchdog(
    ffmpeg: FFmpeg,
    args: string[],
    getLastActivityMs: () => number,
  ): Promise<number> {
    let stallTimer: number | undefined;
    try {
      const execPromise = ffmpeg.exec(args);
      const watchdogPromise = new Promise<never>((_, reject) => {
        stallTimer = window.setInterval(() => {
          if (this.canceled) {
            reject(new DOMException('Export canceled.', 'AbortError'));
            return;
          }
          if (Date.now() - getLastActivityMs() > FFMPEG_STALL_TIMEOUT_MS) {
            try {
              ffmpeg.terminate();
            } catch {
              // ignore cleanup errors
            }
            reject(
              new Error(
                'FFmpeg.wasm stalled during encoding. Try "Fast" quality or a shorter clip.',
              ),
            );
          }
        }, 2_000);
      });
      return await Promise.race([execPromise, watchdogPromise]);
    } finally {
      if (stallTimer !== undefined) {
        window.clearInterval(stallTimer);
      }
    }
  }

  /**
   * Primary fast path: hardware-accelerated WebCodecs H.264 + Canvas2D + single-thread FFmpeg audio mux.
   */
  private async exportViaWebCodecs(
    options: Mp4ExportOptions,
    dims: ExportDimensions,
  ): Promise<Blob> {
    const encoderConfig = await findSupportedH264Config(
      dims.width,
      dims.height,
      options.quality,
      EXPORT_FPS,
    );
    if (!encoderConfig) {
      throw new Error('WebCodecs H.264 VideoEncoder is unavailable in this browser.');
    }

    options.onProgress?.({
      phase: 'rendering-overlays',
      percent: 6,
      message: `Preparing hardware video encoder (${dims.width}×${dims.height})...`,
    });

    const { video, objectUrl } = await loadVideoElement(options.videoBlob);
    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = dims.width;
    frameCanvas.height = dims.height;
    const frameCtx = frameCanvas.getContext('2d');

    const overlayCanvas = document.createElement('canvas');
    overlayCanvas.width = dims.width;
    overlayCanvas.height = dims.height;
    const overlayCtx = overlayCanvas.getContext('2d');

    if (!frameCtx || !overlayCtx) {
      URL.revokeObjectURL(objectUrl);
      throw new Error('Could not acquire Canvas2D context for frame rendering.');
    }

    const encodedChunks: Uint8Array[] = [];
    let encoderError: Error | null = null;

    const encoder = new VideoEncoder({
      output: (chunk) => {
        const bytes = new Uint8Array(chunk.byteLength);
        chunk.copyTo(bytes);
        encodedChunks.push(bytes);
      },
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });

    try {
      encoder.configure(encoderConfig);

      const srcW = video.videoWidth || options.originalWidth || dims.width;
      const srcH = video.videoHeight || options.originalHeight || dims.height;
      const scale = Math.min(dims.width / srcW, dims.height / srcH);
      const drawW = Math.round(srcW * scale);
      const drawH = Math.round(srcH * scale);
      const drawX = Math.floor((dims.width - drawW) / 2);
      const drawY = Math.floor((dims.height - drawH) / 2);

      const actualDuration =
        Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : options.durationSeconds;
      const totalFrames = Math.max(1, Math.round(actualDuration * EXPORT_FPS));
      const frameDurationUs = Math.round(1_000_000 / EXPORT_FPS);

      let lastOverlayKey = '__init__';
      let hasActiveOverlay = false;

      for (let i = 0; i < totalFrames; i++) {
        if (this.canceled) {
          throw new DOMException('Export canceled.', 'AbortError');
        }
        if (encoderError) {
          throw encoderError;
        }

        const logicalTime = i / EXPORT_FPS;
        const seekTime = Math.min(logicalTime, Math.max(0, actualDuration - 0.02));
        await seekVideoToTime(video, seekTime);

        if (this.canceled) {
          throw new DOMException('Export canceled.', 'AbortError');
        }

        frameCtx.fillStyle = '#000000';
        frameCtx.fillRect(0, 0, dims.width, dims.height);
        frameCtx.drawImage(video, drawX, drawY, drawW, drawH);

        const active =
          options.segments.length > 0
            ? getActiveCaptionFrame(options.segments, logicalTime, options.style)
            : null;

        const nextKey = active ? `${active.segment.id}:${active.activeWordIndex}` : '__none__';
        if (nextKey !== lastOverlayKey) {
          lastOverlayKey = nextKey;
          if (active) {
            drawCaptionFrameOnCanvas({
              ctx: overlayCtx,
              width: dims.width,
              height: dims.height,
              words: active.words,
              activeWordIndex: active.activeWordIndex,
              style: options.style,
              scaleFactor: dims.height / 1080,
            });
            hasActiveOverlay = true;
          } else {
            hasActiveOverlay = false;
          }
        }

        if (hasActiveOverlay) {
          frameCtx.drawImage(overlayCanvas, 0, 0);
        }

        while (encoder.encodeQueueSize > 8) {
          if (this.canceled) {
            throw new DOMException('Export canceled.', 'AbortError');
          }
          await new Promise((resolve) => window.setTimeout(resolve, 4));
        }

        const vf = new VideoFrame(frameCanvas, {
          timestamp: i * frameDurationUs,
          duration: frameDurationUs,
        });
        try {
          encoder.encode(vf, { keyFrame: i % (EXPORT_FPS * 2) === 0 });
        } finally {
          vf.close();
        }

        if (i === 0 || i === totalFrames - 1 || i % 10 === 0) {
          const pct = 10 + Math.round(((i + 1) / totalFrames) * 76);
          options.onProgress?.({
            phase: 'encoding-mp4',
            percent: pct,
            message: `Rendering video & captions (${dims.width}×${dims.height}) — ${pct}%...`,
          });
        }
      }

      await encoder.flush();
      if (encoderError) {
        throw encoderError;
      }
    } finally {
      try {
        if (encoder.state !== 'closed') {
          encoder.close();
        }
      } catch {
        // ignore close errors
      }
      URL.revokeObjectURL(objectUrl);
    }

    const h264Bytes = concatUint8Arrays(encodedChunks);
    if (h264Bytes.byteLength === 0) {
      throw new Error('VideoEncoder produced an empty H.264 stream.');
    }

    if (this.canceled) {
      throw new DOMException('Export canceled.', 'AbortError');
    }

    options.onProgress?.({
      phase: 'encoding-mp4',
      percent: 88,
      message: 'Loading MP4 muxer to attach audio...',
    });

    const ffmpeg = new FFmpeg();
    this.ffmpeg = ffmpeg;
    let lastActivityMs = Date.now();
    const recentLogs: string[] = [];

    const logListener = ({ message }: { message: string }) => {
      lastActivityMs = Date.now();
      if (message.trim()) {
        recentLogs.push(message.trim());
        if (recentLogs.length > 20) recentLogs.shift();
      }
    };
    ffmpeg.on('log', logListener);

    try {
      await loadSingleThreadFfmpeg(ffmpeg);
      if (this.canceled) {
        throw new DOMException('Export canceled.', 'AbortError');
      }

      const inputName = getSafeInputName(options.inputFilename);
      const outputName = 'output.mp4';

      options.onProgress?.({
        phase: 'encoding-mp4',
        percent: 93,
        message: `Packaging final MP4 (${dims.width}×${dims.height})...`,
      });

      await ffmpeg.writeFile('video.h264', h264Bytes);
      await ffmpeg.writeFile(inputName, await fetchFile(options.videoBlob));

      lastActivityMs = Date.now();
      const muxArgs = [
        '-r',
        String(EXPORT_FPS),
        '-f',
        'h264',
        '-i',
        'video.h264',
        '-i',
        inputName,
        '-map',
        '0:v:0',
        '-map',
        '1:a?',
        '-c:v',
        'copy',
        '-c:a',
        'aac',
        '-b:a',
        '160k',
        '-shortest',
        '-movflags',
        '+faststart',
        outputName,
      ];

      const exitCode = await this.execWithWatchdog(ffmpeg, muxArgs, () => lastActivityMs);
      if (this.canceled) {
        throw new DOMException('Export canceled.', 'AbortError');
      }
      if (exitCode !== 0) {
        const tail = recentLogs.slice(-3).join(' | ');
        throw new Error(`MP4 muxing failed with code ${exitCode}${tail ? `: ${tail}` : ''}`);
      }

      const outputData = await ffmpeg.readFile(outputName);
      const bytes =
        outputData instanceof Uint8Array
          ? new Uint8Array(outputData)
          : new TextEncoder().encode(outputData);
      return new Blob([bytes], { type: 'video/mp4' });
    } finally {
      ffmpeg.off('log', logListener);
      try {
        ffmpeg.terminate();
      } catch {
        // ignore termination cleanup error
      }
      this.ffmpeg = null;
    }
  }

  /**
   * Reliable fallback path using single-threaded FFmpeg.wasm (avoids core-mt pthread deadlocks).
   */
  private async exportViaSingleThreadFfmpeg(
    options: Mp4ExportOptions,
    dims: ExportDimensions,
  ): Promise<Blob> {
    const ffmpeg = new FFmpeg();
    this.ffmpeg = ffmpeg;

    let highestPct = 38;
    let lastActivityMs = Date.now();
    const recentLogs: string[] = [];

    const reportEncodePct = (rawRatio: number, fpsHint?: string) => {
      if (this.canceled || !Number.isFinite(rawRatio)) return;
      const clamped = Math.max(0, Math.min(1, rawRatio));
      const pct = Math.max(highestPct, Math.min(99, 38 + Math.round(clamped * 60)));
      highestPct = pct;
      options.onProgress?.({
        phase: 'encoding-mp4',
        percent: pct,
        message: `Encoding captioned MP4 (${dims.width}×${dims.height}) — ${pct}%${
          fpsHint ? ` (${fpsHint})` : ''
        }...`,
      });
    };

    const progressListener = ({ progress }: { progress: number }) => {
      lastActivityMs = Date.now();
      if (progress > 0 && progress <= 1) {
        reportEncodePct(progress);
      }
    };

    const logListener = ({ message }: { message: string }) => {
      lastActivityMs = Date.now();
      const trimmed = message.trim();
      if (!trimmed) return;
      recentLogs.push(trimmed);
      if (recentLogs.length > 25) recentLogs.shift();

      const elapsed = parseFfmpegTimeSeconds(trimmed);
      if (elapsed !== null && options.durationSeconds > 0) {
        const fpsMatch = trimmed.match(/fps=\s*([\d.]+)/);
        const fpsLabel = fpsMatch ? `${fpsMatch[1]} fps` : undefined;
        reportEncodePct(elapsed / options.durationSeconds, fpsLabel);
      }
    };

    ffmpeg.on('progress', progressListener);
    ffmpeg.on('log', logListener);

    try {
      options.onProgress?.({
        phase: 'loading-ffmpeg',
        percent: 5,
        message: 'Loading FFmpeg.wasm (Single-Threaded)...',
      });

      await loadSingleThreadFfmpeg(ffmpeg);

      if (this.canceled) {
        throw new DOMException('Export canceled.', 'AbortError');
      }

      const inputName = getSafeInputName(options.inputFilename);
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

      lastActivityMs = Date.now();
      options.onProgress?.({
        phase: 'encoding-mp4',
        percent: 38,
        message: `Encoding final MP4 (${dims.width}×${dims.height}) locally...`,
      });

      const args = buildFfmpegArgs(inputName, outputName, dims, options.quality, hasOverlayTrack);
      const exitCode = await this.execWithWatchdog(ffmpeg, args, () => lastActivityMs);

      if (this.canceled) {
        throw new DOMException('Export canceled.', 'AbortError');
      }

      if (exitCode !== 0) {
        const tail = recentLogs.slice(-3).join(' | ');
        throw new Error(
          `FFmpeg exited with code ${exitCode}${tail ? ` (${tail})` : ''}. Try "Fast" quality or a standard MP4 input.`,
        );
      }

      const outputData = await ffmpeg.readFile(outputName);
      const bytes =
        outputData instanceof Uint8Array
          ? new Uint8Array(outputData)
          : new TextEncoder().encode(outputData);
      return new Blob([bytes], { type: 'video/mp4' });
    } finally {
      ffmpeg.off('progress', progressListener);
      ffmpeg.off('log', logListener);
      try {
        ffmpeg.terminate();
      } catch {
        // ignore termination cleanup error
      }
      this.ffmpeg = null;
    }
  }

  async exportMp4(options: Mp4ExportOptions): Promise<Blob> {
    this.canceled = false;

    const dims = computeExportDimensions(
      options.originalWidth,
      options.originalHeight,
      options.aspectRatio,
      options.quality,
    );

    try {
      let mp4Blob: Blob;

      if (typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') {
        try {
          mp4Blob = await this.exportViaWebCodecs(options, dims);
        } catch (webCodecsErr) {
          if (
            this.canceled ||
            (webCodecsErr instanceof DOMException && webCodecsErr.name === 'AbortError')
          ) {
            throw webCodecsErr;
          }
          mp4Blob = await this.exportViaSingleThreadFfmpeg(options, dims);
        }
      } else {
        mp4Blob = await this.exportViaSingleThreadFfmpeg(options, dims);
      }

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
