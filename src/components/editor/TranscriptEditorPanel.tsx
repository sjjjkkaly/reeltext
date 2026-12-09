import { useId, useMemo, useState } from 'react';
import {
  GitMerge,
  Plus,
  Scissors,
  Search,
  Trash2,
  Type,
} from 'lucide-react';
import { formatDuration } from '@/services/videoService';
import type { CaptionSegment } from '@/types/caption';
import { Button } from '@/components/ui/Button';

interface TranscriptEditorPanelProps {
  segments: CaptionSegment[];
  currentTime: number;
  selectedSegmentId: string | null;
  onSelectSegment: (segmentId: string, seekTime?: number) => void;
  onUpdateText: (segmentId: string, newText: string) => void;
  onUpdateWord: (segmentId: string, wordId: string, newWordText: string) => void;
  onUpdateTiming: (segmentId: string, start: number, end: number) => void;
  onSplit: (segmentId: string, wordIndex?: number) => void;
  onMergeNext: (segmentId: string) => void;
  onAddSegment: () => void;
  onDeleteSegment: (segmentId: string) => void;
}

export function TranscriptEditorPanel({
  segments,
  currentTime,
  selectedSegmentId,
  onSelectSegment,
  onUpdateText,
  onUpdateWord,
  onUpdateTiming,
  onSplit,
  onMergeNext,
  onAddSegment,
  onDeleteSegment,
}: TranscriptEditorPanelProps) {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [expandedWordSegId, setExpandedWordSegId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return segments;
    return segments.filter((s) => s.text.toLowerCase().includes(q));
  }, [segments, query]);

  return (
    <aside
      aria-label="Transcript editor"
      className="flex h-full flex-col gap-3 rounded-2xl border border-[#A78BFA]/20 bg-[#100B19]/90 p-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-white">
          Captions ({segments.length})
        </h2>
        <Button type="button" size="sm" variant="secondary" onClick={onAddSegment}>
          <Plus className="size-3.5" aria-hidden="true" />
          <span>Add</span>
        </Button>
      </div>

      <search>
        <label htmlFor={searchId} className="sr-only">
          Search captions
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#A1A1AA]"
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transcript..."
            className="min-h-10 w-full rounded-xl border border-white/10 bg-[#08060D] pl-9 pr-3 text-xs text-white placeholder:text-[#A1A1AA]"
          />
        </div>
      </search>

      <div className="flex-1 space-y-2.5 overflow-y-auto pr-1 max-h-[520px]">
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/10 bg-[#08060D]/60 p-4 text-center text-xs text-[#A1A1AA]">
            {segments.length === 0
              ? 'No captions yet. Generate captions or click "Add" to write manually.'
              : 'No caption segments match your search.'}
          </p>
        ) : (
          filtered.map((seg, idx) => {
            const isPlayingHere = currentTime >= seg.start && currentTime <= seg.end;
            const isSelected = selectedSegmentId === seg.id || isPlayingHere;
            const showWords = expandedWordSegId === seg.id;
            const originalIndex = segments.findIndex((s) => s.id === seg.id);
            const canMerge = originalIndex >= 0 && originalIndex < segments.length - 1;

            return (
              <div
                key={seg.id}
                className={`rounded-xl border p-3 transition-colors ${
                  isPlayingHere
                    ? 'border-[#C4B5FD] bg-[#6D28D9]/20'
                    : isSelected
                    ? 'border-[#A78BFA]/50 bg-[#191025]/80'
                    : 'border-white/10 bg-[#08060D]/75'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectSegment(seg.id, seg.start)}
                    className="rounded-md bg-[#191025] px-2 py-1 font-mono text-[11px] font-semibold text-[#C4B5FD] hover:bg-[#6D28D9]/40 cursor-pointer"
                  >
                    #{idx + 1} &middot; {formatDuration(seg.start)}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedWordSegId((prev) => (prev === seg.id ? null : seg.id))
                      }
                      aria-expanded={showWords}
                      aria-label="Edit individual words"
                      title="Edit individual words"
                      className={`inline-flex min-h-7 min-w-7 items-center justify-center rounded-lg px-1.5 text-[11px] font-medium cursor-pointer ${
                        showWords
                          ? 'bg-[#7C3AED] text-white'
                          : 'text-[#A1A1AA] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Type className="size-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSplit(seg.id)}
                      disabled={seg.words.length < 2}
                      aria-label="Split caption segment"
                      title="Split segment"
                      className="inline-flex min-h-7 min-w-7 items-center justify-center rounded-lg text-[#A1A1AA] hover:bg-white/10 hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <Scissors className="size-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMergeNext(seg.id)}
                      disabled={!canMerge}
                      aria-label="Merge with next segment"
                      title="Merge with next"
                      className="inline-flex min-h-7 min-w-7 items-center justify-center rounded-lg text-[#A1A1AA] hover:bg-white/10 hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <GitMerge className="size-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSegment(seg.id)}
                      aria-label="Delete caption segment"
                      title="Delete segment"
                      className="inline-flex min-h-7 min-w-7 items-center justify-center rounded-lg text-[#A1A1AA] hover:bg-red-500/20 hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Timestamp Inputs */}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <label className="flex items-center justify-between gap-1.5 rounded-lg border border-white/10 bg-[#100B19] px-2 py-1 text-[11px] text-[#A1A1AA]">
                    <span>Start</span>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      value={Number(seg.start.toFixed(2))}
                      onChange={(e) =>
                        onUpdateTiming(seg.id, Number(e.target.value), seg.end)
                      }
                      className="w-16 bg-transparent text-right font-mono text-white"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-1.5 rounded-lg border border-white/10 bg-[#100B19] px-2 py-1 text-[11px] text-[#A1A1AA]">
                    <span>End</span>
                    <input
                      type="number"
                      min={0.1}
                      step={0.1}
                      value={Number(seg.end.toFixed(2))}
                      onChange={(e) =>
                        onUpdateTiming(seg.id, seg.start, Number(e.target.value))
                      }
                      className="w-16 bg-transparent text-right font-mono text-white"
                    />
                  </label>
                </div>

                {/* Full Sentence Editor */}
                <label className="mt-2 block">
                  <span className="sr-only">Caption text for segment {idx + 1}</span>
                  <textarea
                    rows={2}
                    value={seg.text}
                    onFocus={() => onSelectSegment(seg.id)}
                    onChange={(e) => onUpdateText(seg.id, e.target.value)}
                    className="w-full resize-y rounded-lg border border-white/10 bg-[#100B19] px-2.5 py-1.5 text-xs leading-relaxed text-white"
                  />
                </label>

                {/* Individual Word Editor */}
                {showWords && seg.words.length > 0 && (
                  <div className="mt-2 space-y-1.5 rounded-lg border border-[#A78BFA]/20 bg-[#100B19] p-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A78BFA]">
                      Edit Individual Words
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {seg.words.map((word) => (
                        <input
                          key={word.id}
                          type="text"
                          aria-label={`Word at ${word.start}s`}
                          value={word.text}
                          onChange={(e) => onUpdateWord(seg.id, word.id, e.target.value)}
                          className="w-20 rounded-md border border-white/15 bg-[#08060D] px-2 py-1 text-[11px] text-white"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
