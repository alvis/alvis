'use client';

import { useEffect, useRef } from 'react';

import type { FC, ReactElement } from 'react';

/** props accepted by `HarnessFigure` */
export type HarnessFigureProps = {
  /** engraved caption under the figure, e.g. `Fig. 6b — the four things a harness does` */
  caption: string;
};

/** one of the four things a harness does, placed on the loop */
interface HarnessStation {
  /** horizontal centre in the 480×320 viewBox */
  x: number;
  /** vertical centre in the 480×320 viewBox */
  y: number;
  /** what the harness does at this point of the loop */
  label: string;
  /** roman numeral of the essay section that covers it */
  numeral: string;
  /** glyph drawn inside the station disc */
  glyph: 'model' | 'tools' | 'memory' | 'stop';
}

const STATIONS: readonly HarnessStation[] = [
  { x: 240, y: 60, label: 'call the model', numeral: 'I', glyph: 'model' },
  { x: 384, y: 160, label: 'dispatch tools', numeral: 'IV', glyph: 'tools' },
  { x: 240, y: 260, label: 'keep memory', numeral: 'II', glyph: 'memory' },
  { x: 96, y: 160, label: 'decide to stop', numeral: 'III', glyph: 'stop' },
];

const LOOP_PATH =
  'M240,60 C332,60 384,100 384,160 C384,220 332,260 240,260 C148,260 96,220 96,160 C96,100 148,60 240,60 Z';
/** time for the token to circle the loop once */
const LAP_DURATION_MS = 5200;
/** longest frame gap counted, so a stalled tab does not jump the token */
const MAX_FRAME_GAP_MS = 64;
const LOOP_DRAW_DURATION_MS = 1700;
const TURNS_PER_RUN = 12;
const VISIBILITY_THRESHOLD = 0.15;
const EASE = 'cubic-bezier(.22,1,.36,1)';
const STATION_LABEL_ABOVE_Y = -40;
const STATION_LABEL_BELOW_Y = 50;

/**
 * explanatory figure for "A Harness in Eighty Lines": the four things a
 * harness does, drawn as a loop with a token circling it. the loop draws
 * itself on first sight, then the token runs only while the figure is on
 * screen, lighting each station as it passes and counting turns. under
 * `prefers-reduced-motion` the figure stays still on its first frame
 * @param props inputs listed below
 * @param props.caption engraved caption under the figure
 * @returns mounted plate figure
 */
export const HarnessFigure: FC<HarnessFigureProps> = ({ caption }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    return animateHarness(svg);
  }, []);

  return (
    <figure className="project-plate ledger-harness" data-reveal="up">
      <span className="plate-reg plate-reg-tl" />
      <span className="plate-reg plate-reg-tr" />
      <span className="plate-reg plate-reg-bl" />
      <span className="plate-reg plate-reg-br" />
      <div className="ledger-harness-art">
        <svg
          aria-label="The harness loop: call the model, dispatch tools, keep memory, decide to stop."
          fill="none"
          ref={svgRef}
          role="img"
          viewBox="0 0 480 320">
          <path
            data-loop
            className="harness-loop"
            d={LOOP_PATH}
            pathLength={1}
            strokeDasharray="1 1"
          />
          <path className="harness-exit" d="M76,180 C60,200 50,216 44,232" />
          <path className="harness-stop" d="M38,228 L50,240 M50,228 L38,240" />
          <text
            className="harness-hand"
            fontSize={17}
            textAnchor="middle"
            x={44}
            y={262}>
            return
          </text>
          <circle data-halo className="harness-halo" cx={240} cy={60} r={11} />
          <circle
            data-token
            className="harness-token"
            cx={240}
            cy={60}
            r={5.5}
          />
          {STATIONS.map((station, index) => (
            <g
              data-station
              className="harness-station"
              data-lit={index === 0 || undefined}
              key={station.label}
              transform={`translate(${station.x},${station.y})`}>
              <circle className="harness-station-disc" r={27} />
              {renderGlyph(station.glyph)}
              <text
                className="harness-label"
                textAnchor="middle"
                y={index === 0 ? STATION_LABEL_ABOVE_Y : STATION_LABEL_BELOW_Y}>
                <tspan className="harness-label-numeral">
                  {station.numeral} ·{' '}
                </tspan>
                {station.label}
              </text>
            </g>
          ))}
          <text
            data-turn
            className="harness-turn"
            textAnchor="middle"
            x={240}
            y={156}>
            turn 01 / 12
          </text>
          <text
            className="harness-hand"
            fontSize={21}
            textAnchor="middle"
            x={240}
            y={184}>
            four things wearing a coat
          </text>
        </svg>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
};

/**
 * runs the harness loop while the figure is visible: draws the loop once,
 * then moves the token around it each animation frame
 * @param svg rendered harness figure
 * @returns cleanup that stops the loop and the observer
 */
function animateHarness(svg: SVGSVGElement): () => void {
  const loop = svg.querySelector<SVGPathElement>('[data-loop]');
  const token = svg.querySelector('[data-token]');
  const halo = svg.querySelector('[data-halo]');
  const turn = svg.querySelector('[data-turn]');
  const stations = [...svg.querySelectorAll('[data-station]')];
  if (!loop || !token || !halo || !turn) {
    return () => undefined;
  }

  const length = loop.getTotalLength();
  // NOTE: lap position, turn count, timing, and visibility advance every frame
  let lapFraction = 0;
  let turnNumber = 1;
  let lastFrameAt = performance.now();
  let frame = 0;
  let isVisible = false;

  const step = (now: number): void => {
    lapFraction +=
      Math.min(MAX_FRAME_GAP_MS, now - lastFrameAt) / LAP_DURATION_MS;
    lastFrameAt = now;
    if (lapFraction >= 1) {
      lapFraction -= 1;
      turnNumber = (turnNumber % TURNS_PER_RUN) + 1;
      turn.textContent = `turn ${String(turnNumber).padStart(2, '0')} / ${TURNS_PER_RUN}`;
    }

    const point = loop.getPointAtLength(lapFraction * length);
    for (const marker of [token, halo]) {
      marker.setAttribute('cx', point.x.toFixed(1));
      marker.setAttribute('cy', point.y.toFixed(1));
    }

    const litIndex =
      Math.round(lapFraction * stations.length) % stations.length;
    stations.forEach((station, index) =>
      station.toggleAttribute('data-lit', index === litIndex),
    );

    if (isVisible) {
      frame = requestAnimationFrame(step);
    }
  };

  // NOTE: held paused at its undrawn start frame so the loop never shows before it draws
  const draw = loop.animate(
    [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
    { duration: LOOP_DRAW_DURATION_MS, easing: EASE, fill: 'backwards' },
  );
  draw.pause();

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting && !isVisible) {
        isVisible = true;
        lastFrameAt = performance.now();
        frame = requestAnimationFrame(step);
        if (draw.playState === 'paused') {
          draw.play();
        }
      } else if (!entry?.isIntersecting) {
        isVisible = false;
        cancelAnimationFrame(frame);
      }
    },
    { threshold: VISIBILITY_THRESHOLD },
  );
  observer.observe(svg);

  return () => {
    isVisible = false;
    cancelAnimationFrame(frame);
    observer.disconnect();
    draw.cancel();
  };
}

/**
 * draws the glyph inside a station disc, centred on the origin
 * @param glyph which of the four harness duties to draw
 * @returns svg glyph elements
 */
function renderGlyph(glyph: HarnessStation['glyph']): ReactElement {
  switch (glyph) {
    case 'model':
      return (
        <>
          <circle className="harness-glyph" r={13} />
          <circle className="harness-glyph-dot" r={4.5} />
        </>
      );
    case 'tools':
      return (
        <>
          <circle className="harness-glyph" cx={0} cy={-8} r={5} />
          <path className="harness-glyph" d="M-11,11 L-5,1 L1,11 Z" />
          <rect className="harness-glyph" height={9} width={9} x={4} y={2} />
        </>
      );
    case 'memory':
      return (
        <>
          <path
            className="harness-glyph"
            d="M-11,-8 H11 M-11,0 H11 M-11,8 H11"
          />
          <circle className="harness-glyph-dot" cx={8} cy={-8} r={1.6} />
          <circle className="harness-glyph-dot" cx={8} cy={0} r={1.6} />
          <circle className="harness-glyph-dot" cx={8} cy={8} r={1.6} />
        </>
      );
    default:
      return (
        <>
          <path className="harness-glyph" d="M0,-12 L12,0 L0,12 L-12,0 Z" />
          <circle className="harness-glyph-dot" r={2.2} />
        </>
      );
  }
}
