export const WHISPER_SAMPLE_RATE = 16000;

export interface ExtractedAudioResult {
  pcm16k: Float32Array;
  wavFile: File;
  durationSeconds: number;
  rmsLevel: number;
  isLikelySilent: boolean;
}

/**
 * Computes root-mean-square amplitude to warn users if an extracted audio track is silent.
 */
export function computeAudioRms(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sumSq = 0;
  const step = Math.max(1, Math.floor(samples.length / 20000));
  let count = 0;
  for (let i = 0; i < samples.length; i += step) {
    const s = samples[i];
    sumSq += s * s;
    count++;
  }
  return Math.sqrt(sumSq / Math.max(1, count));
}

/**
 * Encodes a mono Float32Array PCM buffer into a standard 16-bit PCM WAV File.
 */
export function encodeWavFromFloat32(
  samples: Float32Array,
  sampleRate = WHISPER_SAMPLE_RATE,
  filename = 'audio-16k.wav',
): File {
  const numChannels = 1;
  const bitsPerSample = 16;
  const bytesPerSample = bitsPerSample / 8;
  const dataLength = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) {
      view.setUint8(offset + i, text.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, bitsPerSample, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new File([buffer], filename, { type: 'audio/wav' });
}

/**
 * Extracts audio from a browser Video Blob/File and resamples it to 16 kHz mono PCM for whisper.cpp.
 */
export async function extractAudioForWhisper(
  videoBlob: Blob,
  signal?: AbortSignal,
): Promise<ExtractedAudioResult> {
  if (signal?.aborted) {
    throw new DOMException('Audio extraction canceled.', 'AbortError');
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx || typeof OfflineAudioContext === 'undefined') {
    throw new Error('Your browser does not support Web Audio decoding (AudioContext / OfflineAudioContext).');
  }

  const rawBuffer = await videoBlob.arrayBuffer();
  if (signal?.aborted) {
    throw new DOMException('Audio extraction canceled.', 'AbortError');
  }

  const audioCtx = new AudioCtx();
  try {
    let decoded: AudioBuffer;
    try {
      decoded = await audioCtx.decodeAudioData(rawBuffer);
    } catch {
      throw new Error(
        'Could not decode an audio track from this video. Ensure the file has a standard audio stream (AAC/MP3/Opus/PCM) in MP4/MOV/WebM.',
      );
    }

    if (decoded.length === 0 || decoded.duration <= 0 || decoded.numberOfChannels === 0) {
      throw new Error('This video does not appear to contain a playable audio track.');
    }

    if (signal?.aborted) {
      throw new DOMException('Audio extraction canceled.', 'AbortError');
    }

    const targetLength = Math.max(1, Math.ceil(decoded.duration * WHISPER_SAMPLE_RATE));
    const offlineCtx = new OfflineAudioContext(1, targetLength, WHISPER_SAMPLE_RATE);
    const source = offlineCtx.createBufferSource();
    source.buffer = decoded;
    source.connect(offlineCtx.destination);
    source.start(0);

    const rendered = await offlineCtx.startRendering();
    const pcm16k = rendered.getChannelData(0).slice();
    const rmsLevel = computeAudioRms(pcm16k);
    const wavFile = encodeWavFromFloat32(pcm16k, WHISPER_SAMPLE_RATE);

    return {
      pcm16k,
      wavFile,
      durationSeconds: decoded.duration,
      rmsLevel,
      isLikelySilent: rmsLevel < 0.0008,
    };
  } finally {
    await audioCtx.close().catch(() => {});
  }
}
