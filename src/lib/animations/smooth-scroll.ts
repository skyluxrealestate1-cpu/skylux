import type Lenis from "lenis";

export interface SmoothScrollConfig {
  duration?: number;
  easing?: (t: number) => number;
  orientation?: "vertical" | "horizontal";
  gestureOrientation?: "vertical" | "horizontal" | "both";
  smoothWheel?: boolean;
  touchMultiplier?: number;
  infinite?: boolean;
  syncTouch?: boolean;
}

/**
 * Calibrated Lenis Options for ENTERPRISE CRM
 * Provides responsive, cinematic inertia without disconnection from user input.
 */
export const DEFAULT_LENIS_CONFIG: SmoothScrollConfig = {
  duration: 1.2,
  // Custom exponential ease-out curve for natural deceleration
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: "vertical",
  gestureOrientation: "vertical",
  smoothWheel: true,
  touchMultiplier: 1.5,
  infinite: false,
  syncTouch: false, // Preserves natural native mobile touch inertia
};

let activeLenisInstance: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null) {
  activeLenisInstance = instance;
}

export function getLenisInstance(): Lenis | null {
  return activeLenisInstance;
}

/**
 * Helper to programmatically scroll with Lenis or fallback to native
 */
export function scrollToTarget(
  target: string | HTMLElement | number,
  options?: { offset?: number; immediate?: boolean; duration?: number }
) {
  if (activeLenisInstance) {
    activeLenisInstance.scrollTo(target, options);
  } else if (typeof window !== "undefined") {
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: options?.immediate ? "auto" : "smooth" });
    } else if (typeof target === "string") {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: options?.immediate ? "auto" : "smooth" });
    } else if (target instanceof HTMLElement) {
      target.scrollIntoView({ behavior: options?.immediate ? "auto" : "smooth" });
    }
  }
}
