import { PlaneArt } from '../PlaneArt';

import type { ComponentPropsWithoutRef, FC } from 'react';

/** props accepted by `PlaneIcon`, the native svg attributes */
export type PlaneIconProps = ComponentPropsWithoutRef<'svg'>;

/**
 * small standalone folded plane
 * @param props svg attributes such as the class name
 * @returns an inline svg hidden from assistive technology
 */
export const PlaneIcon: FC<PlaneIconProps> = (props) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 110 76" {...props}>
    <PlaneArt />
  </svg>
);
