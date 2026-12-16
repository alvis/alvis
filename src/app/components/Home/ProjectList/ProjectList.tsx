'use client';

import { useRef } from 'react';

import { useLinkedProjectReveal } from '../useLinkedProjectReveal';

import type { FC, PropsWithChildren } from 'react';

export type ProjectListProps = PropsWithChildren;

/**
 * Keep project disclosures anchor-aware: a link to a project opens it.
 * @param props server-rendered project disclosures
 * @param props.children project details
 * @returns anchor-aware project list
 */
export const ProjectList: FC<ProjectListProps> = ({ children }) => {
  const list = useRef<HTMLDivElement>(null);
  useLinkedProjectReveal(list);

  return <div ref={list}>{children}</div>;
};
