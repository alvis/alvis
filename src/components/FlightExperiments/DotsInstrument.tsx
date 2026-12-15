'use client';

import { useId, useRef } from 'react';

import styles from './DotsInstrument.module.css';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  SCATTER,
  SIGNATURE,
  VIEW_CHOICES,
  describeView,
} from './FlightContact.helpers';
import { useDotsView } from './useDotsView';

import type { FC } from 'react';

const CANVAS_LABEL =
  'The same points seen as a scatter, a folded paper plane or Alvis’s signature. Change the view below.';

/**
 * the dots instrument: thousands of points that read as a scatter, a folded
 * paper plane or a signature, depending on the angle they are viewed from
 * @returns a canvas, a slider with named stops, and an explanation
 */
export const DotsInstrument: FC = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sliderId = useId();
  const { view, rotateTo, onSliderChange, canvasHandlers, touchHandlers } =
    useDotsView(canvas);
  const { snapped, valueText } = describeView(view);

  return (
    <div className={styles.instrument} {...touchHandlers}>
      <canvas
        aria-label={CANVAS_LABEL}
        className={styles.projection}
        height={CANVAS_HEIGHT}
        ref={canvas}
        role="img"
        width={CANVAS_WIDTH}
        {...canvasHandlers}
      />
      <div className={styles.turntable}>
        <label className={styles.hint} htmlFor={sliderId}>
          Drag to change your view
        </label>
        <input
          aria-valuetext={valueText}
          className={styles.slider}
          id={sliderId}
          max={SIGNATURE.value}
          min={SCATTER.value}
          step={1}
          type="range"
          value={Math.round(view)}
          onChange={onSliderChange}
        />
        <div className={styles.views}>
          {VIEW_CHOICES.map((choice) => (
            <button
              aria-pressed={snapped?.value === choice.value}
              className={styles.choice}
              key={choice.value}
              type="button"
              onClick={() => rotateTo(choice.value)}>
              {choice.label}
            </button>
          ))}
        </div>
      </div>
      <details className={styles.how}>
        <summary>How the dots work</summary>
        <p>
          Every dot has six coordinates. One pair gives it a random place, one
          puts it on the folded plane, and one places it in my signature. The
          slider rotates the two axes we see. The points stay fixed in six
          dimensions.
        </p>
        <p>
          This is a small example of a Hilbert space. Six dimensions are enough
          for this trick. A Hilbert space can have infinitely many.
        </p>
      </details>
    </div>
  );
};
