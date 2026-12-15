'use client';

import { useState } from 'react';

import styles from './Scenery.module.css';

const horizon = { start: 17.5, span: 65, low: 37, rise: 17 };
const noon = 50;
const sunset = 64;
const fullDay = 100;

const scenes = {
  harbour: { phase: 72, name: 'harbour' },
  inlet: { phase: 37, name: 'inlet' },
  forest: { phase: 42, name: 'forest' },
} as const;

/**
 * The transparent watercolour sits in front of the sun so users can
 * set it behind a ridge by pointer, touch or keyboard.
 * @param props landscape and initial time of day
 * @param props.scene selected landscape
 * @returns interactive transition between two sections
 */
export function Scenery({
  scene,
}: {
  readonly scene: keyof typeof scenes;
}): React.JSX.Element {
  const { phase, name } = scenes[scene];
  const [time, setTime] = useState<number>(phase);
  const arc = Math.sin((Math.PI * time) / fullDay);

  return (
    <div className={styles.scenery} data-scene={scene}>
      <span
        className={styles.sun}
        style={{
          left: horizon.start + (horizon.span * time) / fullDay + '%',
          top: horizon.low - horizon.rise * arc + '%',
          color: time > sunset ? '#d46d49' : '#e7a258',
        }}
      />
      <label>
        <span style={{ left: time > noon ? '30%' : '73%' }}>
          ← Move the sun →
        </span>
        <input
          aria-label={'Move the sun over the ' + name}
          max="100"
          min="0"
          type="range"
          value={time}
          onChange={(event) => setTime(event.currentTarget.valueAsNumber)}
        />
      </label>
    </div>
  );
}
