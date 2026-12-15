'use client';

import { useEffect, useRef } from 'react';

import type { PropsWithChildren } from 'react';

/**
 * A direct link from the bar, the story or another page should reveal
 * the linked project without forcing the other stories closed.
 * @param props server-rendered project disclosures
 * @param props.children project details
 * @returns anchor-aware project list
 */
export function ProjectList({
  children,
}: Readonly<PropsWithChildren>): React.JSX.Element {
  const list = useRef<HTMLDivElement>(null);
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
  }, []);

  return <div ref={list}>{children}</div>;
}
