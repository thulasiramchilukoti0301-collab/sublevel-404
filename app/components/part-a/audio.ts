import { createContext, useContext } from "react";

export const lines = {
  contact: "Can you hear me? Don't panic. The floor you're on isn't supposed to exist. I need you to listen carefully.",
  warning: "Something is moving in the corridor. Stay calm. Whatever happens, keep listening to my voice.",
  keycard: "That card still works. There's a maintenance records room beyond the service corridor. I used to work there. Find it.",
  records: "The card will open the maintenance records room. I left a schematic there. Find it.",
  map: "That's the old schematic. The archive terminal is our way out, but it has no power. Find the auxiliary control room.",
  power: "Check the schematic. Don't activate everything. Restore only the circuit connected to the archive.",
  restored: "That's it. The archive is awake again. Go there. Everything we need should still be inside.",
  incident: "I remember the alarms. Everyone evacuated. I stayed behind to repair the directory. I told them I'd follow. But I never did.",
  revelation: "Please, don't be afraid. I know what I look like. I wasn't trying to hurt you. I was trying to show you the way. My record is still here, unresolved. Maybe you can finish what I started.",
  farewell: "All these years, I thought I was waiting for someone to find their way out. I think I was waiting for someone to find me. Thank you.",
  final: "You can go home now. So can I.",
} as const;

export type EliasClip = keyof typeof lines;
type Voice = EliasClip;
type MusicTrack = "theme" | "resolution";
export type SpeechOptions = { radio?: boolean; clearOverTime?: boolean };

const clipPaths: Record<Voice, string> = {
  contact: "/assets/part-a/audio/elias-contact.mp3",
  warning: "/assets/part-a/audio/elias-warning.mp3",
  keycard: "/assets/part-a/audio/elias-keycard.mp3",
  records: "/assets/part-b/audio/elias-records.mp3",
  map: "/assets/part-b/audio/elias-map.mp3",
  power: "/assets/part-b/audio/elias-power.mp3",
  restored: "/assets/part-b/audio/elias-restored.mp3",
  incident: "/assets/part-b/audio/elias-incident.mp3",
  revelation: "/assets/part-b/audio/elias-revelation.mp3",
  farewell: "/assets/part-b/audio/elias-farewell.mp3",
  final: "/assets/part-b/audio/elias-final.mp3",
};

const musicPaths: Record<MusicTrack, string> = {
  theme: "/assets/shared/audio/sublevel-theme.mp3",
  resolution: "/assets/shared/audio/sublevel-resolution.mp3",
};

export class PartAAudio {
  private ctx?: AudioContext;
  private master?: GainNode;
  private bed?: GainNode;
  private musicBus?: GainNode;
  private hiss?: GainNode;
  private rumble?: GainNode;
  private noise?: AudioBuffer;
  private active = false;
  private voice?: AudioBufferSourceNode;
  private voiceResolve?: (playedToEnd: boolean) => void;
  private generation = 0;
  private musicGeneration = 0;
  private musicSource?: AudioBufferSourceNode;
  private musicGain?: GainNode;
  private musicName?: MusicTrack;
  private desiredMusic: MusicTrack = "theme";
  private musicBuffers = new Map<MusicTrack, AudioBuffer>();
  private played = new Set<Voice>();
  private pulses = new Set<AudioScheduledSourceNode>();
  private abort = new AbortController();
  private scene = "";
  private staticLevel = 0;
  private beat?: ReturnType<typeof setInterval>;

  get isActive() { return this.active; }

  enable() {
    try {
      if (!this.ctx) {
        const ctx = new AudioContext();
        this.ctx = ctx;
        this.master = ctx.createGain();
        this.master.connect(ctx.destination);
        this.bed = ctx.createGain();
        this.bed.connect(this.master);
        this.musicBus = ctx.createGain();
        this.musicBus.gain.value = 1;
        this.musicBus.connect(this.master);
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
      this.master!.gain.setTargetAtTime(.8, this.ctx!.currentTime, .025);
      this.bed!.gain.setTargetAtTime(1, this.ctx!.currentTime, .06);
      this.mix();
      this.rhythm();
      const context = this.ctx;
      void context.resume().then(() => this.playMusic(this.desiredMusic)).catch(() => { if (this.ctx === context) this.mute(); });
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

  // Short envelopes are scheduled on the shared audio clock and cancelled by reset.
  effect(hz: number, level: number, duration: number, delay = 0, cutoff = 1200, type: OscillatorType = "sine") {
    if (!this.active || !this.ctx || !this.noise || !this.bed) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002, level), t + .018);
    gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
    const filter = ctx.createBiquadFilter();
    filter.frequency.value = cutoff;
    const source: OscillatorNode | AudioBufferSourceNode = hz ? ctx.createOscillator() : ctx.createBufferSource();
    if (source instanceof OscillatorNode) { source.frequency.value = hz; source.type = type; }
    else { source.buffer = this.noise; source.loop = true; }
    source.connect(filter).connect(gain).connect(this.bed);
    this.pulses.add(source);
    source.onended = () => { this.pulses.delete(source); source.disconnect(); filter.disconnect(); gain.disconnect(); };
    source.start(t);
    source.stop(t + duration);
  }

  sweep(startHz: number, endHz: number, level: number, duration: number, type: OscillatorType = "triangle") {
    if (!this.active || !this.ctx || !this.bed) return;
    const ctx = this.ctx;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(startHz, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endHz), ctx.currentTime + duration);
    gain.gain.setValueAtTime(Math.max(.0001, level), ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + duration);
    oscillator.connect(gain).connect(this.bed);
    this.pulses.add(oscillator);
    oscillator.onended = () => { this.pulses.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }

  scrape() { this.effect(0, .24, 1.2, 0, 950); this.effect(187, .024, .9); }

  setScene(scene: string) {
    if (this.scene === scene) return;
    this.scene = scene;
    this.mix();
    this.rhythm();
    if (["boarding", "receiver-ready", "return-door", "archive-door"].includes(scene)) this.scrape();
    if (scene === "failure") {
      this.effect(0, .3, .22, 0, 4200);
      this.effect(0, .22, .16, .28, 2800);
    }
    if (scene === "stopped") { this.effect(57, .25, .65); this.effect(0, .3, .38, 0, 540); }
    if (["collected", "map", "circuit", "access"].includes(scene)) { this.effect(660, .065, .16); this.effect(990, .045, .26, .12); }
    if (["descending", "corridor", "threshold", "junction", "encounter", "fleeing", "safe", "records", "aux-room", "archive-room", "archive-corridor", "return-corridor", "elevator-inside", "recovery"].includes(scene)) {
      this.effect(0, .025, .18, 0, 1800);
    }
  }

  static(amount: number) { this.staticLevel = Math.max(0, Math.min(1, amount)); this.mix(); }

  private mix() {
    if (!this.active || !this.ctx) return;
    const t = this.ctx.currentTime;
    this.hiss?.gain.setTargetAtTime(this.staticLevel * .12, t, .035);
    this.rumble?.gain.setTargetAtTime(["descending", "elevator-inside", "recovery"].includes(this.scene) ? .14 : ["corridor", "encounter", "fleeing"].includes(this.scene) ? .045 : .002, t, .15);
  }

  private rhythm() {
    clearInterval(this.beat);
    if (!this.active) return;
    const close = this.scene === "encounter" || this.scene === "fleeing";
    const corridor = close || ["threshold", "junction", "safe", "corridor", "archive-corridor", "return-corridor"].includes(this.scene);
    let count = 0;
    this.beat = setInterval(() => {
      if (close) {
        const volume = Math.min(.18, .07 + count * .018);
        this.effect(53, volume, .2);
        this.effect(62, volume * .6, .16, .22);
      }
      if (corridor) this.effect(0, close ? .24 : .1, .32, .4, 240);
      if (count++ % 4 === 0) this.effect(293, .009, 1.8);
    }, close ? 850 : corridor ? 2200 : 4200);
  }

  private async loadMusic(track: MusicTrack) {
    if (this.musicBuffers.has(track)) return this.musicBuffers.get(track)!;
    const context = this.ctx;
    if (!context) return undefined;
    try {
      const response = await fetch(musicPaths[track], { signal: AbortSignal.any([this.abort.signal, AbortSignal.timeout(3000)]) });
      if (!response.ok) throw new Error("Use procedural score");
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      this.musicBuffers.set(track, buffer);
      return buffer;
    } catch {
      if (this.ctx !== context) return undefined;
      const buffer = this.composeScore(context, track);
      this.musicBuffers.set(track, buffer);
      return buffer;
    }
  }

  // A seamless 32-second score: four sustained chords and a recurring motif.
  private composeScore(context: AudioContext, track: MusicTrack) {
    const rate = 22050;
    const buffer = context.createBuffer(2, rate * 32, rate);
    const chords = track === "theme"
      ? [[38, 45, 53, 64], [34, 41, 50, 57], [31, 38, 46, 57], [33, 40, 50, 55]]
      : [[41, 48, 57, 64], [36, 43, 52, 60], [38, 45, 53, 60], [34, 41, 50, 57]];
    const motif = track === "theme" ? [74, 69, 65, 64, 74, 77, 69, 65] : [72, 76, 79, 76, 74, 77, 81, 79];
    const hz = (note: number) => 440 * Math.pow(2, (note - 69) / 12);
    for (let channel = 0; channel < 2; channel++) {
      const samples = buffer.getChannelData(channel);
      for (let i = 0; i < samples.length; i++) {
        const t = i / rate;
        let value = 0;
        for (let chord = 0; chord < 4; chord++) {
          const age = (t - chord * 8 + 32) % 32;
          if (age >= 10) continue;
          const envelope = Math.min(1, age / 2, (10 - age) / 2);
          for (const note of chords[chord]) {
            const frequency = hz(note);
            // Integer loop cycles keep the buffer boundary continuous.
            const cycles = Math.round(frequency * 32) + channel;
            value += .065 * envelope * (Math.sin(2 * Math.PI * cycles * t / 32) + .15 * Math.sin(4 * Math.PI * cycles * t / 32));
          }
        }
        for (let n = 0; n < 8; n++) {
          const age = (t - n * 4 - channel * .045 + 32) % 32;
          if (age < 5) value += .13 * Math.min(1, age / .02) * Math.exp(-age * 1.2) * Math.sin(2 * Math.PI * hz(motif[n]) * age);
        }
        samples[i] = value;
      }
    }
    return buffer;
  }

  async playMusic(track: MusicTrack) {
    this.desiredMusic = track;
    if (!this.active || !this.ctx || !this.master || !this.musicBus || this.musicName === track) return;
    const token = ++this.musicGeneration;
    const buffer = await this.loadMusic(track);
    if (!buffer || !this.active || !this.ctx || !this.master || !this.musicBus || token !== this.musicGeneration) return;
    const ctx = this.ctx;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(this.voiceResolve ? .07 : track === "theme" ? .2 : .23, ctx.currentTime + 1.2);
    source.connect(gain).connect(this.musicBus);
    source.start();
    const oldSource = this.musicSource;
    const oldGain = this.musicGain;
    if (oldGain) {
      oldGain.gain.cancelScheduledValues(ctx.currentTime);
      oldGain.gain.setValueAtTime(Math.max(.0001, oldGain.gain.value), ctx.currentTime);
      oldGain.gain.linearRampToValueAtTime(.0001, ctx.currentTime + 1.2);
      window.setTimeout(() => { try { oldSource?.stop(); } catch { /* The track may have ended. */ } oldGain.disconnect(); }, 1300);
    }
    this.musicSource = source;
    this.musicGain = gain;
    this.musicName = track;
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (this.musicSource === source) { this.musicSource = undefined; this.musicGain = undefined; this.musicName = undefined; }
    };
  }

  async speak(id: EliasClip, options: SpeechOptions = {}): Promise<boolean> {
    if (this.played.has(id)) return false;
    this.played.add(id);
    if (!this.active || !this.ctx || !this.master || !this.bed) { this.played.delete(id); return false; }
    this.cancelVoice();
    const generation = this.generation;
    const ctx = this.ctx;
    try {
      const response = await fetch(clipPaths[id], { signal: AbortSignal.any([this.abort.signal, AbortSignal.timeout(3000)]) });
      if (!response.ok) throw new Error("Recording unavailable");
      const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (this.generation !== generation || !this.active || this.ctx !== ctx) return false;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const highpass = ctx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.value = options.radio ? 150 : 75;
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = options.radio ? "bandpass" : "lowpass";
      lowpass.frequency.setValueAtTime(options.radio ? 3000 : 8500, ctx.currentTime);
      lowpass.Q.value = options.radio ? .65 : .0001;
      if (options.clearOverTime) lowpass.frequency.linearRampToValueAtTime(7600, ctx.currentTime + Math.min(buffer.duration, 9));
      const voiceGain = ctx.createGain();
      voiceGain.gain.value = 1;
      source.connect(highpass).connect(lowpass).connect(voiceGain).connect(this.master);
      this.bed.gain.cancelScheduledValues(ctx.currentTime);
      this.bed.gain.setTargetAtTime(.24, ctx.currentTime, .06);
      if (this.musicGain) {
        this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
        this.musicGain.gain.setTargetAtTime(.07, ctx.currentTime, .08);
      }
      if (options.radio) this.effect(0, .14, .07, 0, 4200);
      this.voice = source;
      return await new Promise<boolean>(resolve => {
        let settled = false;
        const finish = (playedToEnd = true) => {
          if (settled) return;
          settled = true;
          source.disconnect(); highpass.disconnect(); lowpass.disconnect(); voiceGain.disconnect();
          if (this.voice === source) {
            this.voice = undefined;
            this.voiceResolve = undefined;
            this.restoreMix();
          }
          resolve(playedToEnd);
        };
        this.voiceResolve = finish;
        source.onended = () => finish(true);
        source.start(ctx.currentTime + (options.radio ? .045 : 0));
      });
    } catch {
      if (this.generation !== generation || !this.active) return false;
      return this.speakLocally(lines[id]);
    }
  }

  private speakLocally(text: string): Promise<boolean> {
    if (!("speechSynthesis" in window) || !this.ctx) return Promise.resolve(false);
    // Local voices avoid sending dialogue to a browser speech service.
    const voices = window.speechSynthesis.getVoices().filter(v => v.localService && /^en\b/i.test(v.lang));
    const voice = voices.find(v => /David|Mark|George|Daniel/i.test(v.name)) ?? voices[0];
    if (!voice) return Promise.resolve(false);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.rate = .9;
    utterance.pitch = .85;
    this.bed?.gain.setTargetAtTime(.24, this.ctx.currentTime, .06);
    this.musicGain?.gain.setTargetAtTime(.07, this.ctx.currentTime, .08);
    return new Promise(resolve => {
      let settled = false;
      const finish = (complete: boolean) => {
        if (settled) return;
        settled = true;
        this.voiceResolve = undefined;
        this.restoreMix();
        resolve(complete);
      };
      this.voiceResolve = finish;
      utterance.onend = () => finish(true);
      utterance.onerror = () => finish(false);
      window.speechSynthesis.speak(utterance);
    });
  }

  private restoreMix() {
    if (!this.active || !this.ctx || !this.bed) return;
    this.bed.gain.setTargetAtTime(1, this.ctx.currentTime, .18);
    if (this.musicGain) this.musicGain.gain.setTargetAtTime(this.musicName === "resolution" ? .23 : .2, this.ctx.currentTime, .2);
  }

  private cancelVoice() {
    this.generation++;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    const voice = this.voice;
    this.voice = undefined;
    try { voice?.stop(); } catch { /* It may already have ended. */ }
    const finish = this.voiceResolve;
    this.voiceResolve = undefined;
    finish?.(false);
    this.restoreMix();
  }

  stopSpeech() { this.cancelVoice(); }

  mute() {
    this.active = false;
    this.musicGeneration++;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, .01);
    this.cancelVoice();
    clearInterval(this.beat);
    for (const pulse of this.pulses) { try { pulse.stop(); } catch { /* Already stopped. */ } }
    this.pulses.clear();
    if (this.ctx) void this.ctx.suspend().catch(() => {});
  }

  reset() {
    this.mute();
    this.abort.abort();
    this.abort = new AbortController();
    try { this.musicSource?.stop(); } catch { /* The track may have ended. */ }
    this.musicSource?.disconnect();
    this.musicGain?.disconnect();
    if (this.ctx) void this.ctx.close().catch(() => {});
    this.ctx = undefined;
    this.master = this.bed = this.musicBus = this.hiss = this.rumble = undefined;
    this.voice = undefined;
    this.voiceResolve = undefined;
    this.musicSource = undefined;
    this.musicGain = undefined;
    this.musicName = undefined;
    this.desiredMusic = "theme";
    this.musicBuffers.clear();
    this.noise = undefined;
    this.scene = "";
    this.staticLevel = 0;
    this.played.clear();
  }
}

export const AudioSession = createContext<PartAAudio | null>(null);
export const usePartAAudio = () => useContext(AudioSession);
