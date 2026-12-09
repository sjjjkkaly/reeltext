import type { CaptionTemplatePreset } from '@/types/caption';

interface CaptionTemplateCardProps {
  preset: CaptionTemplatePreset;
  isSelected?: boolean;
  onSelect?: (preset: CaptionTemplatePreset) => void;
}

export function CaptionTemplateCard({
  preset,
  isSelected = false,
  onSelect,
}: CaptionTemplateCardProps) {
  const words = preset.sampleLine.split(' ');
  const { style } = preset;

  const isGradient = preset.id === 'gradient';
  const isNeon = preset.id === 'neon';

  return (
    <article
      className={`rt-card flex flex-col justify-between rounded-2xl p-5 transition-all duration-200 ${
        isSelected
          ? 'ring-2 ring-[#A78BFA] shadow-[0_0_32px_rgba(124,58,237,0.3)]'
          : 'hover:border-[#A78BFA]/40'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-white">{preset.name} Style</h3>
          <span className="rounded-full border border-[#A78BFA]/25 bg-[#6D28D9]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#C4B5FD]">
            {preset.badge}
          </span>
        </div>

        {/* Live Styled Caption Stage */}
        <div className="mt-4 flex min-h-28 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-b from-[#08060D] to-[#140D20] px-4 py-5 text-center">
          <div
            className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 rounded-lg px-3 py-1.5"
            style={{
              backgroundColor:
                style.backgroundOpacity > 0
                  ? `rgba(16, 11, 25, ${style.backgroundOpacity})`
                  : 'transparent',
              fontFamily: style.fontFamily,
              fontWeight: style.fontWeight,
              textTransform: style.textTransform === 'uppercase' ? 'uppercase' : 'none',
            }}
          >
            {words.map((word, index) => {
              const highlighted = style.wordHighlight && index === preset.highlightWordIndex;
              return (
                <span
                  key={`${preset.id}-${index}`}
                  className="text-lg leading-snug"
                  style={{
                    color: highlighted ? style.highlightColor : style.textColor,
                    backgroundImage:
                      isGradient && !highlighted
                        ? 'linear-gradient(90deg, #FFFFFF 0%, #C4B5FD 100%)'
                        : undefined,
                    WebkitBackgroundClip: isGradient && !highlighted ? 'text' : undefined,
                    WebkitTextFillColor: isGradient && !highlighted ? 'transparent' : undefined,
                    textShadow: isNeon
                      ? `0 0 14px rgba(147, 51, 234, 0.9), 0 0 28px rgba(167, 139, 250, 0.55)`
                      : style.outlineWidth > 0
                      ? `0 2px ${style.shadowBlur}px ${style.shadowColor}, -1px -1px 0 ${style.outlineColor}, 1px -1px 0 ${style.outlineColor}, -1px 1px 0 ${style.outlineColor}, 1px 1px 0 ${style.outlineColor}`
                      : `0 2px ${style.shadowBlur}px ${style.shadowColor}`,
                  }}
                >
                  {word}
                </span>
              );
            })}
          </div>
        </div>

        <p className="mt-3.5 text-sm leading-relaxed text-[#A1A1AA]">{preset.description}</p>
      </div>

      {onSelect && (
        <button
          type="button"
          onClick={() => onSelect(preset)}
          className={`mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            isSelected
              ? 'bg-[#7C3AED] text-white'
              : 'border border-[#A78BFA]/25 bg-[#100B19] text-[#C4B5FD] hover:bg-[#191025] hover:text-white'
          }`}
        >
          {isSelected ? 'Previewing Template' : `Preview ${preset.name}`}
        </button>
      )}
    </article>
  );
}
