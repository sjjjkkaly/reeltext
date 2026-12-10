import { useEffect, useState } from 'react';
import { Pause, Play, Volume2, SlidersHorizontal, Sparkles } from 'lucide-react';
import { CAPTION_TEMPLATES, getTemplatePreset } from '@/data/templates';
import { HERO_DEMO_SAMPLES } from '@/data/landingContent';
import type { CaptionTemplateId, LanguageMode } from '@/types/caption';

const FEATURED_PREVIEW_IDS: readonly CaptionTemplateId[] = [
  'creator',
  'hormozi',
  'karaoke',
  'neon',
  'mrbeast',
];

const LANGUAGES: readonly LanguageMode[] = ['hinglish', 'hindi', 'english'];

export function HeroProductPreview() {
  const [selectedLang, setSelectedLang] = useState<LanguageMode>('hinglish');
  const [selectedTemplateId, setSelectedTemplateId] = useState<CaptionTemplateId>('creator');
  const [activeWordIdx, setActiveWordIdx] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsPlaying(false);
    }
  }, []);

  const sample = HERO_DEMO_SAMPLES[selectedLang];
  const preset = getTemplatePreset(selectedTemplateId);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveWordIdx((prev) => (prev + 1) % sample.words.length);
    }, 520);
    return () => window.clearInterval(timer);
  }, [isPlaying, sample.words.length]);

  useEffect(() => {
    setActiveWordIdx(0);
  }, [selectedLang]);

  const windowStart = Math.max(0, Math.min(activeWordIdx - 1, sample.words.length - 4));
  const visibleWords = sample.words.slice(windowStart, windowStart + 4);

  return (
    <div
      className="rt-card rt-glow-purple relative mx-auto w-full max-w-2xl overflow-hidden rounded-3xl p-4 sm:p-5"
      aria-label="Interactive ReelText caption editor preview"
    >
      {/* Top Studio Window Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#6D28D9]" aria-hidden="true" />
          <span className="size-2.5 rounded-full bg-[#9333EA]" aria-hidden="true" />
          <span className="size-2.5 rounded-full bg-[#C4B5FD]" aria-hidden="true" />
          <span className="ml-2 text-xs font-medium text-[#D4D4D8]">
            creator_reel_1080p.mp4
          </span>
        </div>

        {/* Language Mode Switcher */}
        <div className="flex items-center gap-1 rounded-xl bg-[#08060D] p-1 border border-white/10" role="group" aria-label="Preview caption language">
          {LANGUAGES.map((lang) => {
            const active = selectedLang === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedLang(lang)}
                className={`min-h-8 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                {HERO_DEMO_SAMPLES[lang].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Preview: Video Frame + Live Style Sidebar */}
      <div className="grid gap-4 sm:grid-cols-[1.15fr_0.85fr]">
        {/* Simulated Uploaded Video Frame */}
        <div className="relative flex aspect-[9/12] flex-col justify-between overflow-hidden rounded-2xl border border-[#A78BFA]/25 bg-gradient-to-b from-[#191025] via-[#100B19] to-[#08060D] p-4">
          {/* Top Video Badge */}
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 font-medium text-[#C4B5FD] backdrop-blur-md">
              <Sparkles className="size-3 text-[#A78BFA]" aria-hidden="true" />
              9:16 Reel Preview
            </span>
            <span className="rounded-full bg-black/55 px-2.5 py-1 font-mono text-[#D4D4D8]">
              00:{String((activeWordIdx % 11) + 2).padStart(2, '0')} / 00:15
            </span>
          </div>

          {/* Realistic Creator Silhouette / Studio Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-50"
          >
            <div className="size-48 rounded-full bg-[#7C3AED]/25 blur-3xl" />
          </div>
          <div className="relative my-auto flex flex-col items-center gap-2 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl border border-[#A78BFA]/30 bg-[#191025]/90 shadow-lg">
              <Volume2 className="size-7 text-[#C4B5FD]" aria-hidden="true" />
            </div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#A1A1AA]">
              Local Audio Waveform
            </p>
            {/* Mini Waveform Bars */}
            <div className="flex h-7 items-end gap-1" aria-hidden="true">
              {[38, 65, 92, 54, 80, 100, 62, 84, 46, 74, 58, 90].map((height, idx) => (
                <span
                  key={idx}
                  className="w-1.5 rounded-full transition-all duration-200"
                  style={{
                    height: `${idx === activeWordIdx % 12 ? Math.min(100, height + 18) : height}%`,
                    backgroundColor: idx === activeWordIdx % 12 ? '#A78BFA' : 'rgba(167,139,250,0.35)',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Live Animated Subtitle Overlay */}
          <div className="relative z-10 mb-3 flex min-h-20 items-center justify-center px-2 text-center">
            <div
              className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-xl px-3 py-2"
              style={{
                backgroundColor:
                  preset.style.backgroundOpacity > 0
                    ? `rgba(16, 11, 25, ${preset.style.backgroundOpacity})`
                    : 'transparent',
                fontFamily: preset.style.fontFamily,
                fontWeight: preset.style.fontWeight,
                textTransform: preset.style.textTransform === 'uppercase' ? 'uppercase' : 'none',
              }}
            >
              {visibleWords.map((word, idx) => {
                const realIdx = windowStart + idx;
                const isActive = realIdx === activeWordIdx;
                return (
                  <span
                    key={`${selectedLang}-${realIdx}`}
                    className={`text-lg sm:text-xl leading-tight transition-transform duration-150 ${
                      isActive ? 'rt-caption-pop scale-110' : ''
                    }`}
                    style={{
                      color: isActive ? preset.style.highlightColor : preset.style.textColor,
                      textShadow:
                        preset.style.outlineWidth > 0
                          ? `0 2px ${preset.style.shadowBlur}px ${preset.style.shadowColor}, -1px -1px 0 ${preset.style.outlineColor}, 1px -1px 0 ${preset.style.outlineColor}, -1px 1px 0 ${preset.style.outlineColor}, 1px 1px 0 ${preset.style.outlineColor}`
                          : `0 2px ${preset.style.shadowBlur}px ${preset.style.shadowColor}`,
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Player Controls (WCAG 2.2.2 compliant Pause/Play button) */}
          <div className="relative z-10 flex items-center gap-3 rounded-xl bg-black/60 px-3 py-2 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg bg-[#7C3AED] px-2.5 text-xs font-semibold text-white hover:bg-[#6D28D9] cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="size-3.5 mr-1" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="size-3.5 mr-1" aria-hidden="true" />
                  <span>Play</span>
                </>
              )}
            </button>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6D28D9] to-[#C4B5FD] transition-all duration-300"
                style={{
                  width: `${Math.round(((activeWordIdx + 1) / sample.words.length) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Right Side: Live Style Preset Switcher + Transcript Snippet */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#08060D]/80 p-3.5">
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                Caption Styles
              </span>
              <span className="text-[11px] text-[#A1A1AA]">Instant Sync</span>
            </div>

            <div className="grid grid-cols-1 gap-1.5" role="group" aria-label="Preview template styles">
              {FEATURED_PREVIEW_IDS.map((id) => {
                const item = CAPTION_TEMPLATES.find((t) => t.id === id)!;
                const active = item.id === selectedTemplateId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(item.id)}
                    className={`flex min-h-10 items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                      active
                        ? 'bg-[#6D28D9]/25 text-white ring-1 ring-[#A78BFA]/60'
                        : 'bg-[#100B19] text-[#D4D4D8] hover:bg-[#191025]'
                    }`}
                  >
                    <span className="font-semibold">{item.name} Style</span>
                    <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-medium text-[#C4B5FD]">
                      {item.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[#A78BFA]/20 bg-[#100B19] p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A78BFA]">
              Code-Switched Transcript
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#D4D4D8]">
              “{sample.words.join(' ')}”
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
