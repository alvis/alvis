import Image from 'next/image';

import type { FC } from 'react';

export type ProjectMarkProps = {
  /** project id that names its watercolour mark */
  readonly id: string;
};

export const ProjectMark: FC<ProjectMarkProps> = ({ id }) => (
  <Image
    alt=""
    height={44}
    loading="eager"
    src={'/images/flight/' + id + '.webp'}
    width={44}
  />
);
