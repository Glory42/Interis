type AudioContextCtor = new () => AudioContext;

export const audioContextCtor = (): AudioContextCtor | null => {
  if (typeof window === "undefined") return null;
  const candidate =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
  return candidate ?? null;
};

export const makeNoiseBuffer = (context: AudioContext): AudioBuffer | null => {
  if (typeof context.createBuffer !== "function") return null;
  const length = Math.max(1, Math.floor(context.sampleRate * 0.5));
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    data[index] = Math.random() * 2 - 1;
  }
  return buffer;
};

export const makeReverb = (context: AudioContext): ConvolverNode | null => {
  if (typeof context.createConvolver !== "function" || typeof context.createBuffer !== "function") {
    return null;
  }
  const rate = context.sampleRate || 44100;
  const length = Math.max(1, Math.floor(rate * 1.7));
  const impulse = context.createBuffer(1, length, rate);
  const data = impulse.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    const decay = (1 - index / length) ** 2.6;
    data[index] = (Math.random() * 2 - 1) * decay;
  }
  const convolver = context.createConvolver();
  convolver.buffer = impulse;
  return convolver;
};
