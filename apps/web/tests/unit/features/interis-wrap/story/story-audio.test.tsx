import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { storyActFor } from "../../../../../src/features/interis-wrap/story/story-act";
import {
  WRAP_MUSIC_THEMES,
  resolveWrapMusicTheme,
} from "../../../../../src/features/interis-wrap/story/story-audio-themes";
import {
  STORY_SOUND_STORAGE_KEY,
  useStoryAudio,
} from "../../../../../src/features/interis-wrap/story/use-story-audio";

class FakeParam {
  value = 0;
  cancelScheduledValues = vi.fn();
  setValueAtTime = vi.fn();
  linearRampToValueAtTime = vi.fn();
  exponentialRampToValueAtTime = vi.fn();
}

class FakeNode {
  connect = vi.fn(() => this);
  disconnect = vi.fn();
}

class FakeGain extends FakeNode {
  gain = new FakeParam();
}

class FakeFilter extends FakeNode {
  type = "lowpass";
  frequency = new FakeParam();
  Q = new FakeParam();
}

class FakeOscillator extends FakeNode {
  type = "sine";
  frequency = new FakeParam();
  detune = new FakeParam();
  start = vi.fn();
  stop = vi.fn();
}

class FakeBufferSource extends FakeNode {
  buffer: unknown = null;
  start = vi.fn();
  stop = vi.fn();
}

class FakeBuffer {
  channels: Float32Array[];
  constructor(channelCount: number, length: number) {
    this.channels = Array.from({ length: channelCount }, () => new Float32Array(length));
  }
  getChannelData(channel: number) {
    return this.channels[channel] ?? this.channels[0]!;
  }
}

class FakeConvolver extends FakeNode {
  buffer: unknown = null;
}

class FakeCompressor extends FakeNode {
  threshold = new FakeParam();
  knee = new FakeParam();
  ratio = new FakeParam();
  attack = new FakeParam();
  release = new FakeParam();
}

class FakeAudioContext {
  state = "running";
  currentTime = 0;
  sampleRate = 44100;
  destination = new FakeNode();
  oscillators: FakeOscillator[] = [];
  noiseSources: FakeBufferSource[] = [];

  createGain = () => new FakeGain();
  createBiquadFilter = () => new FakeFilter();
  createOscillator = () => {
    const oscillator = new FakeOscillator();
    this.oscillators.push(oscillator);
    return oscillator;
  };
  createBufferSource = () => {
    const source = new FakeBufferSource();
    this.noiseSources.push(source);
    return source;
  };
  createBuffer = (channels: number, length: number) => new FakeBuffer(channels, length);
  createConvolver = () => new FakeConvolver();
  createDynamicsCompressor = () => new FakeCompressor();
  resume = vi.fn(async () => undefined);
  suspend = vi.fn(async () => undefined);
  close = vi.fn(async () => undefined);
}

const audioContextKey = "AudioContext" as const;

describe("recap story audio", () => {
  const originalAudioContext = window[audioContextKey];

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    window[audioContextKey] = originalAudioContext;
    window.localStorage.clear();
  });

  it("maps cards to a small set of acts", () => {
    expect(storyActFor("cover")).toBe("open");
    expect(storyActFor("volume")).toBe("volume");
    expect(storyActFor("ranked-titles")).toBe("titles");
    expect(storyActFor("spotlight")).toBe("one");
    expect(storyActFor("genre")).toBe("texture");
    expect(storyActFor("persona")).toBe("verdict");
    expect(storyActFor("end")).toBe("end");
  });

  it("gives every wrap title its own musical theme", () => {
    const personaIds = [
      "time-traveller",
      "completionist",
      "rewatcher",
      "marathoner",
      "curator",
      "critic",
      "romantic",
      "explorer",
      "devotee",
    ] as const;
    const themes = personaIds.map((id) => resolveWrapMusicTheme(id));
    expect(themes.map((theme) => theme.id)).toEqual(personaIds);
    expect(
      new Set(
        themes.map(
          (theme) =>
            `${theme.bpm}-${theme.root}-${theme.groove}-${theme.progression.join(",")}-${theme.melody.join(",")}`,
        ),
      ).size,
    ).toBe(personaIds.length);
    expect(Object.keys(WRAP_MUSIC_THEMES)).toHaveLength(personaIds.length + 1);
    expect(resolveWrapMusicTheme(null).id).toBe("default");
    expect(resolveWrapMusicTheme("not-a-persona").id).toBe("default");
    expect(resolveWrapMusicTheme("toString").id).toBe("default");
  });

  it("defaults to sound on and persists the mute choice", () => {
    const { result } = renderHook(() => useStoryAudio("open"));
    expect(result.current.isMuted).toBe(false);

    act(() => result.current.toggleMuted());
    expect(result.current.isMuted).toBe(true);
    expect(window.localStorage.getItem(STORY_SOUND_STORAGE_KEY)).toBe("off");

    act(() => result.current.toggleMuted());
    expect(result.current.isMuted).toBe(false);
    expect(window.localStorage.getItem(STORY_SOUND_STORAGE_KEY)).toBe("on");
  });

  it("does nothing when Web Audio is unavailable", () => {
    window[audioContextKey] = undefined as unknown as typeof AudioContext;
    const { result, unmount } = renderHook(() => useStoryAudio("open"));

    expect(() => act(() => result.current.start())).not.toThrow();
    expect(() => act(() => result.current.toggleMuted())).not.toThrow();
    expect(() => unmount()).not.toThrow();
  });

  it("starts a layered wrap theme and crossfades to a fuller act", () => {
    vi.useFakeTimers();
    const instances: FakeAudioContext[] = [];
    class TrackingAudioContext extends FakeAudioContext {
      constructor() {
        super();
        instances.push(this);
      }
    }
    window[audioContextKey] = TrackingAudioContext as unknown as typeof AudioContext;

    const { result, rerender, unmount } = renderHook(
      ({
        act,
        personaId,
      }: {
        act: Parameters<typeof useStoryAudio>[0];
        personaId?: string | null;
      }) => useStoryAudio(act, personaId),
      { initialProps: { act: "volume" as const, personaId: "explorer" } },
    );

    act(() => result.current.start());
    expect(instances).toHaveLength(1);
    expect(instances[0]!.oscillators.length).toBeGreaterThan(6);
    expect(instances[0]!.resume).toHaveBeenCalled();

    const before = instances[0]!.oscillators.length;
    act(() => rerender({ act: "verdict", personaId: "explorer" }));
    expect(instances[0]!.oscillators.length).toBeGreaterThan(before);

    act(() => result.current.toggleMuted());
    act(() => unmount());
    act(() => vi.advanceTimersByTime(600));
    expect(instances[0]!.close).toHaveBeenCalled();
  });
});
