export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  fast: 0.2,
  base: 0.24,
  slow: 0.28,
} as const;

export const STAGGER_STEP = 0.05; // 50ms per item

export const PRESS_SPRING = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 26,
  mass: 0.6,
};

export function staggerItemProps(index: number) {
  return {
    initial: { opacity: 0, y: 10 },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: DURATION.base,
        delay: Math.min(index, 8) * STAGGER_STEP,
        ease: EASE_OUT,
      },
    },
    exit: {
      opacity: 0,
      y: -6,
      transition: {
        duration: DURATION.fast,
        ease: EASE_OUT,
      },
    },
  };
}
