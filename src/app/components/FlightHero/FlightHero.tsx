'use client';

import { useReducedMotion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useMemo, useRef, useState } from 'react';

import { currentQuestion, products } from '#content';
import invitation from '#styles/Invitation.module.css';

import { ArrowIcon } from '../FlightExperiments/ArrowIcon';

import {
  DOT_CANVAS_HEIGHT_PX,
  DOT_CANVAS_WIDTH_PX,
} from './FlightHero.dotField.helpers';
import styles from './FlightHero.module.css';
import {
  INITIAL_REMIX_INDEX,
  getNameLetters,
  getNextRemixIndex,
} from './FlightHero.nameRemix.helpers';
import { getSeaTranslate, setSeaTranslate } from './FlightHero.sea.helpers';
import { useDustCanvas } from './useDustCanvas';
import { useFitName } from './useFitName';
import { usePlaneDots } from './usePlaneDots';

import type { ComponentPropsWithoutRef, FC, PointerEvent } from 'react';

/** props accepted by `FlightHero` */
export type FlightHeroProps = ComponentPropsWithoutRef<'section'>;

const IMAGE_BASE = '/images/flight/hero';
const HALF = 0.5;
const WIND_SPAN = 2;
const PORTRAIT_SIZES =
  '(max-width: 700px) 86vw, (max-width: 1050px) 54vw, 51vw';
const TRAIL_PATH =
  'M4 203C99 167 119 104 88 99C53 93 53 161 123 114Q140 103 153 72';

/** the X (formerly Twitter) mark, decorative */
const XMark: FC = () => (
  <svg
    aria-hidden="true"
    className={styles.xMark}
    focusable="false"
    viewBox="0 0 448 512">
    <path
      d="M357.2 48L427.8 48 273.6 224.2 455 464 313 464 201.7 318.6 74.5 464 3.8 464 168.7 275.5-5.2 48 140.4 48 240.9 180.9 357.2 48zM332.4 421.8l39.1 0-252.4-333.8-42 0 255.3 333.8z"
      fill="currentColor"
    />
  </svg>
);

/**
 * the greeting, whose letters can be remixed into other typefaces
 * @returns the name heading and its remix button
 */
const HeroName: FC = () => {
  const [remixIndex, setRemixIndex] = useState(INITIAL_REMIX_INDEX);
  const nameRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  const letters = useMemo(() => getNameLetters(remixIndex), [remixIndex]);
  const handleRemix = useCallback((): void => {
    setRemixIndex(getNextRemixIndex);
  }, []);

  useFitName({ nameRef, titleRef, remixIndex });

  return (
    <div className={styles.name} ref={nameRef}>
      <h1 className={styles.title} ref={titleRef}>
        Hi, I’m{' '}
        <em className={styles.letters}>
          <span className={styles.srOnly}>Alvis.</span>
          <span aria-hidden="true" className={styles.letterRow}>
            {letters.map((letter) => (
              <b
                className={styles.letter}
                data-face={letter.face}
                data-ink={letter.ink}
                data-tilt={letter.tilt}
                key={letter.character + letter.face}>
                {letter.character}
              </b>
            ))}
          </span>
        </em>
        <span aria-hidden="true">.</span>
      </h1>
      <button className={styles.remix} type="button" onClick={handleRemix}>
        <svg
          aria-hidden="true"
          className={styles.remixArrow}
          fill="none"
          focusable="false"
          height="22"
          stroke="currentColor"
          strokeWidth="1.8"
          viewBox="0 0 36 22"
          width="35">
          <path d="M1 16Q17 22 22 4M15 8L22 3L26 11" />
        </svg>
        remix my name
      </button>
    </div>
  );
};

/** what the hero says, and where to go next */
const HeroCopy: FC = () => (
  <>
    <p className={styles.lead}>
      I’m a founder building AI teammates at{' '}
      <a className={styles.inlineLink} href={products.amino.url}>
        {products.amino.name}
      </a>
      .
    </p>
    <p className={styles.lead}>
      I care about what we do with the time we save. I spend some of mine
      building{' '}
      <a className={styles.inlineLink} href="#future">
        {products.future.name}
      </a>
      , where a job search starts with a problem you want to solve.
    </p>

    <div className={styles.actions}>
      <a
        className={styles.primary}
        href="https://x.com/alvvst"
        rel="noopener noreferrer"
        target="_blank">
        Follow me on <XMark />
        <span className={styles.srOnly}>X (opens in a new tab)</span>
        <ArrowIcon className={styles.arrowOut} />
      </a>
      <Link className={styles.ink} href="/#story">
        My story <ArrowIcon className={styles.arrowDown} />
      </Link>
    </div>
  </>
);

/**
 * the watercolour portrait, which can be swapped for its pencil sketch
 * @returns the portrait and its sketch toggle
 */
const HeroPainting: FC = () => {
  const [isSketched, setIsSketched] = useState(false);
  const handleToggleSketch = useCallback((): void => {
    setIsSketched((current) => !current);
  }, []);
  const paintingClassName = [styles.painting, isSketched && styles.sketched]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={paintingClassName}>
      <div className={styles.portrait}>
        <Image
          preload
          alt="Watercolour portrait of Alvis Tang reading."
          className={styles.watercolour}
          height={723}
          sizes={PORTRAIT_SIZES}
          src={`${IMAGE_BASE}/portrait-watercolour.webp`}
          width={800}
        />
        <Image
          alt=""
          className={styles.sketch}
          height={723}
          sizes={PORTRAIT_SIZES}
          src={`${IMAGE_BASE}/portrait-sketch.webp`}
          width={800}
        />
      </div>
      <button
        aria-pressed={isSketched}
        className={styles.draw}
        type="button"
        onClick={handleToggleSketch}>
        <span>see the sketch</span>
        <svg
          aria-hidden="true"
          fill="none"
          focusable="false"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
          viewBox="0 0 68 45">
          <path d="M63 3Q56 33 6 33M17 24Q9 29 4 33L17 40" />
        </svg>
      </button>
    </div>
  );
};

/**
 * the dots that gather into a paper plane, and the trail they leave
 * @returns the dots button and the trail
 */
const HeroDots: FC = () => {
  const isReducedMotion = useReducedMotion() === true;
  const dots = usePlaneDots({ isReducedMotion });

  return (
    <>
      <button
        aria-label={dots.description}
        className={styles.perspective}
        title="Drag or tap the dots"
        type="button"
        {...dots.handlers}>
        <canvas
          aria-hidden="true"
          className={styles.dots}
          height={DOT_CANVAS_HEIGHT_PX}
          ref={dots.canvasRef}
          width={DOT_CANVAS_WIDTH_PX}
        />
      </button>
      <svg
        aria-hidden="true"
        className={styles.trail}
        focusable="false"
        viewBox="0 0 210 220">
        <path
          d={TRAIL_PATH}
          fill="none"
          stroke="currentColor"
          strokeDasharray="4 6"
          strokeLinecap="round"
          strokeWidth="1.6"
        />
      </svg>
    </>
  );
};

/**
 * the homepage hero: a watercolour portrait beside a lake, a name that can be
 * remixed letter by letter, and dots that gather into a paper plane
 * @param props component props
 * @param props.className extra class names for the section
 * @returns the hero section
 */
export const FlightHero: FC<FlightHeroProps> = ({ className, ...rest }) => {
  const isReducedMotion = useReducedMotion() === true;
  const seaRef = useRef<HTMLDivElement | null>(null);
  const dust = useDustCanvas({ isReducedMotion });

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLElement>): void => {
      if (isReducedMotion) {
        return;
      }

      const across = event.clientX / window.innerWidth - HALF;

      dust.leanTowards(across * WIND_SPAN);

      if (event.pointerType === 'touch') {
        return;
      }

      const bounds = event.currentTarget.getBoundingClientRect();
      const down = (event.clientY - bounds.top) / bounds.height - HALF;

      setSeaTranslate(seaRef.current, getSeaTranslate({ across, down }));
    },
    [dust, isReducedMotion],
  );

  const handlePointerLeave = useCallback((): void => {
    dust.leanTowards(0);
    setSeaTranslate(seaRef.current, '');
  }, [dust]);

  const rootClassName = [styles.root, className].filter(Boolean).join(' ');

  return (
    <section
      className={rootClassName}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      {...rest}>
      <div className={styles.stage}>
        <div aria-hidden="true" className={styles.sea} ref={seaRef}>
          <picture>
            <source
              media="(min-width: 1100px) and (min-resolution: 1.5dppx)"
              srcSet={`${IMAGE_BASE}/lake-2880.webp`}
            />
            <Image
              alt=""
              height={390}
              loading="eager"
              src={`${IMAGE_BASE}/lake-1440.webp`}
              width={1440}
            />
          </picture>
        </div>
        <canvas
          aria-hidden="true"
          className={styles.dust}
          ref={dust.canvasRef}
        />

        <div className={styles.intro}>
          <div aria-hidden="true" className={styles.wash}>
            <Image
              alt=""
              className={styles.washImage}
              height={720}
              src={`${IMAGE_BASE}/wash-dabs.webp`}
              width={1280}
            />
          </div>
          <div className={styles.words}>
            <HeroName />
            <HeroCopy />
          </div>
          <HeroPainting />
          <HeroDots />
        </div>
      </div>
      <Link className={styles.now} href="/now">
        <span>{currentQuestion}</span>
        <span className={invitation.trail}>
          What I’m up to now <span aria-hidden="true">↗</span>
        </span>
      </Link>
    </section>
  );
};
