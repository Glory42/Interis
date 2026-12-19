import { useEffect } from "react";
import { getThemeFaviconHref } from "@/features/theme/theme-registry";
import { useActiveThemeId } from "@/features/theme/useIsRedRoomTheme";

const NULL_LOG_THEME_ID = "null-log";
const GLITCH_CYCLE_MS = 2800;
const GLITCH_FRAME_MS = 55;
const FAVICON_SIZE = 32;

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type GlitchFrameSpec = {
  dx: number;
  dy: number;
  skewX: number;
  split: number;
};

const GLITCH_FRAMES: GlitchFrameSpec[] = [
  { dx: -0.8, dy: 0, skewX: -0.045, split: 1.1 },
  { dx: 0.8, dy: 0.5, skewX: 0.035, split: -1.1 },
  { dx: -0.5, dy: -0.4, skewX: 0.025, split: 0.8 },
  { dx: 0.3, dy: 0, skewX: -0.02, split: 0.5 },
];

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Theme favicon could not be loaded"));
    image.src = src;
  });

const tintImageData = (source: ImageData, rgb: readonly [number, number, number]): HTMLCanvasElement => {
  const canvas = document.createElement("canvas");
  canvas.width = FAVICON_SIZE;
  canvas.height = FAVICON_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const tinted = context.createImageData(FAVICON_SIZE, FAVICON_SIZE);
  for (let index = 0; index < source.data.length; index += 4) {
    tinted.data[index] = rgb[0];
    tinted.data[index + 1] = rgb[1];
    tinted.data[index + 2] = rgb[2];
    tinted.data[index + 3] = source.data[index + 3] ?? 0;
  }
  context.putImageData(tinted, 0, 0);
  return canvas;
};

// Chromium only updates favicons when href changes, so pre-render a few glitch frames
// to PNG data URLs and swap them briefly instead of animating the SVG itself.
const buildGlitchFrames = async (normalHref: string): Promise<string[]> => {
  if (typeof document === "undefined" || typeof Image === "undefined") return [];
  const image = await loadImage(normalHref);
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = FAVICON_SIZE;
  baseCanvas.height = FAVICON_SIZE;
  const baseContext = baseCanvas.getContext("2d");
  if (!baseContext) return [];
  baseContext.drawImage(image, 0, 0, FAVICON_SIZE, FAVICON_SIZE);
  const baseData = baseContext.getImageData(0, 0, FAVICON_SIZE, FAVICON_SIZE);
  const cyanLayer = tintImageData(baseData, [0, 207, 255]);
  const greenLayer = tintImageData(baseData, [0, 255, 136]);

  const frames: string[] = [];
  for (const spec of GLITCH_FRAMES) {
    const frameCanvas = document.createElement("canvas");
    frameCanvas.width = FAVICON_SIZE;
    frameCanvas.height = FAVICON_SIZE;
    const context = frameCanvas.getContext("2d");
    if (!context) continue;

    context.globalAlpha = 0.6;
    context.drawImage(cyanLayer, -spec.split, 0);
    context.globalAlpha = 0.55;
    context.drawImage(greenLayer, spec.split, 0);
    context.globalAlpha = 1;
    context.save();
    context.translate(FAVICON_SIZE / 2 + spec.dx, FAVICON_SIZE / 2 + spec.dy);
    context.transform(1, 0, spec.skewX, 1, 0, 0);
    context.drawImage(greenLayer, -FAVICON_SIZE / 2, -FAVICON_SIZE / 2);
    context.restore();
    frames.push(frameCanvas.toDataURL("image/png"));
  }

  return frames;
};

// Keeps the browser-tab favicon on the active theme's ghost (and lets NULL://LOG glitch).
export const useThemeFavicon = (): void => {
  const themeId = useActiveThemeId();

  useEffect(() => {
    if (typeof document === "undefined") return;
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) return;
    const href = getThemeFaviconHref(themeId);
    link.setAttribute("href", href);

    if (themeId !== NULL_LOG_THEME_ID || prefersReducedMotion()) return;

    let isCancelled = false;
    let nextBurstTimer: number | undefined;
    let frameTimer: number | undefined;
    let frames: string[] = [];

    const scheduleBurst = (delay: number) => {
      nextBurstTimer = window.setTimeout(playBurst, delay);
    };

    const playBurst = () => {
      if (isCancelled) return;
      if (frames.length === 0) {
        scheduleBurst(GLITCH_CYCLE_MS);
        return;
      }

      let frameIndex = 0;
      const step = () => {
        if (isCancelled) return;
        const frame = frames[frameIndex];
        if (!frame) {
          link.setAttribute("href", href);
          scheduleBurst(GLITCH_CYCLE_MS - frames.length * GLITCH_FRAME_MS);
          return;
        }
        link.setAttribute("href", frame);
        frameIndex += 1;
        frameTimer = window.setTimeout(step, GLITCH_FRAME_MS);
      };
      step();
    };

    void buildGlitchFrames(href)
      .then((builtFrames) => {
        if (isCancelled) return;
        frames = builtFrames;
        scheduleBurst(GLITCH_CYCLE_MS - builtFrames.length * GLITCH_FRAME_MS);
      })
      .catch(() => {
        // Keep the static theme icon if the frames cannot be rasterized.
      });

    return () => {
      isCancelled = true;
      if (nextBurstTimer !== undefined) window.clearTimeout(nextBurstTimer);
      if (frameTimer !== undefined) window.clearTimeout(frameTimer);
      link.setAttribute("href", href);
    };
  }, [themeId]);
};
