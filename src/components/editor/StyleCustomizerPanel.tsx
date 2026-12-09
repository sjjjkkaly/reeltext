import { RotateCcw, Sparkles } from 'lucide-react';
import { CAPTION_TEMPLATES, getTemplatePreset } from '@/data/templates';
import type {
  CaptionAlignment,
  CaptionAnimation,
  CaptionPosition,
  CaptionStyleConfig,
  CaptionTemplateId,
  TextCaseTransform,
} from '@/types/caption';
import { Button } from '@/components/ui/Button';

interface StyleCustomizerPanelProps {
  style: CaptionStyleConfig;
  onChange: (nextStyle: CaptionStyleConfig) => void;
  onApplyLineWrap: () => void;
}

const FONT_OPTIONS: readonly { label: string; value: string }[] = [
  { label: 'Montserrat', value: 'Montserrat, Inter, sans-serif' },
  { label: 'Inter', value: 'Inter, sans-serif' },
  { label: 'Space Grotesk', value: '"Space Grotesk", Inter, sans-serif' },
  { label: 'System Sans', value: 'system-ui, sans-serif' },
  { label: 'Georgia Serif', value: 'Georgia, serif' },
  { label: 'Monospace', value: 'ui-monospace, SFMono-Regular, monospace' },
];

export function StyleCustomizerPanel({
  style,
  onChange,
  onApplyLineWrap,
}: StyleCustomizerPanelProps) {
  const update = <K extends keyof CaptionStyleConfig>(key: K, value: CaptionStyleConfig[K]) => {
    onChange({ ...style, [key]: value });
  };

  const applyTemplate = (id: CaptionTemplateId) => {
    const preset = getTemplatePreset(id);
    onChange({ ...preset.style });
  };

  const resetToDefault = () => {
    onChange({ ...getTemplatePreset(style.templateId).style });
  };

  return (
    <aside
      aria-label="Caption style customizer"
      className="flex h-full flex-col gap-4 rounded-2xl border border-[#A78BFA]/20 bg-[#100B19]/90 p-3.5 overflow-y-auto max-h-[640px]"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-white">Style &amp; Templates</h2>
        <Button type="button" size="sm" variant="ghost" onClick={resetToDefault}>
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>Reset</span>
        </Button>
      </div>

      {/* 10 Functional Templates */}
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
          10 Trending Templates
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {CAPTION_TEMPLATES.map((preset) => {
            const active = preset.id === style.templateId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyTemplate(preset.id)}
                className={`flex min-h-9 items-center justify-between rounded-xl border px-2.5 py-1.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C4B5FD] bg-[#6D28D9]/30 text-white'
                    : 'border-white/10 bg-[#08060D]/70 text-[#D4D4D8] hover:border-[#A78BFA]/40'
                }`}
              >
                <span className="truncate">{preset.name}</span>
                {active && <Sparkles className="size-3 shrink-0 text-[#C4B5FD]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Typography */}
      <div className="space-y-3 border-t border-white/10 pt-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Typography
        </p>

        <label className="block space-y-1 text-xs">
          <span className="text-[#D4D4D8]">Font Family</span>
          <select
            value={style.fontFamily}
            onChange={(e) => update('fontFamily', e.target.value)}
            className="min-h-9 w-full rounded-xl border border-white/15 bg-[#08060D] px-2.5 text-xs text-white"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1 text-xs">
            <span className="flex justify-between text-[#D4D4D8]">
              <span>Size</span>
              <span className="font-mono text-[#C4B5FD]">{style.fontSize}px</span>
            </span>
            <input
              type="range"
              min={18}
              max={64}
              value={style.fontSize}
              onChange={(e) => update('fontSize', Number(e.target.value))}
              className="w-full accent-[#9333EA]"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="flex justify-between text-[#D4D4D8]">
              <span>Weight</span>
              <span className="font-mono text-[#C4B5FD]">{style.fontWeight}</span>
            </span>
            <input
              type="range"
              min={400}
              max={900}
              step={100}
              value={style.fontWeight}
              onChange={(e) => update('fontWeight', Number(e.target.value))}
              className="w-full accent-[#9333EA]"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1 text-xs">
            <span className="flex justify-between text-[#D4D4D8]">
              <span>Line Space</span>
              <span className="font-mono text-[#C4B5FD]">{style.lineSpacing}</span>
            </span>
            <input
              type="range"
              min={0.9}
              max={1.8}
              step={0.05}
              value={style.lineSpacing}
              onChange={(e) => update('lineSpacing', Number(e.target.value))}
              className="w-full accent-[#9333EA]"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="flex justify-between text-[#D4D4D8]">
              <span>Letter Space</span>
              <span className="font-mono text-[#C4B5FD]">{style.letterSpacing}px</span>
            </span>
            <input
              type="range"
              min={-1}
              max={6}
              step={0.5}
              value={style.letterSpacing}
              onChange={(e) => update('letterSpacing', Number(e.target.value))}
              className="w-full accent-[#9333EA]"
            />
          </label>
        </div>
      </div>

      {/* Colors, Outline & Shadow */}
      <div className="space-y-3 border-t border-white/10 pt-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Colors, Outline &amp; Shadow
        </p>

        <div className="grid grid-cols-3 gap-2">
          <label className="flex flex-col gap-1 text-[11px] text-[#D4D4D8]">
            <span>Text</span>
            <input
              type="color"
              value={style.textColor}
              onChange={(e) => update('textColor', e.target.value)}
              className="h-9 w-full cursor-pointer rounded-lg border border-white/15 bg-[#08060D] p-1"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-[#D4D4D8]">
            <span>Highlight</span>
            <input
              type="color"
              value={style.highlightColor}
              onChange={(e) => update('highlightColor', e.target.value)}
              className="h-9 w-full cursor-pointer rounded-lg border border-white/15 bg-[#08060D] p-1"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-[#D4D4D8]">
            <span>Backdrop</span>
            <input
              type="color"
              value={style.backgroundColor}
              onChange={(e) => update('backgroundColor', e.target.value)}
              className="h-9 w-full cursor-pointer rounded-lg border border-white/15 bg-[#08060D] p-1"
            />
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="flex justify-between text-[#D4D4D8]">
            <span>Backdrop Opacity</span>
            <span className="font-mono text-[#C4B5FD]">
              {Math.round(style.backgroundOpacity * 100)}%
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={style.backgroundOpacity}
            onChange={(e) => update('backgroundOpacity', Number(e.target.value))}
            className="w-full accent-[#9333EA]"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1 text-xs">
            <span className="flex justify-between text-[#D4D4D8]">
              <span>Outline</span>
              <span className="font-mono text-[#C4B5FD]">{style.outlineWidth}px</span>
            </span>
            <input
              type="range"
              min={0}
              max={8}
              step={1}
              value={style.outlineWidth}
              onChange={(e) => update('outlineWidth', Number(e.target.value))}
              className="w-full accent-[#9333EA]"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="flex justify-between text-[#D4D4D8]">
              <span>Shadow</span>
              <span className="font-mono text-[#C4B5FD]">{style.shadowBlur}px</span>
            </span>
            <input
              type="range"
              min={0}
              max={28}
              step={2}
              value={style.shadowBlur}
              onChange={(e) => update('shadowBlur', Number(e.target.value))}
              className="w-full accent-[#9333EA]"
            />
          </label>
        </div>
      </div>

      {/* Layout & Margins */}
      <div className="space-y-3 border-t border-white/10 pt-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Position, Alignment &amp; Margins
        </p>

        <div className="grid grid-cols-2 gap-2">
          <label className="block space-y-1 text-xs">
            <span className="text-[#D4D4D8]">Position</span>
            <select
              value={style.position}
              onChange={(e) => update('position', e.target.value as CaptionPosition)}
              className="min-h-9 w-full rounded-xl border border-white/15 bg-[#08060D] px-2 text-xs text-white"
            >
              <option value="top">Top</option>
              <option value="middle">Middle</option>
              <option value="bottom">Bottom</option>
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="text-[#D4D4D8]">Align</span>
            <select
              value={style.alignment}
              onChange={(e) => update('alignment', e.target.value as CaptionAlignment)}
              className="min-h-9 w-full rounded-xl border border-white/15 bg-[#08060D] px-2 text-xs text-white"
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1 text-xs">
            <span className="flex justify-between text-[#D4D4D8]">
              <span>Vert Margin</span>
              <span className="font-mono text-[#C4B5FD]">{style.marginVertical}%</span>
            </span>
            <input
              type="range"
              min={4}
              max={36}
              value={style.marginVertical}
              onChange={(e) => update('marginVertical', Number(e.target.value))}
              className="w-full accent-[#9333EA]"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="flex justify-between text-[#D4D4D8]">
              <span>Side Margin</span>
              <span className="font-mono text-[#C4B5FD]">{style.marginHorizontal}%</span>
            </span>
            <input
              type="range"
              min={2}
              max={24}
              value={style.marginHorizontal}
              onChange={(e) => update('marginHorizontal', Number(e.target.value))}
              className="w-full accent-[#9333EA]"
            />
          </label>
        </div>
      </div>

      {/* Pacing, Animation & Toggles */}
      <div className="space-y-3 border-t border-white/10 pt-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Animation &amp; Line Pacing
        </p>

        <div className="grid grid-cols-2 gap-2">
          <label className="block space-y-1 text-xs">
            <span className="text-[#D4D4D8]">Animation</span>
            <select
              value={style.animation}
              onChange={(e) => update('animation', e.target.value as CaptionAnimation)}
              className="min-h-9 w-full rounded-xl border border-white/15 bg-[#08060D] px-2 text-xs text-white"
            >
              <option value="none">None</option>
              <option value="pop">Pop</option>
              <option value="karaoke">Karaoke</option>
              <option value="slide">Slide</option>
              <option value="glow">Glow</option>
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="text-[#D4D4D8]">Text Case</span>
            <select
              value={style.textTransform}
              onChange={(e) => update('textTransform', e.target.value as TextCaseTransform)}
              className="min-h-9 w-full rounded-xl border border-white/15 bg-[#08060D] px-2 text-xs text-white"
            >
              <option value="none">Natural</option>
              <option value="uppercase">UPPERCASE</option>
              <option value="lowercase">lowercase</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="flex justify-between text-[#D4D4D8]">
            <span>Animation Speed</span>
            <span className="font-mono text-[#C4B5FD]">{style.animationSpeed}x</span>
          </span>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.25}
            value={style.animationSpeed}
            onChange={(e) => update('animationSpeed', Number(e.target.value))}
            className="w-full accent-[#9333EA]"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block space-y-1 text-xs">
            <span className="flex justify-between text-[#D4D4D8]">
              <span>Words/Line</span>
              <span className="font-mono text-[#C4B5FD]">{style.wordsPerLine}</span>
            </span>
            <input
              type="range"
              min={1}
              max={10}
              value={style.wordsPerLine}
              onChange={(e) => update('wordsPerLine', Number(e.target.value))}
              className="w-full accent-[#9333EA]"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="flex justify-between text-[#D4D4D8]">
              <span>Max Chars</span>
              <span className="font-mono text-[#C4B5FD]">{style.maxCharsPerLine}</span>
            </span>
            <input
              type="range"
              min={12}
              max={60}
              step={2}
              value={style.maxCharsPerLine}
              onChange={(e) => update('maxCharsPerLine', Number(e.target.value))}
              className="w-full accent-[#9333EA]"
            />
          </label>
        </div>

        <Button type="button" size="sm" variant="secondary" className="w-full" onClick={onApplyLineWrap}>
          Apply Words/Line to Segments
        </Button>

        <div className="flex flex-col gap-2 pt-1 text-xs text-[#D4D4D8]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={style.wordHighlight}
              onChange={(e) => update('wordHighlight', e.target.checked)}
              className="size-4 accent-[#9333EA]"
            />
            <span>Word-by-word highlighting</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={style.showEmojis}
              onChange={(e) => update('showEmojis', e.target.checked)}
              className="size-4 accent-[#9333EA]"
            />
            <span>Creator emojis on keywords</span>
          </label>
        </div>
      </div>
    </aside>
  );
}
