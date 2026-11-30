import { createContext, useContext } from "react";

export const lines = {
  contact: "Can you hear me? Don't panic. The floor you're on isn't supposed to exist. I need you to listen carefully.",
  warning: "Don't try to overpower it. Brace the fire door�or run for the dark maintenance alcove.",
  keycard: "That card still works. There's a maintenance records room beyond the service corridor. I used to work there. Find it.",
};
type Voice = keyof typeof lines;

export class PartAAudio {
  private ctx?: AudioContext;
  private master?: GainNode;
  private bed?: GainNode;
  private hiss?: GainNode;
  private rumble?: GainNode;
  private noise?: AudioBuffer;
  private active = false;
  private voice?: AudioBufferSourceNode;
  private generation = 0;
  private played = new Set<Voice>();
  private pulses = new Set<AudioScheduledSourceNode>();
  private abort = new AbortController();
  private scene = "";
  private staticLevel = 0;
  private beat?: ReturnType<typeof setInterval>;

  enable() {
    try {
      if (!this.ctx) {
        const ctx = new AudioContext();
        this.ctx = ctx;
        this.master = ctx.createGain();
        this.master.connect(ctx.destination);
        this.bed = ctx.createGain();
        this.bed.connect(this.master);
        this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const samples = this.noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        this.layer(47, .048);
        this.layer(70.8, .016);
        this.layer(72.1, .011);
        this.layer(0, .055, 650);
        this.rumble = this.layer(31, 0);
        this.hiss = this.layer(0, 0, 3300);
      }
      this.active = true;
      this.master!.gain.value = .8;
      this.bed!.gain.value = 1;
      this.mix();
      this.rhythm();
      const context = this.ctx;
      void context.resume().catch(() => { if (this.ctx === context) this.mute(); });
    } catch { this.mute(); }
  }

  private layer(hz: number, volume: number, cutoff = 0) {
    const ctx = this.ctx!;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(this.bed!);
    if (hz) {
      const oscillator = ctx.createOscillator();
      oscillator.frequency.value = hz;
      oscillator.connect(gain);
      oscillator.start();
    } else {
      const source = ctx.createBufferSource();
      source.buffer = this.noise!;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.frequency.value = cutoff;
      source.connect(filter).connect(gain);
      source.start();
    }
    return gain;
  }

  // Short envelopes use the audio clock so delayed beats can also be cancelled.
  private hit(hz: number, level: number, duration: number, delay = 0, cutoff = 1200) {
    if (!this.active) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime + delay;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.exponentialRampToValueAtTime(level, t + .018);
    gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
    const filter = ctx.createBiquadFilter();
    filter.frequency.value = cutoff;
    const source = hz ? ctx.createOscillator() : ctx.createBufferSource();
    if (source instanceof OscillatorNode) source.frequency.value = hz;
    else { source.buffer = this.noise!; source.loop = true; }
    source.connect(filter).connect(gain).connect(this.bed!);
    this.pulses.add(source);
    source.onended = () => { this.pulses.delete(source); source.disconnect(); filter.disconnect(); gain.disconnect(); };
    source.start(t);
    source.stop(t + duration);
  }

  scrape() { this.hit(0, .24, 1.2, 0, 950); this.hit(187, .024, .9); }

  setScene(scene: string) {
    if (this.scene === scene) return;
    this.scene = scene;
    this.mix();
    this.rhythm();
    if (scene === "boarding" || scene === "receiver-ready") this.scrape();
    if (scene === "failure") {
      this.hit(0, .3, .22, 0, 4200);
      this.hit(0, .22, .16, .28, 2800);
    }
    if (scene === "stopped") { this.hit(57, .25, .65); this.hit(0, .3, .38, 0, 540); }
    if (scene === "collected") { this.hit(660, .065, .16); this.hit(990, .045, .26, .12); }
  }

  static(amount: number) { this.staticLevel = amount; this.mix(); }

  private mix() {
    if (!this.active) return;
    const t = this.ctx!.currentTime;
    this.hiss!.gain.setTargetAtTime(this.staticLevel * .12, t, .035);
    this.rumble!.gain.setTargetAtTime(this.scene === "descending" ? .14 : .002, t, .15);
  }

  private rhythm() {
    clearInterval(this.beat);
    if (!this.active) return;
    const close = this.scene === "encounter" || this.scene === "fleeing";
    const corridor = close || ["threshold", "junction", "safe"].includes(this.scene);
    let count = 0;
    this.beat = setInterval(() => {
      if (close) {
        const volume = Math.min(.18, .07 + count * .018);
        this.hit(53, volume, .2);
        this.hit(62, volume * .6, .16, .22);
      }
      if (corridor) this.hit(0, close ? .24 : .1, .32, .4, 240);
      if (count++ % 4 === 0) this.hit(293, .009, 1.8);
    }, close ? 850 : corridor ? 2200 : 4200);
  }

  async speak(id: Voice) {
    if (this.played.has(id)) return;
    this.played.add(id);
    if (!this.active) return;
    this.cancelVoice();
    const generation = this.generation;
    const ctx = this.ctx!;
    try {
      const response = await fetch('/assets/part-a/audio/elias-' + id + '.mp3', { signal: this.abort.signal });
      if (!response.ok) throw new Error('Recording unavailable');
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (this.generation !== generation || !this.active) return;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const low = ctx.createBiquadFilter();
      low.type = "highpass";
      low.frequency.value = 190;
      const high = ctx.createBiquadFilter();
      high.frequency.value = 4600;
      source.connect(low).connect(high).connect(this.master!);
      this.bed!.gain.setTargetAtTime(.26, ctx.currentTime, .035);
      this.hit(0, .23, .12, 0, 3900);
      this.voice = source;
      source.onended = () => {
        source.disconnect(); low.disconnect(); high.disconnect();
        if (this.voice === source) this.cancelVoice();
      };
      source.start(ctx.currentTime + .1);
    } catch { /* Subtitles remain available if local media cannot be decoded. */ }
  }

  private cancelVoice() {
    this.generation++;
    const voice = this.voice;
    this.voice = undefined;
    voice?.stop();
    if (this.ctx && this.bed) {
      this.bed.gain.cancelScheduledValues(this.ctx.currentTime);
      this.bed.gain.setTargetAtTime(1, this.ctx.currentTime, .1);
    }
  }

  mute() {
    this.active = false;
    if (this.master) this.master.gain.value = 0;
    this.cancelVoice();
    clearInterval(this.beat);
    for (const pulse of this.pulses) pulse.stop();
    if (this.ctx) void this.ctx.suspend().catch(() => {});
  }

  reset() {
    this.mute();
    this.abort.abort();
    this.abort = new AbortController();
    if (this.ctx) void this.ctx.close().catch(() => {});
    this.ctx = undefined;
    this.master = this.bed = this.hiss = this.rumble = undefined;
    this.noise = undefined;
    this.scene = "";
    this.staticLevel = 0;
    this.played.clear();
  }
}

export const AudioSession = createContext<PartAAudio | null>(null);
export const usePartAAudio = () => useContext(AudioSession);
