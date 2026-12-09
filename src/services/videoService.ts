import { FREE_MODE_LIMITS, type FreeModeLimits } from '@/config/limits';
import type { VideoMetadata } from '@/types/project';

export interface VideoValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
  normalizedExtension: string;
}

export function getFileExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  return idx >= 0 ? filename.slice(idx).toLowerCase() : '';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '00:00';
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function validateVideoFile(
  file: Pick<File, 'name' | 'size' | 'type'>,
  limits: FreeModeLimits = FREE_MODE_LIMITS,
): VideoValidationResult {
  const ext = getFileExtension(file.name);
  const mimeLower = (file.type || '').toLowerCase();

  if (file.size <= 0) {
    return {
      valid: false,
      normalizedExtension: ext,
      error: 'The selected file is empty (0 bytes). Please choose a valid video file.',
    };
  }

  const mimeSupported = mimeLower !== '' && limits.supportedMimeTypes.includes(mimeLower);
  const extSupported = limits.supportedExtensions.includes(ext);

  if (!mimeSupported && !extSupported) {
    return {
      valid: false,
      normalizedExtension: ext,
      error: `Unsupported file format${ext ? ` (${ext})` : ''}. ReelText supports MP4, MOV, and WebM videos.`,
    };
  }

  if (file.size > limits.maxFileSizeBytes) {
    return {
      valid: false,
      normalizedExtension: ext,
      error: `File size (${formatFileSize(file.size)}) exceeds the Free Mode limit of ${limits.maxFileSizeMB} MB to keep browser memory stable.`,
    };
  }

  const isMp4 = ext === '.mp4' || mimeLower === 'video/mp4';
  return {
    valid: true,
    normalizedExtension: ext || (isMp4 ? '.mp4' : ''),
    warning: isMp4
      ? undefined
      : 'MP4 (H.264/AAC) is recommended for best cross-browser reliability. Some MOV/WebM codecs may have limited browser preview support.',
  };
}

export function validateVideoDuration(
  durationSeconds: number,
  limits: FreeModeLimits = FREE_MODE_LIMITS,
): { valid: boolean; error?: string } {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return {
      valid: false,
      error: 'Could not read a valid video duration. The file may be corrupted or use an unsupported codec.',
    };
  }

  if (durationSeconds > limits.maxDurationSeconds) {
    const maxMins = Math.round(limits.maxDurationSeconds / 60);
    return {
      valid: false,
      error: `Video duration (${formatDuration(durationSeconds)}) exceeds the ${maxMins}-minute Free Mode limit.`,
    };
  }

  return { valid: true };
}

export async function extractVideoMetadataAndThumbnail(file: File): Promise<VideoMetadata> {
  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.preload = 'metadata';
  video.muted = true;
  video.playsInline = true;

  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        reject(new Error('Timed out while reading video metadata.'));
      }, 15000);

      video.onloadedmetadata = () => {
        window.clearTimeout(timeout);
        resolve();
      };

      video.onerror = () => {
        window.clearTimeout(timeout);
        reject(
          new Error(
            'Unable to decode this video in your browser. Try converting it to standard MP4 (H.264).',
          ),
        );
      };

      video.src = objectUrl;
    });

    const durationSeconds = Number.isFinite(video.duration) ? video.duration : 0;
    const width = video.videoWidth || 0;
    const height = video.videoHeight || 0;

    let thumbnailDataUrl: string | undefined;
    if (width > 0 && height > 0) {
      try {
        const seekTime = durationSeconds > 0.4 ? Math.min(1, durationSeconds * 0.2) : 0;
        await new Promise<void>((resolve) => {
          const timeout = window.setTimeout(() => resolve(), 3000);
          video.onseeked = () => {
            window.clearTimeout(timeout);
            resolve();
          };
          video.currentTime = seekTime;
        });

        const maxThumbWidth = 360;
        const scale = Math.min(1, maxThumbWidth / width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          thumbnailDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        }
      } catch {
        // Thumbnail capture is non-fatal; metadata is still usable
      }
    }

    return {
      name: file.name,
      sizeBytes: file.size,
      mimeType: file.type || 'video/mp4',
      durationSeconds,
      width,
      height,
      thumbnailDataUrl,
    };
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}
