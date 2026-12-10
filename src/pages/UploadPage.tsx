import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { ButtonLink } from '@/components/ui/Button';
import { VideoUploadZone } from '@/components/upload/VideoUploadZone';
import { VideoPreviewPlayer } from '@/components/video/VideoPreviewPlayer';
import { ProjectSettingsPanel } from '@/components/dashboard/ProjectSettingsPanel';
import { getTemplatePreset } from '@/data/templates';
import { loadPreferences, savePreferences } from '@/services/preferencesStorage';
import { saveProject } from '@/services/projectStorage';
import { bucketDurationSeconds, bucketFileSizeMb, trackEvent } from '@/services/analytics';
import type { CaptionTemplateId, LanguageMode } from '@/types/caption';
import type { AspectRatioPreset, VideoMetadata, VideoProject } from '@/types/project';

function createProjectId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function UploadPage() {
  const prefs = loadPreferences();

  const [language, setLanguage] = useState<LanguageMode>(prefs.language);
  const [templateId, setTemplateId] = useState<CaptionTemplateId>(prefs.templateId);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioPreset>(prefs.aspectRatio);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [savedProject, setSavedProject] = useState<VideoProject | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleVideoValidated = async (file: File, metadata: VideoMetadata) => {
    setSaveError(null);
    setVideoFile(file);
    const preset = getTemplatePreset(templateId);
    const now = Date.now();
    const project: VideoProject = {
      id: createProjectId(),
      title: metadata.name.replace(/\.[^.]+$/, '') || 'Untitled Reel',
      createdAt: now,
      updatedAt: now,
      language,
      aiProvider: prefs.aiProvider,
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
      setSavedProject(project);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Unable to save video to browser IndexedDB.',
      );
      setSavedProject(project);
    }
  };

  return (
    <AppLayout
      title="Upload Video | ReelText by Saiyam Jain"
      canonicalPath="/upload"
      robots="noindex, follow"
      pageType="app-workspace"
    >
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
            Local Video Upload
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
            Upload Your Video
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#D4D4D8]">
            Choose your clip, select Hindi, English, or Hinglish captions, and open it in the
            Caption Editor to generate subtitles with your free Gemini API key.
          </p>
        </div>

        <div className="mt-8 space-y-6">
          <Card className="p-6">
            <VideoUploadZone
              onVideoValidated={handleVideoValidated}
              selectedMetadata={savedProject?.videoMeta ?? null}
            />
          </Card>

          {saveError && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-200"
            >
              {saveError}
            </div>
          )}

          <Card className="p-6">
            <ProjectSettingsPanel
              language={language}
              onLanguageChange={(next) => {
                setLanguage(next);
                savePreferences({ language: next });
                if (savedProject) {
                  const updated = { ...savedProject, language: next };
                  setSavedProject(updated);
                  void saveProject(updated);
                }
              }}
              templateId={templateId}
              onTemplateChange={(next) => {
                setTemplateId(next);
                savePreferences({ templateId: next });
                if (savedProject) {
                  const updated = {
                    ...savedProject,
                    style: { ...getTemplatePreset(next).style },
                  };
                  setSavedProject(updated);
                  void saveProject(updated);
                }
              }}
            />
          </Card>

          {videoFile && savedProject && (
            <Card glow className="p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  <span>Video validated and saved locally in IndexedDB</span>
                </p>
                <div className="flex flex-wrap gap-3">
                  <ButtonLink to="/dashboard" variant="secondary" size="sm">
                    View in Dashboard
                  </ButtonLink>
                  <ButtonLink to={`/editor/${savedProject.id}`} size="sm">
                    <span>Continue to Editor</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </ButtonLink>
                </div>
              </div>

              <VideoPreviewPlayer
                videoBlob={videoFile}
                aspectRatio={aspectRatio}
                onAspectRatioChange={(next) => {
                  setAspectRatio(next);
                  savePreferences({ aspectRatio: next });
                  const updated = { ...savedProject, aspectRatio: next };
                  setSavedProject(updated);
                  void saveProject(updated);
                }}
                styleConfig={savedProject.style}
                language={language}
              />
            </Card>
          )}
        </div>
      </section>
    </AppLayout>
  );
}
