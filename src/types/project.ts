import type { CaptionSegment, CaptionStyleConfig, LanguageMode } from './caption';

export type AiProviderId = 'gemini' | 'openai';
export type AspectRatioPreset = 'original' | '9:16' | '16:9' | '1:1';
export type ExportFormat = 'mp4' | 'srt' | 'vtt';
export type ExportQuality = 'high' | 'medium' | 'fast';

export interface VideoMetadata {
  name: string;
  sizeBytes: number;
  mimeType: string;
  durationSeconds: number;
  width: number;
  height: number;
  thumbnailDataUrl?: string;
}

export interface VideoProject {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  language: LanguageMode;
  aiProvider: AiProviderId;
  aspectRatio: AspectRatioPreset;
  videoMeta: VideoMetadata;
  segments: CaptionSegment[];
  style: CaptionStyleConfig;
}
