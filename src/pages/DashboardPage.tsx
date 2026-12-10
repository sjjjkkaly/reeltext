import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  FolderOpen,
  HelpCircle,
  Sparkles,
  Trash2,
  Video,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { AdSlot } from '@/components/ui/AdSlot';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { VideoUploadZone } from '@/components/upload/VideoUploadZone';
import { VideoPreviewPlayer } from '@/components/video/VideoPreviewPlayer';
import { ProjectSettingsPanel } from '@/components/dashboard/ProjectSettingsPanel';
import { ByoAiPanel } from '@/components/transcription/ByoAiPanel';
import { FREE_MODE_LIMITS } from '@/config/limits';
import { getTemplatePreset } from '@/data/templates';
import { loadPreferences, savePreferences } from '@/services/preferencesStorage';
import {
  deleteProject,
  getProjectVideoBlob,
  listProjects,
  saveProject,
} from '@/services/projectStorage';
import { formatDuration, formatFileSize } from '@/services/videoService';
import { bucketDurationSeconds, bucketFileSizeMb, trackEvent } from '@/services/analytics';
import type { CaptionSegment, CaptionTemplateId, LanguageMode } from '@/types/caption';
import type { AiProviderId, AspectRatioPreset, VideoMetadata, VideoProject } from '@/types/project';

function createProjectId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function DashboardPage() {
  const initialPrefs = loadPreferences();

  const [language, setLanguage] = useState<LanguageMode>(initialPrefs.language);
  const [aiProvider, setAiProvider] = useState<AiProviderId>(initialPrefs.aiProvider);
  const [templateId, setTemplateId] = useState<CaptionTemplateId>(initialPrefs.templateId);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioPreset>(initialPrefs.aspectRatio);

  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [activeProject, setActiveProject] = useState<VideoProject | null>(null);
  const [activeBlob, setActiveBlob] = useState<Blob | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<VideoProject | null>(null);

  const refreshProjects = useCallback(async () => {
    try {
      const stored = await listProjects();
      setProjects(stored);
      if (!activeProject && stored.length > 0) {
        const latest = stored[0];
        const blob = await getProjectVideoBlob(latest.id);
        if (blob) {
          setActiveProject(latest);
          setActiveBlob(blob);
          setLanguage(latest.language);
          setAiProvider(latest.aiProvider ?? 'gemini');
          setTemplateId(latest.style.templateId);
          setAspectRatio(latest.aspectRatio);
        }
      }
    } catch (err) {
      setStorageError(
        err instanceof Error ? err.message : 'Unable to read local IndexedDB projects.',
      );
    }
  }, [activeProject]);

  useEffect(() => {
    void refreshProjects();
  }, [refreshProjects]);

  const persistActiveProjectUpdate = async (updated: VideoProject) => {
    setActiveProject(updated);
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    try {
      await saveProject(updated);
    } catch {
      // Non-fatal if browser storage is constrained
    }
  };

  const handleLanguageChange = (nextLang: LanguageMode) => {
    setLanguage(nextLang);
    savePreferences({ language: nextLang });
    trackEvent('language_selected', { language: nextLang, source: 'dashboard' });
    if (activeProject) {
      void persistActiveProjectUpdate({ ...activeProject, language: nextLang });
    }
  };

  const handleAiProviderChange = (nextProvider: AiProviderId) => {
    setAiProvider(nextProvider);
    savePreferences({ aiProvider: nextProvider });
    if (activeProject) {
      void persistActiveProjectUpdate({ ...activeProject, aiProvider: nextProvider });
    }
  };

  const handleTemplateChange = (nextTemplate: CaptionTemplateId) => {
    setTemplateId(nextTemplate);
    savePreferences({ templateId: nextTemplate });
    if (activeProject) {
      const preset = getTemplatePreset(nextTemplate);
      void persistActiveProjectUpdate({
        ...activeProject,
        style: { ...preset.style },
      });
    }
  };

  const handleAspectRatioChange = (nextRatio: AspectRatioPreset) => {
    setAspectRatio(nextRatio);
    savePreferences({ aspectRatio: nextRatio });
    if (activeProject) {
      void persistActiveProjectUpdate({ ...activeProject, aspectRatio: nextRatio });
    }
  };

  const handleVideoValidated = async (file: File, metadata: VideoMetadata) => {
    setStorageError(null);
    const preset = getTemplatePreset(templateId);
    const now = Date.now();
    const project: VideoProject = {
      id: createProjectId(),
      title: metadata.name.replace(/\.[^.]+$/, '') || 'Untitled Reel',
      createdAt: now,
      updatedAt: now,
      language,
      aiProvider,
      aspectRatio,
      videoMeta: metadata,
      segments: [],
      style: { ...preset.style },
    };

    try {
      await saveProject(project, file);
      trackEvent('video_uploaded', {
        mime_type: metadata.mimeType || 'video/mp4',
        size_bucket: bucketFileSizeMb(metadata.sizeBytes),
        duration_bucket: bucketDurationSeconds(metadata.durationSeconds),
      });
      setActiveProject(project);
      setActiveBlob(file);
      const updatedList = await listProjects();
      setProjects(updatedList);
    } catch (err) {
      setStorageError(
        err instanceof Error
          ? err.message
          : 'Failed to save video locally in IndexedDB. Your browser storage may be full.',
      );
      setActiveProject(project);
      setActiveBlob(file);
    }
  };

  const handleOpenProject = async (project: VideoProject) => {
    setStorageError(null);
    try {
      const blob = await getProjectVideoBlob(project.id);
      if (!blob) {
        setStorageError('Video file was not found in local IndexedDB for this project.');
        return;
      }
      setActiveProject(project);
      setActiveBlob(blob);
      setLanguage(project.language);
      setAiProvider(project.aiProvider ?? 'gemini');
      setTemplateId(project.style.templateId);
      setAspectRatio(project.aspectRatio);
    } catch (err) {
      setStorageError(err instanceof Error ? err.message : 'Unable to load project video.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const targetId = pendingDelete.id;
    setPendingDelete(null);

    try {
      await deleteProject(targetId);
      const updated = projects.filter((p) => p.id !== targetId);
      setProjects(updated);
      if (activeProject?.id === targetId) {
        setActiveProject(null);
        setActiveBlob(null);
      }
    } catch (err) {
      setStorageError(err instanceof Error ? err.message : 'Failed to delete project.');
    }
  };

  const handleTranscriptionComplete = (segments: CaptionSegment[]) => {
    if (!activeProject) return;
    void persistActiveProjectUpdate({
      ...activeProject,
      segments,
    });
  };

  const currentStyle = activeProject?.style ?? getTemplatePreset(templateId).style;

  return (
    <AppLayout
      title="Dashboard | ReelText by Saiyam Jain"
      canonicalPath="/dashboard"
      robots="noindex, follow"
      pageType="app-workspace"
    >
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {/* Welcome Header */}
        <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <BrandLogo compact linkToHome={false} />
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Welcome to ReelText
            </h1>
            <p className="text-sm text-[#A1A1AA]">
              100% free video captioning. Upload your clip, connect your free Gemini API key, and
              customize viral captions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink to="/upload" variant="secondary" size="sm">
              Dedicated Upload View
            </ButtonLink>
            {activeProject && (
              <ButtonLink to={`/editor/${activeProject.id}`} size="sm">
                <span>Open in Caption Editor</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            )}
          </div>
        </div>

        {storageError && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-200"
          >
            {storageError}
          </div>
        )}

        {/* Main Studio Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Left Column: Upload Card + Settings + AI Generator */}
          <div className="space-y-6">
            <Card className="p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Sparkles className="size-5 text-[#A78BFA]" aria-hidden="true" />
                  <span>Upload Video</span>
                </h2>
                <span className="rounded-full border border-[#A78BFA]/25 bg-[#191025] px-2.5 py-0.5 text-xs font-medium text-[#C4B5FD]">
                  Up to {FREE_MODE_LIMITS.maxDurationSeconds / 60}m /{' '}
                  {FREE_MODE_LIMITS.maxFileSizeMB} MB
                </span>
              </div>

              <VideoUploadZone
                onVideoValidated={handleVideoValidated}
                selectedMetadata={activeProject?.videoMeta ?? null}
              />
            </Card>

            <Card className="p-6">
              <ProjectSettingsPanel
                language={language}
                onLanguageChange={handleLanguageChange}
                templateId={templateId}
                onTemplateChange={handleTemplateChange}
              />
            </Card>

            <Card className="p-6">
              <ByoAiPanel
                videoBlob={activeBlob}
                language={language}
                provider={aiProvider}
                onProviderChange={handleAiProviderChange}
                segmentsCount={activeProject?.segments.length ?? 0}
                onTranscriptionComplete={handleTranscriptionComplete}
              />
            </Card>
          </div>

          {/* Right Column: Live Video Preview + Recent Projects + Help */}
          <div className="space-y-6">
            <Card glow className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <Video className="size-5 text-[#A78BFA]" aria-hidden="true" />
                  <span>Video Preview</span>
                </h2>
                {activeProject && (
                  <span className="truncate max-w-[14rem] text-xs font-medium text-[#C4B5FD]">
                    {activeProject.title}
                  </span>
                )}
              </div>

              {activeBlob ? (
                <div className="space-y-4">
                  <VideoPreviewPlayer
                    videoBlob={activeBlob}
                    aspectRatio={aspectRatio}
                    onAspectRatioChange={handleAspectRatioChange}
                    styleConfig={currentStyle}
                    language={language}
                    segments={activeProject?.segments ?? []}
                  />
                  {activeProject && activeProject.segments.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-4 py-3">
                      <span className="text-xs font-semibold text-emerald-300">
                        Captions ready ({activeProject.segments.length} segments)
                      </span>
                      <div className="flex gap-2">
                        <ButtonLink to={`/editor/${activeProject.id}`} size="sm" variant="secondary">
                          Edit Captions
                        </ButtonLink>
                        <ButtonLink to={`/export/${activeProject.id}`} size="sm">
                          Export MP4 / SRT
                        </ButtonLink>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#08060D]/70 p-6 text-center">
                  <Video className="size-8 text-[#A78BFA]/70" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold text-white">No video loaded yet</p>
                  <p className="mt-1 max-w-xs text-xs text-[#A1A1AA]">
                    Upload an MP4, MOV, or WebM file on the left to inspect its playback, aspect
                    ratios, and live caption templates.
                  </p>
                </div>
              )}
            </Card>

            {/* Recent Projects (IndexedDB) */}
            <Card className="p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                  <FolderOpen className="size-5 text-[#A78BFA]" aria-hidden="true" />
                  <span>Recent Projects</span>
                </h2>
                <span className="text-xs text-[#A1A1AA]">Saved in IndexedDB</span>
              </div>

              {projects.length === 0 ? (
                <p className="mt-4 rounded-xl border border-white/10 bg-[#08060D]/60 p-4 text-sm text-[#A1A1AA]">
                  Your uploaded projects will appear here and persist across browser refreshes.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {projects.map((project) => {
                    const isActive = activeProject?.id === project.id;
                    return (
                      <li
                        key={project.id}
                        className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                          isActive
                            ? 'border-[#A78BFA]/60 bg-[#6D28D9]/15'
                            : 'border-white/10 bg-[#08060D]/70'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {project.videoMeta.thumbnailDataUrl ? (
                            <img
                              src={project.videoMeta.thumbnailDataUrl}
                              alt=""
                              className="size-12 shrink-0 rounded-lg object-cover bg-black"
                            />
                          ) : (
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#191025] text-[#A78BFA]">
                              <Video className="size-5" aria-hidden="true" />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {project.title}
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#A1A1AA]">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="size-3" aria-hidden="true" />
                                {formatDuration(project.videoMeta.durationSeconds)}
                              </span>
                              <span>&middot;</span>
                              <span>{formatFileSize(project.videoMeta.sizeBytes)}</span>
                              <span>&middot;</span>
                              <span className="capitalize text-[#C4B5FD]">{project.language}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleOpenProject(project)}
                            className="min-h-9 rounded-lg border border-[#A78BFA]/30 bg-[#191025] px-3 text-xs font-semibold text-white hover:bg-[#6D28D9]/35 cursor-pointer"
                          >
                            {isActive ? 'Loaded' : 'Load'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(project)}
                            aria-label={`Delete project ${project.title}`}
                            className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border border-white/10 text-[#A1A1AA] hover:border-red-400/50 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            {/* Help & Support */}
            <Card className="p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <HelpCircle className="size-4 text-[#A78BFA]" aria-hidden="true" />
                <span>Help &amp; Support</span>
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                ReelText is 100% free—just paste your free Google Gemini API key from Google AI
                Studio. Your video stays in your browser for editing and FFmpeg.wasm MP4 export.
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-[#C4B5FD]">
                <Link to="/how-it-works" className="hover:text-white underline underline-offset-4">
                  How It Works
                </Link>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-4"
                >
                  Get Free Gemini Key
                </a>
                <Link to="/contact" className="hover:text-white underline underline-offset-4">
                  Contact Support
                </Link>
              </div>
            </Card>
          </div>
        </div>

        <AdSlot placement="bottom-banner" />
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete local project?"
        description={
          pendingDelete
            ? `This permanently removes "${pendingDelete.title}" and its cached video file from your browser IndexedDB storage.`
            : ''
        }
        confirmLabel="Delete Project"
        cancelLabel="Keep Project"
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </AppLayout>
  );
}
