import type { CaptionTemplateId, LanguageMode } from '@/types/caption';
import type { AiProviderId, AspectRatioPreset } from '@/types/project';

const PREFS_KEY = 'reeltext:preferences:v1';

export interface UserPreferences {
  language: LanguageMode;
  aiProvider: AiProviderId;
  templateId: CaptionTemplateId;
  aspectRatio: AspectRatioPreset;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'hinglish',
  aiProvider: 'gemini',
  templateId: 'creator',
  aspectRatio: '9:16',
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      language: parsed.language ?? DEFAULT_PREFERENCES.language,
      aiProvider: parsed.aiProvider === 'openai' ? 'openai' : 'gemini',
      templateId: parsed.templateId ?? DEFAULT_PREFERENCES.templateId,
      aspectRatio: parsed.aspectRatio ?? DEFAULT_PREFERENCES.aspectRatio,
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(partial: Partial<UserPreferences>): UserPreferences {
  const next = { ...loadPreferences(), ...partial };
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-browsing errors for preferences
  }
  return next;
}
