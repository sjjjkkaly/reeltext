import { useId, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  BYO_PROVIDERS,
  clearSessionApiKey,
  GEMINI_MODELS,
  getSessionApiKey,
  setSessionApiKey,
  transcribeWithByoAi,
  type GeminiModelId,
} from '@/services/byoAiService';
import { trackEvent } from '@/services/analytics';
import type { CaptionSegment, LanguageMode } from '@/types/caption';
import type { AiProviderId } from '@/types/project';
import { Button } from '@/components/ui/Button';

interface ByoAiPanelProps {
  videoBlob: Blob | null;
  language: LanguageMode;
  provider: AiProviderId;
  onProviderChange: (provider: AiProviderId) => void;
  segmentsCount?: number;
  onTranscriptionComplete: (segments: CaptionSegment[]) => void;
}

export function ByoAiPanel({
  videoBlob,
  language,
  provider,
  onProviderChange,
  segmentsCount = 0,
  onTranscriptionComplete,
}: ByoAiPanelProps) {
  const keyInputId = useId();
  const consentId = useId();
  const abortRef = useRef<AbortController | null>(null);

  const [geminiModel, setGeminiModel] = useState<GeminiModelId>('gemini-3.8-flash');
  const [apiKeyInput, setApiKeyInput] = useState(() => getSessionApiKey(provider));
  const [showKey, setShowKey] = useState(false);
  const [acknowledgedTransfer, setAcknowledgedTransfer] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeProvider = BYO_PROVIDERS.find((p) => p.id === provider) ?? BYO_PROVIDERS[0];

  const handleProviderSelect = (next: AiProviderId) => {
    onProviderChange(next);
    setApiKeyInput(getSessionApiKey(next));
    setErrorMsg(null);
  };

  const handleKeyChange = (val: string) => {
    setApiKeyInput(val);
    setSessionApiKey(provider, val);
  };

  const handleRemoveKey = () => {
    clearSessionApiKey(provider);
    setApiKeyInput('');
    setErrorMsg(null);
  };

  const handleRun = async () => {
    if (!videoBlob || isRunning) return;
    setErrorMsg(null);
    setIsRunning(true);
    const controller = new AbortController();
    abortRef.current = controller;

    trackEvent('caption_generation_started', {
      language,
      provider,
    });

    try {
      const segments = await transcribeWithByoAi({
        provider,
        geminiModel,
        videoBlob,
        language,
        signal: controller.signal,
        onStatus: setStatusMessage,
      });
      trackEvent('caption_generation_completed', {
        language,
        provider,
        segment_count: segments.length,
      });
      setStatusMessage(
        `Generated ${segments.length} ${language.toUpperCase()} caption segments with ${activeProvider.name}!`,
      );
      onTranscriptionComplete(segments);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setStatusMessage('Transcription request canceled.');
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'AI transcription failed. Please verify your key.',
        );
      }
    } finally {
      setIsRunning(false);
      abortRef.current = null;
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold text-white">
          <KeyRound className="size-4 text-[#A78BFA]" aria-hidden="true" />
          <span>Generate Captions with Your Free AI Key</span>
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#A78BFA]/25 bg-[#191025] px-2.5 py-0.5 text-[11px] font-medium text-[#C4B5FD]">
          <ShieldCheck className="size-3" aria-hidden="true" />
          Session Memory Only
        </span>
      </div>

      {/* Provider Selector */}
      <fieldset className="space-y-2" disabled={isRunning}>
        <legend className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Choose AI Provider
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {BYO_PROVIDERS.map((p) => {
            const selected = p.id === provider;
            const id = `byo-provider-${p.id}`;
            return (
              <label
                key={p.id}
                htmlFor={id}
                className={`flex cursor-pointer flex-col gap-1 rounded-xl border p-3.5 transition-colors ${
                  selected
                    ? 'border-[#A78BFA] bg-[#6D28D9]/20'
                    : 'border-white/10 bg-[#08060D]/70 hover:border-[#A78BFA]/40'
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <input
                      id={id}
                      type="radio"
                      name="byo-provider"
                      value={p.id}
                      checked={selected}
                      onChange={() => handleProviderSelect(p.id)}
                      className="size-4 accent-[#9333EA]"
                    />
                    <span className="text-sm font-semibold text-white">{p.name}</span>
                  </span>
                  <span className="rounded-full bg-[#7C3AED]/30 px-2 py-0.5 text-[10px] font-semibold text-[#C4B5FD]">
                    {p.badge}
                  </span>
                </span>
                <span className="ps-6 text-[11px] text-[#A1A1AA]">{p.notes}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {provider === 'gemini' && (
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="block space-y-1.5 text-xs">
            <span className="font-semibold text-[#D4D4D8]">Gemini Model</span>
            <select
              value={geminiModel}
              onChange={(e) => setGeminiModel(e.target.value as GeminiModelId)}
              disabled={isRunning}
              className="min-h-10 w-full rounded-xl border border-white/15 bg-[#08060D] px-3 text-xs text-white"
            >
              {GEMINI_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[#A78BFA]/35 bg-[#191025] px-3.5 text-xs font-semibold text-[#C4B5FD] hover:bg-[#6D28D9]/25 hover:text-white"
          >
            <span>Get Free Gemini Key</span>
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      )}

      {/* Session API Key Input */}
      <div className="space-y-2">
        <label htmlFor={keyInputId} className="block text-xs font-semibold text-[#D4D4D8]">
          {activeProvider.name} Key (kept in browser memory only, never stored on a server)
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <input
              id={keyInputId}
              type={showKey ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              value={apiKeyInput}
              onChange={(e) => handleKeyChange(e.target.value)}
              placeholder={
                provider === 'gemini'
                  ? 'Paste your AIza... Gemini API key'
                  : 'Paste your sk-... OpenAI API key'
              }
              disabled={isRunning}
              className="min-h-10 w-full rounded-xl border border-white/15 bg-[#08060D] pl-3.5 pr-10 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
              aria-pressed={showKey}
              className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex size-7 items-center justify-center rounded-lg text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              {showKey ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {apiKeyInput.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleRemoveKey}
              disabled={isRunning}
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              <span>Remove Key</span>
            </Button>
          )}
        </div>
      </div>

      {/* Transparency & Direct Provider Consent */}
      <label
        htmlFor={consentId}
        className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#08060D]/70 p-3 text-xs text-[#D4D4D8] cursor-pointer"
      >
        <input
          id={consentId}
          type="checkbox"
          checked={acknowledgedTransfer}
          onChange={(e) => setAcknowledgedTransfer(e.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-[#9333EA]"
        />
        <span>
          Extracted audio is sent directly from my browser to{' '}
          <strong className="text-white">{activeProvider.endpointSummary}</strong> using my own API
          key (never stored by ReelText).
        </span>
      </label>

      {statusMessage && (
        <p role="status" aria-live="polite" className="text-xs font-medium text-[#C4B5FD]">
          {statusMessage}
        </p>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-400" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {!isRunning ? (
          <Button
            type="button"
            disabled={!videoBlob || !apiKeyInput.trim() || !acknowledgedTransfer}
            onClick={() => void handleRun()}
          >
            <Sparkles className="size-4" aria-hidden="true" />
            <span>
              {videoBlob
                ? `Generate ${language.toUpperCase()} Captions`
                : 'Upload a video first'}
            </span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            onClick={handleCancel}
            className="border-red-400/40 text-red-200 hover:bg-red-950/40"
          >
            <XCircle className="size-4" aria-hidden="true" />
            <span>Cancel Request</span>
          </Button>
        )}

        {isRunning && (
          <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA]">
            <Loader2 className="size-3.5 animate-spin text-[#A78BFA]" aria-hidden="true" />
            <span>Generating captions...</span>
          </span>
        )}

        {!isRunning && segmentsCount > 0 && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            <span>{segmentsCount} caption segments ready</span>
          </span>
        )}
      </div>
    </div>
  );
}
