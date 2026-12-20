"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let isRegistered = false;

/**
 * Register GSAP plugins safely in browser environment
 */
export function getGSAP() {
  if (typeof window !== "undefined" && !isRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    isRegistered = true;
  }
  return { gsap, ScrollTrigger };
}

/**
 * Safely refreshes all ScrollTriggers after route changes or DOM height modifications
 */
export function refreshScrollTriggers() {
  if (typeof window !== "undefined" && isRegistered) {
    ScrollTrigger.refresh();
  }
}

export { gsap, ScrollTrigger };
