/**
 * Premium Animation Constants & Timing Tokens
 */

export const EASINGS = {
  // Smooth deceleration for standard entrances
  easeOutCubic: [0.215, 0.61, 0.355, 1] as const,
  // High-agency dramatic curve
  easeOutExpo: [0.16, 1, 0.3, 1] as const,
  // Subtle bouncy spring for micro-interactions
  springGentle: { type: "spring", stiffness: 180, damping: 22 } as const,
  springSnappy: { type: "spring", stiffness: 280, damping: 26 } as const,
  // GSAP strings
  gsapEaseOut: "power3.out",
  gsapEaseExpo: "expo.out",
  gsapEaseSmooth: "power2.out",
} as const;

export const DURATIONS = {
  instant: 0.25,
  fast: 0.45,
  normal: 0.8,
  medium: 1.1,
  slow: 1.4,
  cinematic: 1.8,
} as const;

export const STAGGER = {
  tight: 0.08,
  normal: 0.14,
  relaxed: 0.2,
  cards: 0.15,
} as const;

/**
 * Calculates direction-aware horizontal offsets based on RTL / LTR document flow.
 * In RTL (Arabic), positive offset moves from right, negative moves from left.
 */
export function getRtlOffsetX(offset: number, isRtl: boolean): number {
  return isRtl ? -offset : offset;
}
