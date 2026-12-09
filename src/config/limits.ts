export interface FreeModeLimits {
  maxDurationSeconds: number;
  maxFileSizeBytes: number;
  maxFileSizeMB: number;
  supportedMimeTypes: readonly string[];
  supportedExtensions: readonly string[];
  maxWordsPerLineDefault: number;
}

export const FREE_MODE_LIMITS: FreeModeLimits = {
  maxDurationSeconds: 5 * 60, // 5 minutes
  maxFileSizeBytes: 200 * 1024 * 1024, // 200 MB
  maxFileSizeMB: 200,
  supportedMimeTypes: ['video/mp4', 'video/quicktime', 'video/webm'],
  supportedExtensions: ['.mp4', '.mov', '.webm'],
  maxWordsPerLineDefault: 4,
};

export const ADSENSE_PUBLISHER_ID =
  (import.meta.env.VITE_ADSENSE_PUBLISHER_ID as string | undefined)?.trim() ?? '';
