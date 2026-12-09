import { Languages, Palette } from 'lucide-react';
import { CAPTION_TEMPLATES } from '@/data/templates';
import type { CaptionTemplateId, LanguageMode } from '@/types/caption';

interface ProjectSettingsPanelProps {
  language: LanguageMode;
  onLanguageChange: (language: LanguageMode) => void;
  templateId: CaptionTemplateId;
  onTemplateChange: (templateId: CaptionTemplateId) => void;
}

const LANGUAGE_OPTIONS: readonly {
  value: LanguageMode;
  title: string;
  hint: string;
}[] = [
  {
    value: 'hinglish',
    title: 'Roman Hinglish',
    hint: 'Natural Hindi + English code-switching',
  },
  {
    value: 'hindi',
    title: 'Hindi (Devanagari)',
    hint: 'हिंदी देवनागरी लिपि',
  },
  {
    value: 'english',
    title: 'English',
    hint: 'Punctuated English captions',
  },
];

export function ProjectSettingsPanel({
  language,
  onLanguageChange,
  templateId,
  onTemplateChange,
}: ProjectSettingsPanelProps) {
  return (
    <div className="space-y-6">
      {/* Language Mode Selector */}
      <fieldset className="space-y-3">
        <legend className="flex items-center gap-2 text-sm font-bold text-white">
          <Languages className="size-4 text-[#A78BFA]" aria-hidden="true" />
          <span>Caption Language</span>
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {LANGUAGE_OPTIONS.map((opt) => {
            const id = `lang-${opt.value}`;
            const checked = language === opt.value;
            return (
              <label
                key={opt.value}
                htmlFor={id}
                className={`flex cursor-pointer flex-col gap-1 rounded-xl border p-3.5 transition-colors ${
                  checked
                    ? 'border-[#A78BFA] bg-[#6D28D9]/20'
                    : 'border-white/10 bg-[#08060D]/70 hover:border-[#A78BFA]/40'
                }`}
              >
                <span className="flex items-center gap-2">
                  <input
                    id={id}
                    type="radio"
                    name="caption-language"
                    value={opt.value}
                    checked={checked}
                    onChange={() => onLanguageChange(opt.value)}
                    className="size-4 accent-[#9333EA]"
                  />
                  <span className="text-sm font-semibold text-white">{opt.title}</span>
                </span>
                <span className="ps-6 text-xs text-[#A1A1AA]">{opt.hint}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Caption Styles Selector */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-white">
            <Palette className="size-4 text-[#A78BFA]" aria-hidden="true" />
            <span>Available Caption Styles ({CAPTION_TEMPLATES.length})</span>
          </h3>
          <span className="text-xs text-[#C4B5FD]">Applies to preview &amp; export</span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {CAPTION_TEMPLATES.map((preset) => {
            const active = preset.id === templateId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onTemplateChange(preset.id)}
                className={`flex min-h-14 flex-col items-start justify-between rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#C4B5FD] bg-[#6D28D9]/25 ring-1 ring-[#A78BFA]/50'
                    : 'border-white/10 bg-[#08060D]/70 hover:border-[#A78BFA]/40'
                }`}
              >
                <span className="text-xs font-bold text-white">{preset.name}</span>
                <span className="mt-1 text-[10px] font-medium text-[#A1A1AA]">
                  {preset.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
