import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { AlertCircle, CheckCircle2, Film, Info, UploadCloud } from 'lucide-react';
import { FREE_MODE_LIMITS } from '@/config/limits';
import {
  extractVideoMetadataAndThumbnail,
  formatDuration,
  formatFileSize,
  validateVideoDuration,
  validateVideoFile,
} from '@/services/videoService';
import type { VideoMetadata } from '@/types/project';
import { Button } from '@/components/ui/Button';

interface VideoUploadZoneProps {
  onVideoValidated: (file: File, metadata: VideoMetadata) => void;
  selectedMetadata?: VideoMetadata | null;
  disabled?: boolean;
}

export function VideoUploadZone({
  onVideoValidated,
  selectedMetadata = null,
  disabled = false,
}: VideoUploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);

  const processFile = async (file: File) => {
    setErrorMsg(null);
    setWarningMsg(null);

    const fileCheck = validateVideoFile(file);
    if (!fileCheck.valid) {
      setErrorMsg(fileCheck.error ?? 'Invalid video file.');
      return;
    }

    setIsInspecting(true);
    try {
      const metadata = await extractVideoMetadataAndThumbnail(file);
      const durationCheck = validateVideoDuration(metadata.durationSeconds);
      if (!durationCheck.valid) {
        setErrorMsg(durationCheck.error ?? 'Video duration exceeds Free Mode limit.');
        return;
      }

      if (fileCheck.warning) {
        setWarningMsg(fileCheck.warning);
      }
      onVideoValidated(file, metadata);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not read video metadata. Please try a standard MP4 file.',
      );
    } finally {
      setIsInspecting(false);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled || isInspecting) return;

    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !isInspecting) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  return (
    <div className="space-y-4">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-7 text-center transition-colors sm:p-9 ${
          isDragging
            ? 'border-[#C4B5FD] bg-[#6D28D9]/20'
            : 'border-[#A78BFA]/30 bg-[#08060D]/70 hover:border-[#A78BFA]/55'
        }`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
          className="sr-only"
          onChange={handleInputChange}
          disabled={disabled || isInspecting}
        />

        <div className="flex size-14 items-center justify-center rounded-2xl border border-[#A78BFA]/30 bg-gradient-to-br from-[#6D28D9]/35 to-[#9333EA]/25 text-[#C4B5FD]">
          <UploadCloud className="size-7" aria-hidden="true" />
        </div>

        <h2 className="mt-4 text-lg font-bold text-white">
          {isInspecting ? 'Inspecting video metadata...' : 'Drag & drop your video here'}
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-[#A1A1AA]">
          Supports <strong className="text-[#D4D4D8]">MP4</strong> (recommended), MOV, and WebM. Up
          to {FREE_MODE_LIMITS.maxDurationSeconds / 60} minutes and {FREE_MODE_LIMITS.maxFileSizeMB}{' '}
          MB in Free Mode—processed 100% locally.
        </p>

        <div className="mt-5">
          <Button
            type="button"
            disabled={disabled || isInspecting}
            onClick={() => inputRef.current?.click()}
          >
            <Film className="size-4" aria-hidden="true" />
            <span>{selectedMetadata ? 'Choose Another Video' : 'Upload Your Video'}</span>
          </Button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-sm text-red-200"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-400" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {warningMsg && !errorMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-950/30 p-3.5 text-sm text-amber-100"
        >
          <Info className="mt-0.5 size-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span>{warningMsg}</span>
        </div>
      )}

      {selectedMetadata && !errorMsg && (
        <div className="flex flex-col gap-4 rounded-2xl border border-[#A78BFA]/30 bg-[#100B19]/90 p-4 sm:flex-row sm:items-center">
          {selectedMetadata.thumbnailDataUrl ? (
            <img
              src={selectedMetadata.thumbnailDataUrl}
              alt={`Thumbnail preview for ${selectedMetadata.name}`}
              className="h-24 w-36 shrink-0 rounded-xl border border-white/10 object-cover bg-black"
            />
          ) : (
            <div className="flex h-24 w-36 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-black text-[#A1A1AA]">
              <Film className="size-6" aria-hidden="true" />
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <p className="truncate text-sm font-bold text-white">{selectedMetadata.name}</p>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-[#A1A1AA]">File Size</dt>
                <dd className="font-semibold text-[#D4D4D8]">
                  {formatFileSize(selectedMetadata.sizeBytes)}
                </dd>
              </div>
              <div>
                <dt className="text-[#A1A1AA]">Duration</dt>
                <dd className="font-semibold text-[#D4D4D8]">
                  {formatDuration(selectedMetadata.durationSeconds)}
                </dd>
              </div>
              <div>
                <dt className="text-[#A1A1AA]">Dimensions</dt>
                <dd className="font-semibold text-[#D4D4D8]">
                  {selectedMetadata.width > 0
                    ? `${selectedMetadata.width} × ${selectedMetadata.height}`
                    : 'Audio / Unknown'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
