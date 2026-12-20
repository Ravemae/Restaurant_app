/**
 * Motion tokens aligned with Fibonacci durations and easings
 * from .claude/skills/motion-and-animation/SKILL.md.
 */
export const MOTION = {
  duration: {
    fast: 0.21,
    base: 0.34,
    slow: 0.55,
    scene: 0.89,
  },
  ease: {
    out: "power3.out",
    inOut: "power2.inOut",
    pop: "back.out(1.2)",
  },
  stagger: {
    word: 0.055,
    item: 0.089,
    char: 0.021,
  },
  distance: {
    small: 21,
    large: 34,
  },
} as const
