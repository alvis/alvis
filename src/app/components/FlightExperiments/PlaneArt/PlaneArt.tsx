import type { FC } from 'react';

/**
 * the folded paper plane drawing in a 110 by 76 box
 * @returns the plane faces as a group, to embed in any svg
 */
export const PlaneArt: FC = () => (
  <g
    stroke="#203b56"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.55">
    <path d="M4 13 105 6 36 67 29 36Z" fill="#fffcf1" />
    <path d="M4 13 105 6 29 36Z" fill="#ffefd2" />
    <path d="M29 36 105 6 36 67Z" fill="#8194aa" />
    <path d="M36 67 41 41 105 6Z" fill="#203b56" />
    <path d="M41 41 105 6 65 65Z" fill="#fffaf1" />
    <path d="M41 41 63 29 53 53Z" fill="#e39357" stroke="none" />
    <path d="M65 65 105 6 53 53Z" fill="#fff5de" stroke="none" />
    <path d="M41 41 105 6 65 65Z" fill="none" />
    <path d="M8 16 24 14.5 17 24Z" fill="#c5582f" stroke="none" />
    <path d="M41 41 65 65M12 14 64 10" opacity=".7" strokeWidth=".8" />
  </g>
);
