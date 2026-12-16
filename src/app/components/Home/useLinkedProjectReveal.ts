import { useEffect } from 'react';

import type { RefObject } from 'react';

/**
 * A direct link from the bar, the story or another page should reveal
 * the linked project without forcing the other stories closed.
 * @param list container that owns the project disclosures
 */
export function useLinkedProjectReveal(
  list: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    function reveal(): void {
      const project = document.getElementById(window.location.hash.slice(1));
      if (
        project instanceof HTMLDetailsElement &&
        list.current?.contains(project)
      ) {
        project.open = true;
      }
    }
    // A second visit to the current fragment does not fire hashchange.
    function revisit(event: MouseEvent): void {
      const link =
        event.target instanceof Element ? event.target.closest('a') : null;
      if (
        link?.href === window.location.href &&
        !event.defaultPrevented &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.shiftKey &&
        !event.altKey
      ) {
        reveal();
      }
    }
    reveal();
    window.addEventListener('hashchange', reveal);
    document.addEventListener('click', revisit);

    return () => {
      window.removeEventListener('hashchange', reveal);
      document.removeEventListener('click', revisit);
    };
  }, [list]);
}
