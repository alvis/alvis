const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * whether the visitor asked for less motion, read at call time
 * @returns true when animation should be skipped
 */
export function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * join class names, ignoring missing ones
 * @param names class names that may be missing
 * @returns a single class attribute value
 */
export function joinClasses(...names: Array<string | undefined>): string {
  return names.filter(Boolean).join(' ');
}
