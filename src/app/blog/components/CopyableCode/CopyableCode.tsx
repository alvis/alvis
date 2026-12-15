'use client';

import { useEffect, useRef, useState } from 'react';

import {
  COPIED_RESET_MS,
  copyToClipboard,
  getCopyLabel,
} from './CopyableCode.helpers';
import styles from './CopyableCode.module.css';

import type { FC } from 'react';

import type { CopyStatus } from './CopyableCode.helpers';

/** props accepted by `CopyableCode` */
export type CopyableCodeProps = {
  /** programming language of the listing */
  language: string;
  /** file name and purpose printed above the listing */
  caption: string;
  /** verbatim program text */
  source: string;
  /** unique id of the listing within the page, used to link caption and code */
  id: string;
};

/**
 * a code listing with a caption bar and a copy button. the listing keeps its
 * formatting, scrolls sideways when it overflows and can be reached from the
 * keyboard; the copy button confirms through a polite live region, and says so
 * when the browser refuses the clipboard
 * @param props component props
 * @param props.language programming language of the listing
 * @param props.caption file name and purpose
 * @param props.source verbatim program text
 * @param props.id unique id of the listing within the page
 * @returns the captioned listing
 */
export const CopyableCode: FC<CopyableCodeProps> = ({
  language,
  caption,
  source,
  id,
}) => {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copy = async (): Promise<void> => {
    const copied = await copyToClipboard(source, navigator.clipboard);

    clearTimeout(timerRef.current);
    setStatus(copied ? 'copied' : 'failed');
    timerRef.current = setTimeout(() => setStatus('idle'), COPIED_RESET_MS);
  };

  return (
    <figure className={styles.figure}>
      <figcaption className={styles.bar}>
        <span className={styles.caption} id={`${id}-caption`}>
          {caption}
        </span>
        <button
          aria-describedby={`${id}-caption`}
          className={styles.copy}
          data-status={status}
          type="button"
          onClick={copy}>
          {getCopyLabel(status)}
        </button>
        <span aria-live="polite" className={styles.srOnly} role="status">
          {status === 'idle' ? '' : getCopyLabel(status)}
        </span>
      </figcaption>
      <pre
        aria-labelledby={`${id}-caption`}
        className={styles.pre}
        data-language={language}
        role="region"
        tabIndex={0}>
        <code>{source}</code>
      </pre>
    </figure>
  );
};
