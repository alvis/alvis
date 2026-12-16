import Image from 'next/image';
import Link from 'next/link';

import invitation from '#styles/Invitation.module.css';

import styles from '../Home.module.css';

import type { FC } from 'react';

/**
 * The personal story that leads into the project pitches.
 * @returns story section with its lunch watercolour
 */
export const Story: FC = () => (
  <section className={styles.story} id="story">
    <div>
      <div className={styles.label}>
        <span aria-hidden="true">✳</span> My story
      </div>
      <h2>
        What I wanted you
        <br /> to <em>notice.</em>
      </h2>
      <p>
        When I made 3D-engraved phone cases, the whole point was that you’d stop
        and run your thumb over the pattern.
      </p>
      <p>
        Later, I led a team working on payments abroad. My idea of success had
        flipped. You’d pay for lunch just as you would at home and carry on with
        the conversation.
      </p>
      <p>
        Studying probability taught me to ask how likely something is. Building
        things made me ask a second question.{' '}
        <i>Would it matter to anyone if I got it right?</i>
      </p>
      <p>
        That question led me to build <a href="#future">Work for Future</a>. I
        wanted to be able to look for a job by starting with a problem I’d be
        proud to spend years on.
      </p>
      <Link className={styles.about} href="/about">
        <span className={styles.sign}>Alvis Tang</span>
        <span className={invitation.trail}>
          A little more about me <span aria-hidden="true">↗</span>
        </span>
      </Link>
    </div>
    <figure>
      <Image
        alt="Two friends talking over lunch beneath a tree, with a red sailboat out on the lake."
        height={876}
        src="/images/flight/lunch.webp"
        width={1440}
      />
      <figcaption>What’s worth spending years on?</figcaption>
    </figure>
  </section>
);
