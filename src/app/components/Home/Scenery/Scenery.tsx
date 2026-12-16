'use client';

import { useCallback, useMemo, useState } from 'react';

import styles from '../Scenery.module.css';

import type { ChangeEvent, CSSProperties, FC } from 'react';

export type SceneryProps = {
  /** selected landscape */
  readonly scene: keyof typeof scenes;
};

const horizon = { start: 17.5, span: 65, low: 37, rise: 17 };
const noon = 50;
const sunset = 64;
const fullDay = 100;

const scenes = {
  harbour: { phase: 72, name: 'harbour' },
  inlet: { phase: 37, name: 'inlet' },
  forest: { phase: 42, name: 'forest' },
} as const;

const hintBeforeNoon: CSSProperties = { left: '73%' };
const hintAfterNoon: CSSProperties = { left: '30%' };

/**
 * The transparent watercolour sits in front of the sun so users can
 * set it behind a ridge by pointer, touch or keyboard.
 * @param props landscape and initial time of day
 * @param props.scene selected landscape
 * @returns interactive transition between two sections
 */
export const Scenery: FC<SceneryProps> = ({ scene }) => {
  const { phase, name } = scenes[scene];
  const [time, setTime] = useState<number>(phase);
  const sunStyle = useMemo<CSSProperties>(
    () => ({
      left: horizon.start + (horizon.span * time) / fullDay + '%',
      top:
        horizon.low - horizon.rise * Math.sin((Math.PI * time) / fullDay) + '%',
      color: time > sunset ? '#d46d49' : '#e7a258',
    }),
    [time],
  );
  const move = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setTime(event.currentTarget.valueAsNumber);
  }, []);

  return (
    <div className={styles.scenery} data-scene={scene}>
      <span className={styles.sun} style={sunStyle} />
      <label>
        <span style={time > noon ? hintAfterNoon : hintBeforeNoon}>
          ← Move the sun →
        </span>
        <input
          aria-label={'Move the sun over the ' + name}
          max="100"
          min="0"
          type="range"
          value={time}
          onChange={move}
        />
      </label>
    </div>
  );
};
