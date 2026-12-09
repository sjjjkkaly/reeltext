import { useRef, useState, type MouseEvent } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { formatDuration } from '@/services/videoService';
import type { CaptionSegment } from '@/types/caption';

interface CaptionTimelineProps {
  segments: CaptionSegment[];
  duration: number;
  currentTime: number;
  selectedSegmentId: string | null;
  onSeek: (time: number) => void;
  onSelectSegment: (segmentId: string, start: number) => void;
}

export function CaptionTimeline({
  segments,
  duration,
  currentTime,
  selectedSegmentId,
  onSeek,
  onSelectSegment,
}: CaptionTimelineProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  const totalDuration = Math.max(duration, 10);
  const playheadPercent = Math.min(100, Math.max(0, (currentTime / totalDuration) * 100));

  const handleTrackClick = (e: MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(Number((ratio * totalDuration).toFixed(2)));
  };

  return (
    <section
      aria-label="Caption timeline"
      className="rounded-2xl border border-[#A78BFA]/20 bg-[#100B19]/90 p-3.5"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#C4B5FD]">
            Timeline
          </h2>
          <span className="font-mono text-xs text-[#D4D4D8] tabular-nums">
            {formatDuration(currentTime)} / {formatDuration(totalDuration)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
            aria-label="Zoom out timeline"
            className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg border border-white/10 bg-[#08060D] text-[#D4D4D8] hover:text-white cursor-pointer"
          >
            <ZoomOut className="size-3.5" aria-hidden="true" />
          </button>
          <span className="min-w-10 text-center font-mono text-xs text-[#A1A1AA]">{zoom}x</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(5, Number((z + 0.5).toFixed(1))))}
            aria-label="Zoom in timeline"
            className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg border border-white/10 bg-[#08060D] text-[#D4D4D8] hover:text-white cursor-pointer"
          >
            <ZoomIn className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          style={{ width: `${zoom * 100}%` }}
          className="relative h-16 min-w-full cursor-pointer rounded-xl border border-white/10 bg-[#08060D]"
        >
          {/* Segment Markers */}
          {segments.map((seg) => {
            const left = (seg.start / totalDuration) * 100;
            const width = Math.max(1.2, ((seg.end - seg.start) / totalDuration) * 100);
            const active =
              selectedSegmentId === seg.id ||
              (currentTime >= seg.start && currentTime <= seg.end);

            return (
              <button
                key={seg.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSegment(seg.id, seg.start);
                }}
                style={{ left: `${left}%`, width: `${width}%` }}
                title={`${formatDuration(seg.start)} - ${seg.text}`}
                className={`absolute top-3 bottom-3 overflow-hidden rounded-lg border px-1.5 text-left text-[10px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C4B5FD] bg-[#7C3AED]/60 text-white'
                    : 'border-[#A78BFA]/35 bg-[#6D28D9]/25 text-[#D4D4D8] hover:bg-[#6D28D9]/40'
                }`}
              >
                <span className="block truncate">{seg.text}</span>
              </button>
            );
          })}

          {/* Playhead */}
          <div
            aria-hidden="true"
            style={{ left: `${playheadPercent}%` }}
            className="pointer-events-none absolute top-0 bottom-0 z-10 w-0.5 bg-[#C4B5FD] shadow-[0_0_10px_#C4B5FD]"
          >
            <span className="absolute -top-1 -left-1.5 size-3.5 rounded-full bg-[#C4B5FD]" />
          </div>
        </div>
      </div>
    </section>
  );
}
