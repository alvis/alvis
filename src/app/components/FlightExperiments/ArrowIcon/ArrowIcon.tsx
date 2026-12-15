import type { CSSProperties, FC } from 'react';

/** rotation applied to the shared arrow glyph */
export type ArrowDirection = 'right' | 'out' | 'up';

/** props accepted by `ArrowIcon` */
export type ArrowIconProps = {
  /** where the arrow points; defaults to `right` */
  direction?: ArrowDirection;
  /** class applied to the svg root */
  className?: string;
};

const ARROW_STYLES: Record<ArrowDirection, CSSProperties | undefined> = {
  right: undefined,
  out: { transform: 'rotate(-45deg)' },
  up: { transform: 'rotate(-90deg)' },
};

/**
 * decorative arrow glyph used by calls to action
 * @param props arrow direction and class
 * @param props.direction where the arrow points
 * @param props.className class applied to the svg root
 * @returns an inline svg hidden from assistive technology
 */
export const ArrowIcon: FC<ArrowIconProps> = ({
  direction = 'right',
  className,
}) => (
  <svg
    aria-hidden="true"
    className={className}
    focusable="false"
    style={ARROW_STYLES[direction]}
    viewBox="0 0 24 24">
    <path
      d="M2 12H21M14 4.5 21.5 12 14 19.5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.65"
    />
  </svg>
);
