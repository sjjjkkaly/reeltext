import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  Loader2,
  Redo2,
  Sparkles,
  Undo2,
  Upload,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AdSlot } from '@/components/ui/AdSlot';
import { TranscriptEditorPanel } from '@/components/editor/TranscriptEditorPanel';
import { StyleCustomizerPanel } from '@/components/editor/StyleCustomizerPanel';
import { CaptionTimeline } from '@/components/editor/CaptionTimeline';
import { VideoPreviewPlayer } from '@/components/video/VideoPreviewPlayer';
import { ByoAiPanel } from '@/components/transcription/ByoAiPanel';
import {
  addSegmentAtTime,
  deleteSegmentById,
  mergeWithNextSegment,
  splitSegment,
  updateSegmentText,
  updateSegmentTiming,
  updateWordText,
} from '@/services/captionEditorOps';
import {
  applyLanguagePostProcessing,
  resegmentCaptions,
} from '@/services/multilingualProcessor';
import {
  getProject,
  getProjectVideoBlob,
  listProjects,
  saveProject,
} from '@/services/projectStorage';
import type { CaptionSegment, CaptionStyleConfig, LanguageMode } from '@/types/caption';
import type { AiProviderId, AspectRatioPreset, VideoProject } from '@/types/project';

interface HistorySnapshot {
  segments: CaptionSegment[];
  style: CaptionStyleConfig;
}

export default function EditorPage() {
  const { projectId } = useParams<{ projectId?: string }>();

  const [project, setProject] = useState<VideoProject | null>(null);
  const [videoBlob, setVideoBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [seekTarget, setSeekTarget] = useState<number | undefined>(undefined);
  const [selectedSegmentId, setSelectedSegmentId] = useState<string | null>(null);
  const [showTranscribeDrawer, setShowTranscribeDrawer] = useState(false);

  const [undoStack, setUndoStack] = useState<HistorySnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<HistorySnapshot[]>([]);
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error'>('saved');

  const autosaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        let target: VideoProject | null = null;
        if (projectId) {
          target = await getProject(projectId);
        } else {
          const all = await listProjects();
          target = all[0] ?? null;
        }

        if (!target) {
          if (active) {
            setProject(null);
            setVideoBlob(null);
          }
          return;
        }

        const blob = await getProjectVideoBlob(target.id);
        if (active) {
          setProject(target);
          setVideoBlob(blob);
          setShowTranscribeDrawer(target.segments.length === 0);
        }
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : 'Unable to load project from IndexedDB.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [projectId]);

  const scheduleAutosave = useCallback((nextProject: VideoProject) => {
    setSaveState('saving');
    if (autosaveTimerRef.current !== null) {
      window.clearTimeout(autosaveTimerRef.current);
    }
    autosaveTimerRef.current = window.setTimeout(async () => {
      try {
        await saveProject(nextProject);
        setSaveState('saved');
      } catch {
        setSaveState('error');
      }
    }, 500);
  }, []);

  useEffect(() => {
    return () => {
      if (autosaveTimerRef.current !== null) {
        window.clearTimeout(autosaveTimerRef.current);
      }
    };
  }, []);

  const commitChange = useCallback(
    (
      updater: (prev: VideoProject) => VideoProject,
      recordHistory = true,
    ) => {
      setProject((prev) => {
        if (!prev) return prev;
        if (recordHistory) {
          setUndoStack((hist) => [
            ...hist.slice(-39),
            { segments: prev.segments, style: prev.style },
          ]);
          setRedoStack([]);
        }
        const next = updater(prev);
        scheduleAutosave(next);
        return next;
      });
    },
    [scheduleAutosave],
  );

  const handleUndo = useCallback(() => {
    if (!project || undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, { segments: project.segments, style: project.style }]);
    const restored: VideoProject = {
      ...project,
      segments: previous.segments,
      style: previous.style,
    };
    setProject(restored);
    scheduleAutosave(restored);
  }, [project, undoStack, scheduleAutosave]);

  const handleRedo = useCallback(() => {
    if (!project || redoStack.length === 0) return;
    const nextSnap = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, { segments: project.segments, style: project.style }]);
    const restored: VideoProject = {
      ...project,
      segments: nextSnap.segments,
      style: nextSnap.style,
    };
    setProject(restored);
    scheduleAutosave(restored);
  }, [project, redoStack, scheduleAutosave]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';
      if (isEditingText) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const handleSeekTo = (time: number) => {
    setCurrentTime(time);
    setSeekTarget(time);
  };

  if (loading) {
    return (
      <AppLayout
        title="Caption Editor | ReelText by Saiyam Jain"
        canonicalPath="/editor"
        robots="noindex, follow"
        pageType="app-workspace"
      >
        <div className="flex min-h-[50dvh] items-center justify-center text-sm text-[#C4B5FD]">
          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
          Loading project in Caption Editor...
        </div>
      </AppLayout>
    );
  }

  if (loadError || !project || !videoBlob) {
    return (
      <AppLayout
        title="Caption Editor | ReelText by Saiyam Jain"
        canonicalPath="/editor"
        robots="noindex, follow"
        pageType="app-workspace"
      >
        <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          <Card className="p-8 text-center">
            <h1 className="text-2xl font-extrabold text-white">
              {loadError ? 'Could not open project' : 'No active video project yet'}
            </h1>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              {loadError ??
                'Upload an MP4, MOV, or WebM video from the Dashboard or Upload page to launch the Caption Editor.'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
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

  return (
    <AppLayout
      title={`${project.title} — Caption Editor | ReelText`}
      canonicalPath="/editor"
      robots="noindex, follow"
      pageType="app-workspace"
    >
      <section className="mx-auto max-w-[1600px] px-3 py-4 sm:px-6 lg:px-8">
        {/* Top Editor Toolbar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#A78BFA]/20 bg-[#100B19]/90 px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold text-white">{project.title}</h1>
            <p role="status" aria-live="polite" className="flex items-center gap-1.5 text-xs text-[#A1A1AA]">
              {saveState === 'saving' ? (
                <>
                  <Loader2 className="size-3 animate-spin text-[#A78BFA]" aria-hidden="true" />
                  <span>Autosaving to IndexedDB...</span>
                </>
              ) : saveState === 'error' ? (
                <span className="text-red-300">Autosave failed — check browser storage quota</span>
              ) : (
                <>
                  <CheckCircle2 className="size-3 text-emerald-400" aria-hidden="true" />
                  <span>Autosaved locally</span>
                </>
              )}
            </p>
          </div>

          <div
            role="toolbar"
            aria-label="Editor actions"
            className="flex flex-wrap items-center gap-2"
          >
            <div role="group" aria-label="History" className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Undo"
                title="Undo (Ctrl+Z)"
                aria-disabled={undoStack.length === 0}
                onClick={() => {
                  if (undoStack.length > 0) handleUndo();
                }}
                className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-xl border border-white/10 bg-[#08060D] px-2.5 text-xs font-semibold text-white hover:border-[#A78BFA]/40 aria-disabled:opacity-40 cursor-pointer"
              >
                <Undo2 className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Redo"
                title="Redo (Ctrl+Y)"
                aria-disabled={redoStack.length === 0}
                onClick={() => {
                  if (redoStack.length > 0) handleRedo();
                }}
                className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-xl border border-white/10 bg-[#08060D] px-2.5 text-xs font-semibold text-white hover:border-[#A78BFA]/40 aria-disabled:opacity-40 cursor-pointer"
              >
                <Redo2 className="size-4" aria-hidden="true" />
              </button>
            </div>

            <label className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#08060D] px-2.5 py-1.5 text-xs text-[#D4D4D8]">
              <span>Script</span>
              <select
                value={project.language}
                onChange={(e) => {
                  const nextLang = e.target.value as LanguageMode;
                  commitChange((prev) => ({
                    ...prev,
                    language: nextLang,
                    segments: applyLanguagePostProcessing(prev.segments, nextLang),
                  }));
                }}
                className="bg-transparent font-semibold text-[#C4B5FD]"
              >
                <option value="hinglish" className="bg-[#100B19]">
                  Roman Hinglish
                </option>
                <option value="hindi" className="bg-[#100B19]">
                  Hindi Devanagari
                </option>
                <option value="english" className="bg-[#100B19]">
                  English
                </option>
              </select>
            </label>

            <Button
              type="button"
              size="sm"
              variant="secondary"
              aria-expanded={showTranscribeDrawer}
              onClick={() => setShowTranscribeDrawer((s) => !s)}
            >
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>{showTranscribeDrawer ? 'Hide AI Generator' : 'AI Transcribe'}</span>
            </Button>

            <ButtonLink to={`/export/${project.id}`} size="sm">
              <Download className="size-4" aria-hidden="true" />
              <span>Export MP4 / SRT</span>
            </ButtonLink>
          </div>
        </div>

        {/* Optional Collapsible AI Transcribe Panel */}
        {showTranscribeDrawer && (
          <Card className="mb-4 p-5">
            <ByoAiPanel
              videoBlob={videoBlob}
              language={project.language}
              provider={project.aiProvider ?? 'gemini'}
              onProviderChange={(nextProvider: AiProviderId) =>
                commitChange((p) => ({ ...p, aiProvider: nextProvider }), false)
              }
              segmentsCount={project.segments.length}
              onTranscriptionComplete={(segs) => {
                commitChange((prev) => ({
                  ...prev,
                  segments: resegmentCaptions(
                    segs,
                    prev.style.wordsPerLine,
                    prev.style.maxCharsPerLine,
                  ),
                }));
                setShowTranscribeDrawer(false);
              }}
            />
          </Card>
        )}

        {/* Main 3-Panel Studio Grid */}
        <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)_320px]">
          {/* LEFT PANEL */}
          <TranscriptEditorPanel
            segments={project.segments}
            currentTime={currentTime}
            selectedSegmentId={selectedSegmentId}
            onSelectSegment={(id, start) => {
              setSelectedSegmentId(id);
              if (typeof start === 'number') handleSeekTo(start);
            }}
            onUpdateText={(segId, text) =>
              commitChange((prev) => ({
                ...prev,
                segments: updateSegmentText(prev.segments, segId, text),
              }))
            }
            onUpdateWord={(segId, wordId, text) =>
              commitChange((prev) => ({
                ...prev,
                segments: updateWordText(prev.segments, segId, wordId, text),
              }))
            }
            onUpdateTiming={(segId, start, end) =>
              commitChange((prev) => ({
                ...prev,
                segments: updateSegmentTiming(prev.segments, segId, start, end),
              }))
            }
            onSplit={(segId, wordIdx) =>
              commitChange((prev) => ({
                ...prev,
                segments: splitSegment(prev.segments, segId, wordIdx),
              }))
            }
            onMergeNext={(segId) =>
              commitChange((prev) => ({
                ...prev,
                segments: mergeWithNextSegment(prev.segments, segId),
              }))
            }
            onAddSegment={() => {
              const res = addSegmentAtTime(project.segments, currentTime);
              setSelectedSegmentId(res.addedId);
              commitChange((prev) => ({ ...prev, segments: res.segments }));
            }}
            onDeleteSegment={(segId) =>
              commitChange((prev) => ({
                ...prev,
                segments: deleteSegmentById(prev.segments, segId),
              }))
            }
          />

          {/* CENTER PREVIEW */}
          <div className="min-w-0">
            <VideoPreviewPlayer
              videoBlob={videoBlob}
              aspectRatio={project.aspectRatio}
              onAspectRatioChange={(ratio: AspectRatioPreset) =>
                commitChange((prev) => ({ ...prev, aspectRatio: ratio }), false)
              }
              styleConfig={project.style}
              language={project.language}
              segments={project.segments}
              externalTime={seekTarget}
              onTimeUpdate={setCurrentTime}
            />
          </div>

          {/* RIGHT PANEL */}
          <StyleCustomizerPanel
            style={project.style}
            onChange={(nextStyle: CaptionStyleConfig) =>
              commitChange((prev) => ({ ...prev, style: nextStyle }))
            }
            onApplyLineWrap={() =>
              commitChange((prev) => ({
                ...prev,
                segments: resegmentCaptions(
                  prev.segments,
                  prev.style.wordsPerLine,
                  prev.style.maxCharsPerLine,
                ),
              }))
            }
          />
        </div>

        {/* BOTTOM TIMELINE */}
        <div className="mt-4">
          <CaptionTimeline
            segments={project.segments}
            duration={project.videoMeta.durationSeconds}
            currentTime={currentTime}
            selectedSegmentId={selectedSegmentId}
            onSeek={handleSeekTo}
            onSelectSegment={(id, start) => {
              setSelectedSegmentId(id);
              handleSeekTo(start);
            }}
          />
        </div>

        <AdSlot placement="below-editor" />
      </section>
    </AppLayout>
  );
}
