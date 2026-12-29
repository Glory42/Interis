import { storyActLevel, type StoryAct } from "./story-act";
import { audioContextCtor, makeNoiseBuffer, makeReverb } from "./story-audio-buffers";
import {
  WRAP_GROOVES,
  resolveWrapMusicTheme,
  wrapScaleMidi,
} from "./story-audio-themes";

export type StoryAudioEngine = {
  start: (act: StoryAct) => void;
  setAct: (act: StoryAct) => void;
  setMuted: (muted: boolean) => void;
  suspend: () => void;
  resume: () => void;
  stop: () => void;
};

type StoryAudioOptions = {
  personaId?: string | null;
};

type Voice = {
  gain: GainNode;
  stop: (fadeSeconds: number) => void;
};

const MASTER_VOLUME = 0.72;
const ATTACK_SECONDS = 0.8;
const FADE_IN_SECONDS = 1.15;
const CROSSFADE_SECONDS = 1.6;
const MUTE_SECONDS = 0.35;
const LOOKAHEAD_MS = 60;
const SCHEDULE_AHEAD_SECONDS = 0.28;

const midiToHz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export const createStoryAudioEngine = (
  options: StoryAudioOptions = {},
): StoryAudioEngine | null => {
  const Ctor = audioContextCtor();
  if (!Ctor) return null;

  let context: AudioContext;
  try {
    context = new Ctor();
  } catch {
    return null;
  }

  const theme = resolveWrapMusicTheme(options.personaId);

  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  let musicOut: AudioNode = master;
  if (typeof context.createDynamicsCompressor === "function") {
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 14;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.01;
    compressor.release.value = 0.25;
    compressor.connect(master);
    musicOut = compressor;
  }

  const convolver = makeReverb(context);
  if (convolver) {
    const wet = context.createGain();
    wet.gain.value = 0.28;
    convolver.connect(wet);
    wet.connect(musicOut);
  }

  const noiseBuffer = makeNoiseBuffer(context);

  const rampTo = (param: AudioParam, value: number, seconds: number) => {
    const now = context.currentTime;
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(value, now + seconds);
  };

  const timers = new Set<ReturnType<typeof setTimeout>>();
  const schedule = (fn: () => void, ms: number) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      fn();
    }, ms);
    timers.add(timer);
    return timer;
  };

  let started = false;
  let stopped = false;
  let muted = false;
  let active: Voice | null = null;
  let activeAct: StoryAct | null = null;

  const playOsc = (
    target: AudioNode,
    wave: OscillatorType,
    frequency: number,
    when: number,
    duration: number,
    volume: number,
    optionsForOsc: { attack?: number; releaseAt?: number; detune?: number; endFreq?: number } = {},
  ) => {
    const osc = context.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(frequency, when);
    if (optionsForOsc.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, optionsForOsc.endFreq), when + duration);
    }
    osc.detune.value = optionsForOsc.detune ?? 0;
    const gain = context.createGain();
    const attack = optionsForOsc.attack ?? 0.012;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(volume, when + attack);
    const holdUntil = optionsForOsc.releaseAt ?? when + duration * 0.55;
    gain.gain.setValueAtTime(volume, Math.max(when + attack + 0.01, holdUntil));
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(gain);
    gain.connect(target);
    osc.start(when);
    osc.stop(when + duration + 0.05);
  };

  const playNoise = (
    target: AudioNode,
    when: number,
    duration: number,
    volume: number,
    filter: { type: BiquadFilterType; frequency: number; q?: number },
  ) => {
    if (!noiseBuffer || typeof context.createBufferSource !== "function") return;
    const source = context.createBufferSource();
    source.buffer = noiseBuffer;
    const biquad = context.createBiquadFilter();
    biquad.type = filter.type;
    biquad.frequency.value = filter.frequency;
    biquad.Q.value = filter.q ?? 0.7;
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    source.connect(biquad);
    biquad.connect(gain);
    gain.connect(target);
    source.start(when);
    source.stop(when + duration + 0.02);
  };

  const makeVoice = (act: StoryAct): Voice => {
    const level = storyActLevel[act];
    const voiceGain = context.createGain();
    voiceGain.gain.value = 0;
    voiceGain.connect(musicOut);
    if (convolver) {
      const send = context.createGain();
      send.gain.value = 0.34;
      voiceGain.connect(send);
      send.connect(convolver);
    }

    const padFilter = context.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = theme.padCutoff;
    padFilter.Q.value = 0.5;
    padFilter.connect(voiceGain);

    const stepSeconds = 60 / theme.bpm / 4;
    const barSeconds = stepSeconds * 16;
    const groove = WRAP_GROOVES[theme.groove];
    const chordOffsets = theme.seventh ? [0, 2, 4, 6] : [0, 2, 4];
    const percBoost = level >= 3 ? 1.18 : 1;
    let step = 0;
    let nextStepTime = context.currentTime + 0.08;

    const scheduleStep = (index: number, when: number) => {
      const stepInBar = index % 16;
      const bar = Math.floor(index / 16) % theme.progression.length;
      const chordRoot = theme.progression[bar] ?? 0;

      if (stepInBar === 0) {
        const chord = chordOffsets.map((offset) => wrapScaleMidi(theme, chordRoot + offset));
        const volume = level === 0 ? 0.012 : 0.017;
        for (const note of chord) {
          for (const detune of [-5, 5]) {
            playOsc(padFilter, theme.padWave, midiToHz(note), when, barSeconds + 0.7, volume, {
              attack: 0.42,
              releaseAt: when + barSeconds * 0.72,
              detune,
            });
          }
        }
      }

      if (stepInBar % 2 === 0) {
        const eighth = index / 2;
        if (level === 0) {
          if (stepInBar % 4 === 0) {
            const midi = wrapScaleMidi(theme, chordRoot + 4);
            playOsc(voiceGain, theme.pluckWave, midiToHz(midi), when, 0.7, 0.035, {
              attack: 0.01,
              releaseAt: when + 0.08,
            });
          }
          return;
        }

        const arpOffset = theme.arp[eighth % theme.arp.length] ?? 0;
        const arpMidi = wrapScaleMidi(theme, chordRoot + arpOffset);
        playOsc(voiceGain, theme.pluckWave, midiToHz(arpMidi), when, 0.44, level >= 2 ? 0.05 : 0.036, {
          attack: 0.008,
          releaseAt: when + 0.04,
        });

        const bassOffset = theme.bass[eighth % theme.bass.length];
        if (bassOffset !== null && bassOffset !== undefined) {
          const bassRoot = wrapScaleMidi(theme, chordRoot) - 24;
          playOsc(voiceGain, theme.bassWave, midiToHz(bassRoot + bassOffset), when, stepSeconds * 2.6, level >= 2 ? 0.1 : 0.075, {
            attack: 0.012,
            releaseAt: when + stepSeconds * 0.6,
          });
        }

        if (level >= 2) {
          const melodyNote = theme.melody[eighth % theme.melody.length];
          if (melodyNote !== null && melodyNote !== undefined) {
            const melodyMidi = wrapScaleMidi(theme, melodyNote);
            const leadVolume = (level >= 3 ? 0.048 : 0.042) * (theme.leadWave === "square" ? 0.62 : 1);
            playOsc(voiceGain, theme.leadWave, midiToHz(melodyMidi), when, stepSeconds * 3.1, leadVolume, {
              attack: 0.02,
              releaseAt: when + stepSeconds * 1.8,
            });
          }
        }
      }

      if (groove.hat[stepInBar] === "x") {
        const hatVolume = (theme.groove === "brush" || theme.groove === "soft" ? 0.016 : 0.026) * percBoost;
        playNoise(voiceGain, when, 0.055, hatVolume, { type: "highpass", frequency: 6800 });
      }
      if (level >= 2 && groove.kick[stepInBar] === "x") {
        playOsc(voiceGain, "sine", midiToHz(41), when, 0.2, 0.17 * percBoost, {
          attack: 0.004,
          releaseAt: when + 0.03,
          endFreq: midiToHz(29),
        });
      }
      if (level >= 2 && groove.clap[stepInBar] === "x") {
        playNoise(voiceGain, when, 0.12, 0.055 * percBoost, {
          type: "bandpass",
          frequency: 1450,
          q: 0.9,
        });
      }
      if (level >= 3 && stepInBar % 4 === 0) {
        const bellOffset = chordOffsets[stepInBar % chordOffsets.length] ?? 0;
        const bellMidi = wrapScaleMidi(theme, chordRoot + bellOffset) + 24;
        playOsc(voiceGain, "sine", midiToHz(bellMidi), when, 0.9, 0.026, {
          attack: 0.006,
          releaseAt: when + 0.05,
        });
      }
    };

    const pump = () => {
      const horizon = context.currentTime + SCHEDULE_AHEAD_SECONDS;
      let guard = 0;
      while (nextStepTime < horizon && guard < 16) {
        scheduleStep(step, nextStepTime);
        nextStepTime += stepSeconds;
        step = (step + 1) % 64;
        guard += 1;
      }
    };

    pump();
    const interval = setInterval(pump, LOOKAHEAD_MS);
    let voiceStopped = false;

    return {
      gain: voiceGain,
      stop: (fadeSeconds) => {
        if (voiceStopped) return;
        voiceStopped = true;
        clearInterval(interval);
        rampTo(voiceGain.gain, 0, fadeSeconds);
        schedule(() => {
          try {
            voiceGain.disconnect();
          } catch {
            // Already disconnected.
          }
        }, fadeSeconds * 1000 + 100);
      },
    };
  };

  const play = (act: StoryAct) => {
    if (stopped) return;
    const next = makeVoice(act);
    next.gain.gain.setValueAtTime(0, context.currentTime);
    next.gain.gain.linearRampToValueAtTime(1, context.currentTime + FADE_IN_SECONDS);
    if (active) {
      const previous = active;
      previous.stop(CROSSFADE_SECONDS);
    }
    active = next;
    activeAct = act;
  };

  return {
    start: (act) => {
      if (stopped) return;
      void context.resume().catch(() => undefined);
      if (started) {
        if (activeAct !== act) play(act);
        return;
      }
      started = true;
      rampTo(master.gain, muted ? 0 : MASTER_VOLUME, ATTACK_SECONDS);
      play(act);
    },
    setAct: (act) => {
      if (stopped || !started || activeAct === act) return;
      play(act);
    },
    setMuted: (nextMuted) => {
      muted = nextMuted;
      if (stopped || !started) return;
      rampTo(master.gain, muted ? 0 : MASTER_VOLUME, MUTE_SECONDS);
    },
    suspend: () => {
      if (stopped || context.state !== "running") return;
      void context.suspend().catch(() => undefined);
    },
    resume: () => {
      if (stopped) return;
      void context.resume().catch(() => undefined);
    },
    stop: () => {
      if (stopped) return;
      stopped = true;
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      rampTo(master.gain, 0, MUTE_SECONDS);
      active?.stop(0.45);
      active = null;
      schedule(() => {
        void context.close().catch(() => undefined);
      }, MUTE_SECONDS * 1000 + 100);
    },
  };
};
