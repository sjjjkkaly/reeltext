import { describe, expect, it } from 'vitest';
import { computeAudioRms, encodeWavFromFloat32, WHISPER_SAMPLE_RATE } from '../audioExtractor';

describe('Audio Extraction & 16 kHz WAV Encoder', () => {
  it('encodes 16 kHz mono Float32 PCM into a valid RIFF WAVE file and detects RMS silence', async () => {
    const silence = new Float32Array(1600);
    expect(computeAudioRms(silence)).toBe(0);

    const tone = new Float32Array(1600);
    for (let i = 0; i < tone.length; i++) {
      tone[i] = Math.sin((2 * Math.PI * 440 * i) / WHISPER_SAMPLE_RATE) * 0.5;
    }
    expect(computeAudioRms(tone)).toBeGreaterThan(0.2);

    const wavFile = encodeWavFromFloat32(tone, WHISPER_SAMPLE_RATE);
    expect(wavFile.size).toBe(44 + tone.length * 2);

    const header = new DataView(await wavFile.arrayBuffer());
    const riff = String.fromCharCode(
      header.getUint8(0),
      header.getUint8(1),
      header.getUint8(2),
      header.getUint8(3),
    );
    expect(riff).toBe('RIFF');
    expect(header.getUint32(24, true)).toBe(16000);
    expect(header.getUint16(22, true)).toBe(1);
    expect(header.getUint16(34, true)).toBe(16);
  });
});
