'use client';

import { useLayoutEffect } from 'react';

import type { RefObject } from 'react';

/** reveal motion named by an element's `data-reveal` attribute */
export type RevealKind = 'up' | 'word' | 'rule' | 'clip' | 'pop' | 'blur';

const EASE = 'cubic-bezier(.22,1,.36,1)';
const BASE_DURATION_MS = 900;
const LONG_DURATION_MS = 1100;
const RULE_DURATION_MS = 1200;
/** never leave content hidden if the observer never reports */
const FAILSAFE_MS = 1600;
/** stylesheet keyframes that show unarmed targets when scripts load late */
const STYLESHEET_FAILSAFE_ANIMATION = 'reveal-failsafe';
const OBSERVER_OPTIONS: IntersectionObserverInit = {
  threshold: 0.08,
  rootMargin: '0px 0px -5% 0px',
};

const keyframesByKind: Record<RevealKind, Keyframe[]> = {
  up: [
    { opacity: 0, transform: 'translateY(28px)' },
    { opacity: 1, transform: 'none' },
  ],
  word: [
    {
      opacity: 0,
      transform: 'translateY(.55em) rotate(3deg)',
      filter: 'blur(6px)',
    },
    { opacity: 1, transform: 'none', filter: 'blur(0)' },
  ],
  rule: [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
  clip: [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
  pop: [
    { opacity: 0, transform: 'scale(.86)' },
    { opacity: 1, transform: 'none' },
  ],
  blur: [
    { opacity: 0, filter: 'blur(14px)', transform: 'scale(.97)' },
    { opacity: 1, filter: 'blur(0)', transform: 'none' },
  ],
};

const durationByKind: Partial<Record<RevealKind, number>> = {
  rule: RULE_DURATION_MS,
  clip: LONG_DURATION_MS,
};

/**
 * reveals every `[data-reveal]` descendant of `rootRef` as it scrolls into
 * view, using the Web Animations API so React-owned inline styles are never
 * touched; `data-d` adds a delay in milliseconds, elements added later (such
 * as after filtering) are picked up automatically, and it is a no-op under
 * `prefers-reduced-motion`
 * @param rootRef container to scan
 */
export function useReveal(rootRef: RefObject<HTMLElement | null>): void {
  // NOTE: the stylesheet hides unarmed targets in the static HTML; a layout effect arms them before the first client paint
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (
      !root ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    return observeReveals(root);
  }, [rootRef]);
}

/**
 * prepare paused reveal animations for `root` and play each on first sight
 * @param root container to scan
 * @returns cleanup that stops observing and cancels pending animations
 */
function observeReveals(root: HTMLElement): () => void {
  const seen = new WeakSet<Element>();
  const pending = new Map<Element, Animation>();
  // NOTE: flipped once the observer or the failsafe fires
  let observed = false;
  let frozen = false;

  const observer = new IntersectionObserver((entries) => {
    observed = true;
    for (const { isIntersecting, target } of entries) {
      const animation = pending.get(target);
      if (isIntersecting && animation) {
        observer.unobserve(target);
        pending.delete(target);
        animation.onfinish = () => animation.cancel();
        animation.play();
      }
    }
  }, OBSERVER_OPTIONS);

  const scan = (): void =>
    root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((element) => {
      if (seen.has(element)) {
        return;
      }
      seen.add(element);
      // NOTE: arming lifts the stylesheet's pre-hydration hiding, so the paused animation's start frame must already hold it
      if (!frozen && !isShownByStylesheet(element)) {
        pending.set(element, createRevealAnimation(element));
        observer.observe(element);
      }
      element.dataset.revealArmed = '';
    });

  scan();
  const mutations = new MutationObserver(scan);
  mutations.observe(root, { childList: true, subtree: true });
  const failsafe = setTimeout(() => {
    if (!observed) {
      frozen = true;
      pending.forEach((animation) => animation.cancel());
      pending.clear();
    }
  }, FAILSAFE_MS);

  return () => {
    observer.disconnect();
    mutations.disconnect();
    clearTimeout(failsafe);
    pending.forEach((animation) => animation.cancel());
  };
}

/**
 * checks whether the stylesheet failsafe already showed an element, in which
 * case hiding it again for a reveal would flash
 * @param element reveal target
 * @returns true once the failsafe keyframes have finished on the element
 */
function isShownByStylesheet(element: HTMLElement): boolean {
  return element
    .getAnimations()
    .some(
      (animation) =>
        animation instanceof CSSAnimation &&
        animation.animationName === STYLESHEET_FAILSAFE_ANIMATION &&
        animation.playState === 'finished',
    );
}

/**
 * build the paused reveal animation an element's data attributes describe
 * @param element element carrying `data-reveal` and optional `data-d`
 * @returns paused animation holding the hidden start frame
 */
function createRevealAnimation(element: HTMLElement): Animation {
  const kind = toRevealKind(element.dataset.reveal);
  const animation = element.animate(keyframesByKind[kind], {
    duration: durationByKind[kind] ?? BASE_DURATION_MS,
    easing: EASE,
    fill: 'both',
    delay: Number(element.dataset.d ?? 0),
  });
  animation.pause();

  return animation;
}

/**
 * narrow a `data-reveal` attribute value to a known reveal kind
 * @param value raw attribute value
 * @returns the matching kind, or `up` for unknown values
 */
function toRevealKind(value: string | undefined): RevealKind {
  return isRevealKind(value) ? value : 'up';
}

/**
 * check whether a raw attribute value names a reveal kind
 * @param value raw attribute value
 * @returns true when the value is a key of the keyframe table
 */
function isRevealKind(value: string | undefined): value is RevealKind {
  return value !== undefined && Object.hasOwn(keyframesByKind, value);
}
