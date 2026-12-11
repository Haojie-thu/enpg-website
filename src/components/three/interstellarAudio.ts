/**
 * Procedural Interstellar-inspired ambient space soundtrack engine (Web Audio API).
 * Combines a cathedral-like pipe organ chord progression, delicate high-register
 * arpeggio pulses, sub-bass cosmic drone, and algorithmic hall reverb.
 * Zero external audio files, zero CORS/copyright issues, smooth fade-in / fade-out.
 */

const A_MINOR_CHORDS: number[][] = [
  // Am9: A2, E3, A3, B3, C4
  [110.0, 164.81, 220.0, 246.94, 261.63],
  // Fmaj7: F2, C3, F3, A3, E4
  [87.31, 130.81, 174.61, 220.0, 329.63],
  // Cmaj7: C2, G2, C3, E3, B3
  [65.41, 98.0, 130.81, 164.81, 246.94],
  // G6: G2, D3, G3, B3, E4
  [98.0, 146.83, 196.0, 246.94, 329.63],
];

// Iconic minimalist repeating high-register motifs (inspired by cosmic clockwork arpeggios)
const ARP_PATTERNS: number[][] = [
  [440.0, 659.25, 440.0, 659.25, 493.88, 659.25, 493.88, 659.25], // A4-E5, B4-E5
  [523.25, 659.25, 523.25, 659.25, 493.88, 659.25, 440.0, 659.25], // C5-E5, B4-E5, A4-E5
  [523.25, 783.99, 523.25, 783.99, 587.33, 783.99, 523.25, 659.25], // C5-G5, D5-G5
  [493.88, 659.25, 587.33, 659.25, 493.88, 659.25, 440.0, 659.25], // B4-E5, D5-E5
];

function createHallReverbImpulse(ctx: AudioContext, duration = 4.2, decay = 2.6): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * duration);
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      data[i] = (Math.random() * 2 - 1) * env;
    }
  }
  return impulse;
}

export class InterstellarAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private activeNodes: AudioNode[] = [];
  private isPlaying = false;
  private isMuted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      // Rich space hall reverb
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = createHallReverbImpulse(this.ctx, 4.4, 2.4);

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.62;
      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.48;

      this.reverbNode.connect(wetGain);
      wetGain.connect(this.masterGain);
      dryGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.activeNodes.push(this.masterGain, this.reverbNode, wetGain, dryGain);
    }
    return this.ctx;
  }

  private playOrganChord(freqs: number[], durationSec: number): void {
    const ctx = this.ctx;
    const reverb = this.reverbNode;
    const master = this.masterGain;
    if (!ctx || !reverb || !master) return;

    const now = ctx.currentTime;
    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, now);
    chordGain.gain.exponentialRampToValueAtTime(0.11, now + 1.6);
    chordGain.gain.setValueAtTime(0.11, now + durationSec - 1.4);
    chordGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.6);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1150, now + durationSec * 0.55);
    filter.frequency.exponentialRampToValueAtTime(520, now + durationSec);
    filter.Q.value = 0.8;

    chordGain.connect(filter);
    filter.connect(reverb);
    filter.connect(master);

    freqs.forEach((f, idx) => {
      // Layer warm sawtooth + pure triangle with subtle detune for pipe-organ chorus
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(f, now);
      osc2.frequency.setValueAtTime(f * (idx === 0 ? 0.5 : 1.003), now); // sub-octave + slight chorus

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = idx === 0 ? 0.34 : 0.2;

      osc1.connect(voiceGain);
      osc2.connect(voiceGain);
      voiceGain.connect(chordGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + durationSec + 0.8);
      osc2.stop(now + durationSec + 0.8);
    });
  }

  private playArpNote(freq: number): void {
    const ctx = this.ctx;
    const reverb = this.reverbNode;
    const master = this.masterGain;
    if (!ctx || !reverb || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    osc.type = 'triangle';
    harmonic.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.085, now + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

    const hGain = ctx.createGain();
    hGain.gain.value = 0.18;

    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(2400, now);
    lpf.frequency.exponentialRampToValueAtTime(750, now + 1.6);

    osc.connect(lpf);
    harmonic.connect(hGain);
    hGain.connect(lpf);
    lpf.connect(env);
    env.connect(reverb);
    env.connect(master);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 2.0);
    harmonic.stop(now + 2.0);
  }

  public start(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (this.isPlaying) {
      this.applyVolume();
      return;
    }

    this.isPlaying = true;
    this.stepIndex = 0;
    this.applyVolume();

    // 1 step = 0.55s (slow contemplative cosmic tempo ~109 eighth-notes/min); 8 steps = 1 chord bar (~4.4s)
    const tick = () => {
      if (!this.isPlaying || !this.ctx) return;
      const bar = Math.floor(this.stepIndex / 8) % A_MINOR_CHORDS.length;
      const beatInBar = this.stepIndex % 8;

      if (beatInBar === 0) {
        this.playOrganChord(A_MINOR_CHORDS[bar], 4.5);
      }
      const note = ARP_PATTERNS[bar][beatInBar];
      this.playArpNote(note);
      this.stepIndex += 1;
    };

    tick();
    this.stepTimer = window.setInterval(tick, 550);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.applyVolume();
  }

  private applyVolume(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.isPlaying && !this.isMuted ? 0.55 : 0.0001;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(target, now + (target > 0.01 ? 1.8 : 0.6));
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.stepTimer !== null) {
      clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
    }
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.reverbNode = null;
      this.activeNodes = [];
    }
  }
}
