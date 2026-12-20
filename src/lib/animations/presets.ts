import { Variants } from "framer-motion";
import { EASINGS, DURATIONS } from "./constants";

export const fadeInUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATIONS.medium,
      ease: EASINGS.easeOutExpo,
    },
  },
};

export const fadeInScaleVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.94,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATIONS.medium,
      ease: EASINGS.easeOutExpo,
    },
  },
};

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

export const staggerFastVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.02,
    },
  },
};

export const slideFromLeftVariants = (isRtl: boolean): Variants => ({
  hidden: {
    opacity: 0,
    x: isRtl ? 50 : -50,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: DURATIONS.medium,
      ease: EASINGS.easeOutExpo,
    },
  },
});

export const slideFromRightVariants = (isRtl: boolean): Variants => ({
  hidden: {
    opacity: 0,
    x: isRtl ? -50 : 50,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: DURATIONS.medium,
      ease: EASINGS.easeOutExpo,
    },
  },
});
