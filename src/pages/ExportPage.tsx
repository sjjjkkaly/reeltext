import { useEffect, useId, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Film,
  Loader2,
  Upload,
  XCircle,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { Button, ButtonLink } from '@/components/ui/Button';
import { AdSlot } from '@/components/ui/AdSlot';
import { VideoPreviewPlayer } from '@/components/video/VideoPreviewPlayer';
import {
  computeExportDimensions,
  FfmpegExportController,
  type Mp4ExportProgress,
} from '@/services/ffmpegExportService';
import { getProject, getProjectVideoBlob, listProjects } from '@/services/projectStorage';
import {
  downloadSrtFile,
  downloadVttFile,
  sanitizeDownloadFilename,
  triggerBlobDownload,
} from '@/services/subtitleExporter';
import { formatFileSize } from '@/services/videoService';
import { trackEvent } from '@/services/analytics';
import type { AspectRatioPreset, ExportQuality, VideoProject } from '@/types/project';

export default function ExportPage() {
  const { projectId } = useParams<{ projectId?: string }>();
  const filenameId = useId();
  const progressId = useId();
  const exporterRef = useRef<FfmpegExportController | null>(null);

  const [project, setProject] = useState<VideoProject | null>(null);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [filename, setFilename] = useState('reeltext-captioned');
  const [aspectRatio, setAspectRatio] = useState<AspectRatioPreset>('original');
  const [quality, setQuality] = useState<ExportQuality>('medium');

  const [exportProgress, setExportProgress] = useState<Mp4ExportProgress>({
    phase: 'completed',
    percent: 0,
    message: '',
  });
  const [isExporting, setIsExporting] = useState(false);
  const [exportedMp4Blob, setExportedMp4Blob] = useState<Blob | null>(null);
  const [exportedUrl, setExportedUrl] = useState<string>('');
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const target = projectId ? await getProject(projectId) : (await listProjects())[0] ?? null;
        if (!target) {
          if (active) setProject(null);
          return;
        }
        const blob = await getProjectVideoBlob(target.id);
        if (active) {
          setProject(target);
          setVideoBlob(blob);
          setAspectRatio(target.aspectRatio);
          setFilename(`${sanitizeDownloadFilename(target.title)}-captioned`);
        }
      } catch (err) {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load project.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
      exporterRef.current?.cancel();
    };
  }, [projectId]);

  useEffect(() => {
    if (!exportedMp4Blob) {
      setExportedUrl('');
      return;
    }
    const url = URL.createObjectURL(exportedMp4Blob);
    setExportedUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [exportedMp4Blob]);

  const handleStartMp4Export = async () => {
    if (!project || !videoBlob || isExporting) return;
    setExportError(null);
    setExportedMp4Blob(null);
    setIsExporting(true);

    const controller = new FfmpegExportController();
    exporterRef.current = controller;

    try {
      const mp4 = await controller.exportMp4({
        videoBlob,
        inputFilename: project.videoMeta.name,
        originalWidth: project.videoMeta.width,
        originalHeight: project.videoMeta.height,
        durationSeconds: project.videoMeta.durationSeconds,
        aspectRatio,
        quality,
        segments: project.segments,
        style: project.style,
        onProgress: setExportProgress,
      });
      trackEvent('download_completed', {
        export_format: 'mp4_rendered',
        aspect_ratio: aspectRatio,
        quality,
      });
      setExportedMp4Blob(mp4);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setExportError(err instanceof Error ? err.message : 'MP4 export failed.');
      }
    } finally {
      setIsExporting(false);
      exporterRef.current = null;
    }
  };

  const handleCancelExport = () => {
    exporterRef.current?.cancel();
    setIsExporting(false);
  };

  if (loading) {
    return (
      <AppLayout
        title="Export Video | ReelText by Saiyam Jain"
        canonicalPath="/export"
        robots="noindex, follow"
        pageType="app-workspace"
      >
        <div className="flex min-h-[50dvh] items-center justify-center text-sm text-[#C4B5FD]">
          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
          Loading export workspace...
        </div>
      </AppLayout>
    );
  }

  if (loadError || !project || !videoBlob) {
    return (
      <AppLayout
        title="Export Video | ReelText by Saiyam Jain"
        canonicalPath="/export"
        robots="noindex, follow"
        pageType="app-workspace"
      >
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          <Card className="p-8 text-center">
            <h1 className="text-2xl font-extrabold text-white">
              {loadError ? 'Export unavailable' : 'No project selected for export'}
            </h1>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              {loadError ?? 'Upload a video first to export captioned MP4, SRT, or VTT files.'}
            </p>
            <div className="mt-6 flex justify-center">
              <ButtonLink to="/dashboard">
                <Upload className="size-4" aria-hidden="true" />
                <span>Go to Dashboard</span>
              </ButtonLink>
            </div>
          </Card>
        </section>
      </AppLayout>
    );
  }

  const targetDims = computeExportDimensions(
    project.videoMeta.width,
    project.videoMeta.height,
    aspectRatio,
    quality,
  );

  const safeFilename = sanitizeDownloadFilename(filename);

  return (
    <AppLayout
      title={`Export ${project.title} | ReelText by Saiyam Jain`}
      canonicalPath="/export"
      robots="noindex, follow"
      pageType="app-workspace"
    >
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
              Local FFmpeg.wasm Export
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              Export Captioned Video &amp; Subtitles
            </h1>
          </div>
          <ButtonLink to={`/editor/${project.id}`} variant="secondary" size="sm">
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to Editor</span>
          </ButtonLink>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Preview Column */}
          <Card className="p-5 space-y-4">
            <h2 className="text-base font-bold text-white">Live Output Preview</h2>
            <VideoPreviewPlayer
              videoBlob={videoBlob}
              aspectRatio={aspectRatio}
              onAspectRatioChange={setAspectRatio}
              styleConfig={project.style}
              language={project.language}
              segments={project.segments}
            />

            {exportedUrl && exportedMp4Blob && (
              <div className="space-y-3 rounded-2xl border border-emerald-500/40 bg-emerald-950/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    <span>Rendered MP4 Ready ({formatFileSize(exportedMp4Blob.size)})</span>
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      trackEvent('download_completed', {
                        export_format: 'mp4',
                        aspect_ratio: aspectRatio,
                        quality,
                      });
                      triggerBlobDownload(exportedMp4Blob, `${safeFilename}.mp4`);
                    }}
                  >
                    <Download className="size-4" aria-hidden="true" />
                    <span>Download {safeFilename}.mp4</span>
                  </Button>
                </div>
                <video
                  controls
                  playsInline
                  src={exportedUrl}
                  className="max-h-72 w-full rounded-xl bg-black"
                />
              </div>
            )}
          </Card>

          {/* Export Controls Column */}
          <div className="space-y-6">
            <Card className="p-6 space-y-5">
              <h2 className="text-lg font-bold text-white">Export Settings</h2>

              <div>
                <label htmlFor={filenameId} className="block text-xs font-semibold text-[#D4D4D8]">
                  Output Filename
                </label>
                <div className="mt-1.5 flex items-center rounded-xl border border-white/15 bg-[#08060D] px-3">
                  <input
                    id={filenameId}
                    type="text"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    className="min-h-10 flex-1 bg-transparent text-sm text-white"
                  />
                  <span className="text-xs font-mono text-[#A1A1AA]">.mp4 / .srt / .vtt</span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5 text-xs">
                  <span className="font-semibold text-[#D4D4D8]">Aspect Ratio</span>
                  <select
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as AspectRatioPreset)}
                    disabled={isExporting}
                    className="min-h-10 w-full rounded-xl border border-white/15 bg-[#08060D] px-3 text-sm text-white"
                  >
                    <option value="original">Original ({project.videoMeta.width}×{project.videoMeta.height})</option>
                    <option value="9:16">9:16 Vertical (Reels / Shorts)</option>
                    <option value="16:9">16:9 Landscape (YouTube)</option>
                    <option value="1:1">1:1 Square (Feed)</option>
                  </select>
                </label>

                <label className="block space-y-1.5 text-xs">
                  <span className="font-semibold text-[#D4D4D8]">Quality Preset</span>
                  <select
                    value={quality}
                    onChange={(e) => setQuality(e.target.value as ExportQuality)}
                    disabled={isExporting}
                    className="min-h-10 w-full rounded-xl border border-white/15 bg-[#08060D] px-3 text-sm text-white"
                  >
                    <option value="high">High (Up to 1080p+, CRF 19)</option>
                    <option value="medium">Medium (Balanced up to 1080p)</option>
                    <option value="fast">Fast (720p max, fastest render)</option>
                  </select>
                </label>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#08060D]/75 p-3.5 text-xs text-[#A1A1AA] space-y-1">
                <p>
                  Output resolution: <strong className="text-white">{targetDims.width} × {targetDims.height}</strong>
                </p>
                <p>
                  Caption template: <strong className="text-[#C4B5FD] capitalize">{project.style.templateId}</strong> ({project.segments.length} segments)
                </p>
                <p>Processed 100% locally in your browser with FFmpeg.wasm.</p>
              </div>

              {(isExporting || exportProgress.message) && (
                <div className="space-y-2 rounded-xl border border-white/10 bg-[#08060D]/80 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={progressId} className="font-semibold text-white">
                      MP4 Render Progress
                    </label>
                    <span className="font-mono text-[#C4B5FD]">{exportProgress.percent}%</span>
                  </div>
                  <progress
                    id={progressId}
                    className="rt-progress"
                    max={100}
                    value={exportProgress.phase === 'loading-ffmpeg' ? undefined : exportProgress.percent}
                  />
                  <p role="status" aria-live="polite" className="text-xs text-[#D4D4D8]">
                    {exportProgress.message}
                  </p>
                </div>
              )}

              {exportError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-xs text-red-200"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-400" aria-hidden="true" />
                  <span>{exportError}</span>
                </div>
              )}

              <div className="space-y-3 pt-1">
                {!isExporting ? (
                  <Button
                    type="button"
                    size="lg"
                    className="w-full"
                    onClick={() => void handleStartMp4Export()}
                  >
                    <Film className="size-4" aria-hidden="true" />
                    <span>Render &amp; Export MP4 Video</span>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="lg"
                    variant="secondary"
                    className="w-full border-red-400/40 text-red-200 hover:bg-red-950/40"
                    onClick={handleCancelExport}
                  >
                    <XCircle className="size-4" aria-hidden="true" />
                    <span>Cancel Rendering</span>
                  </Button>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={project.segments.length === 0}
                    onClick={() => {
                      trackEvent('download_completed', { export_format: 'srt' });
                      downloadSrtFile(project.segments, safeFilename, project.style);
                    }}
                  >
                    <FileText className="size-4" aria-hidden="true" />
                    <span>Download SRT</span>
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={project.segments.length === 0}
                    onClick={() => {
                      trackEvent('download_completed', { export_format: 'vtt' });
                      downloadVttFile(project.segments, safeFilename, project.style);
                    }}
                  >
                    <FileText className="size-4" aria-hidden="true" />
                    <span>Download VTT</span>
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <AdSlot placement="bottom-banner" />
      </section>
    </AppLayout>
  );
}
