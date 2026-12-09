import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { HERO_DEMO_SAMPLES } from '@/data/landingContent';
import { getTemplatePreset } from '@/data/templates';
import {
  applyTextCase,
  decorateWithEmoji,
  getActiveCaptionFrame,
  hexToRgba,
} from '@/services/captionStyleEngine';
import { formatDuration } from '@/services/videoService';
import type { CaptionSegment, CaptionStyleConfig, LanguageMode } from '@/types/caption';
import type { AspectRatioPreset } from '@/types/project';

interface VideoPreviewPlayerProps {
  videoBlob: Blob;
  aspectRatio: AspectRatioPreset;
  onAspectRatioChange?: (ratio: AspectRatioPreset) => void;
  styleConfig: CaptionStyleConfig;
  language?: LanguageMode;
  segments?: CaptionSegment[];
  externalTime?: number;
  onTimeUpdate?: (time: number) => void;
}

const ASPECT_OPTIONS: readonly { value: AspectRatioPreset; label: string }[] = [
  { value: 'original', label: 'Original' },
  { value: '9:16', label: '9:16' },
  { value: '16:9', label: '16:9' },
  { value: '1:1', label: '1:1' },
];

export function VideoPreviewPlayer({
  videoBlob,
  aspectRatio,
  onAspectRatioChange,
  styleConfig,
  language = 'hinglish',
  segments = [],
  externalTime,
  onTimeUpdate,
}: VideoPreviewPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const seekId = useId();
  const volumeId = useId();

  const [objectUrl, setObjectUrl] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(videoBlob);
    setObjectUrl(url);
    setIsPlaying(false);
    setCurrentTime(0);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [videoBlob]);

  useEffect(() => {
    if (
      typeof externalTime === 'number' &&
      videoRef.current &&
      Math.abs(videoRef.current.currentTime - externalTime) > 0.2
    ) {
      videoRef.current.currentTime = externalTime;
      setCurrentTime(externalTime);
    }
  }, [externalTime]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      void video.play();
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleSeek = (value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = value;
    setCurrentTime(value);
    onTimeUpdate?.(value);
  };

  const handleVolumeChange = (value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = value;
    video.muted = value === 0;
    setVolume(value);
    setIsMuted(value === 0);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement === el) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const preset = getTemplatePreset(styleConfig.templateId);

  const activeCaption = useMemo(() => {
    if (segments.length > 0) {
      const frame = getActiveCaptionFrame(segments, currentTime, styleConfig);
      if (!frame) return null;
      return {
        words: frame.words,
        highlightIdx: frame.activeWordIndex,
      };
    }

    const demoWords = HERO_DEMO_SAMPLES[language].words
      .slice(0, Math.max(2, styleConfig.wordsPerLine))
      .map((w) => applyTextCase(w, styleConfig.textTransform));
    if (styleConfig.showEmojis && demoWords.length > 0) {
      const decorated = decorateWithEmoji(demoWords.join(' '), true);
      const extra = decorated.slice(demoWords.join(' ').length).trim();
      if (extra) demoWords[demoWords.length - 1] = `${demoWords[demoWords.length - 1]} ${extra}`;
    }
    return {
      words: demoWords,
      highlightIdx: Math.min(preset.highlightWordIndex, demoWords.length - 1),
    };
  }, [segments, currentTime, language, styleConfig, preset.highlightWordIndex]);

  const stageAspectClass =
    aspectRatio === '9:16'
      ? 'aspect-[9/16] max-h-[480px]'
      : aspectRatio === '1:1'
      ? 'aspect-square max-h-[460px]'
      : aspectRatio === '16:9'
      ? 'aspect-video w-full'
      : 'max-h-[480px] w-full';

  const alignClass =
    styleConfig.alignment === 'left'
      ? 'justify-start text-left'
      : styleConfig.alignment === 'right'
      ? 'justify-end text-right'
      : 'justify-center text-center';

  const positionStyle: CSSProperties =
    styleConfig.position === 'top'
      ? { top: `${styleConfig.marginVertical}%` }
      : styleConfig.position === 'middle'
      ? { top: '50%', transform: 'translateY(-50%)' }
      : { bottom: `${styleConfig.marginVertical}%` };

  const isNeon = styleConfig.templateId === 'neon';
  const isGradient = styleConfig.templateId === 'gradient';
  const isKaraoke = styleConfig.templateId === 'karaoke';
  const isPop = styleConfig.animation === 'pop';
  const seekMax = duration > 0 ? duration : 100;

  return (
    <div
      ref={containerRef}
      className="flex flex-col gap-3 rounded-2xl border border-[#A78BFA]/25 bg-[#08060D] p-3 sm:p-4"
    >
      {onAspectRatioChange && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Preview Frame
          </span>
          <div
            className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#100B19] p-1"
            role="group"
            aria-label="Preview aspect ratio"
          >
            {ASPECT_OPTIONS.map((opt) => {
              const active = aspectRatio === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onAspectRatioChange(opt.value)}
                  className={`min-h-8 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active ? 'bg-[#7C3AED] text-white' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Video Stage */}
      <div className="flex items-center justify-center rounded-xl bg-black/90 p-2">
        <div
          className={`relative mx-auto flex items-center justify-center overflow-hidden rounded-xl bg-black ${stageAspectClass}`}
        >
          {objectUrl && (
            <video
              ref={videoRef}
              src={objectUrl}
              playsInline
              onClick={togglePlay}
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur)) setDuration(dur);
              }}
              onTimeUpdate={(e) => {
                const t = e.currentTarget.currentTime;
                setCurrentTime(t);
                onTimeUpdate?.(t);
              }}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              className="max-h-full max-w-full object-contain cursor-pointer"
            />
          )}

          {/* Live Styled Caption Overlay */}
          {activeCaption && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute flex ${alignClass}`}
              style={{
                ...positionStyle,
                left: `${styleConfig.marginHorizontal}%`,
                right: `${styleConfig.marginHorizontal}%`,
              }}
            >
              <div
                className={`inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-lg px-3 py-1.5 ${alignClass}`}
                style={{
                  backgroundColor:
                    styleConfig.backgroundOpacity > 0
                      ? hexToRgba(styleConfig.backgroundColor, styleConfig.backgroundOpacity)
                      : 'transparent',
                  fontFamily: styleConfig.fontFamily,
                  fontWeight: styleConfig.fontWeight,
                  letterSpacing: `${styleConfig.letterSpacing}px`,
                  lineHeight: styleConfig.lineSpacing,
                }}
              >
                {activeCaption.words.map((word, idx) => {
                  const highlighted =
                    styleConfig.wordHighlight && idx === activeCaption.highlightIdx;
                  return (
                    <span
                      key={`${idx}-${word}`}
                      className={`inline-block rounded-md transition-transform ${
                        highlighted && isPop ? 'scale-110' : ''
                      } ${highlighted && isKaraoke ? 'px-1.5 py-0.5' : ''}`}
                      style={{
                        transitionDuration: `${Math.round(180 / Math.max(0.5, styleConfig.animationSpeed))}ms`,
                        fontSize: `${Math.max(13, Math.round(styleConfig.fontSize * 0.54))}px`,
                        color: highlighted ? styleConfig.highlightColor : styleConfig.textColor,
                        backgroundColor:
                          highlighted && isKaraoke
                            ? hexToRgba(styleConfig.highlightColor, 0.25)
                            : undefined,
                        backgroundImage:
                          isGradient && !highlighted
                            ? 'linear-gradient(90deg, #FFFFFF 0%, #C4B5FD 100%)'
                            : undefined,
                        WebkitBackgroundClip: isGradient && !highlighted ? 'text' : undefined,
                        WebkitTextFillColor:
                          isGradient && !highlighted ? 'transparent' : undefined,
                        textShadow: isNeon
                          ? `0 0 ${Math.max(10, styleConfig.shadowBlur)}px rgba(147, 51, 234, 0.95), 0 0 22px rgba(167, 139, 250, 0.65)`
                          : styleConfig.outlineWidth > 0
                          ? `0 2px ${styleConfig.shadowBlur}px ${styleConfig.shadowColor}, -1px -1px 0 ${styleConfig.outlineColor}, 1px -1px 0 ${styleConfig.outlineColor}, -1px 1px 0 ${styleConfig.outlineColor}, 1px 1px 0 ${styleConfig.outlineColor}`
                          : `0 2px ${styleConfig.shadowBlur}px ${styleConfig.shadowColor}`,
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#100B19] px-3 py-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
          className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg bg-[#7C3AED] px-2.5 text-white hover:bg-[#6D28D9] cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="size-4" aria-hidden="true" />
          ) : (
            <Play className="size-4" aria-hidden="true" />
          )}
        </button>

        <span className="font-mono text-xs text-[#D4D4D8] tabular-nums">
          {formatDuration(currentTime)} / {formatDuration(duration)}
        </span>

        <div className="min-w-[140px] flex-1">
          <label htmlFor={seekId} className="sr-only">
            Seek video position
          </label>
          <input
            id={seekId}
            type="range"
            min={0}
            max={seekMax}
            step={0.05}
            value={Math.min(currentTime, seekMax)}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-valuetext={`${formatDuration(currentTime)} of ${formatDuration(duration)}`}
            className="rt-slider"
            style={
              {
                '--attr-min': 0,
                '--attr-max': seekMax,
                '--control-value': Math.min(currentTime, seekMax),
              } as CSSProperties
            }
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg text-[#D4D4D8] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="size-4" aria-hidden="true" />
            ) : (
              <Volume2 className="size-4" aria-hidden="true" />
            )}
          </button>

          <div className="w-20">
            <label htmlFor={volumeId} className="sr-only">
              Volume
            </label>
            <input
              id={volumeId}
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              aria-valuetext={`${Math.round((isMuted ? 0 : volume) * 100)}%`}
              className="rt-slider"
              style={
                {
                  '--attr-min': 0,
                  '--attr-max': 1,
                  '--control-value': isMuted ? 0 : volume,
                } as CSSProperties
              }
            />
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg text-[#D4D4D8] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize className="size-4" aria-hidden="true" />
            ) : (
              <Maximize className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
