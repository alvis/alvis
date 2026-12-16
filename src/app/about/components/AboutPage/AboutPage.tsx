import Image from 'next/image';
import Link from 'next/link';

import styles from '#styles/Notebook.module.css';

import type { FC } from 'react';

/** A portrait and three short stories about the questions behind the work. */
export const AboutPage: FC = () => (
  <main className={styles.page} id="main-content" tabIndex={-1}>
    <header className={styles.portrait}>
      <div>
        <p className={styles.label}>About me · London</p>
        <h1>
          I’m <em>Alvis Tang.</em>
        </h1>
        <p className={styles.lead}>
          I love paper planes. I also spent a good part of my PhD trying to
          understand why companies grow the way they do.
        </p>
        <p className={styles.aside}>There’s a connection, I promise.</p>
      </div>
      <Image
        alt="Watercolour of Alvis sketching at his desk"
        height={723}
        loading="eager"
        src="/images/flight/hero/portrait-watercolour.webp"
        width={800}
      />
    </header>
    <section className={styles.letter}>
      <h2>
        One plane, <em>a hundred flights.</em>
      </h2>
      <p>
        Throw a paper plane and I can’t tell you where it’ll land. Throw it a
        hundred times, mark each landing with a dot, and a shape begins to
        appear.
      </p>
      <p>
        Now imagine each dot is a company, with its own people, decisions and
        accidents. My PhD in mathematics at Imperial College London looked at
        the patterns that emerged across companies and economies. How could so
        many different stories add up to something so regular?
      </p>
      <div className={styles.links}>
        <Link href="/#random">Fly a hundred planes ↗</Link>
        <a href="https://doi.org/10.25560/67877">Read my thesis ↗</a>
      </div>
      <h2>
        Back to <em>one person.</em>
      </h2>
      <p>
        When I made engraved phone cases, I wanted someone to pause and trace
        the pattern with a thumb. Years later, working on payments abroad, I
        wanted the opposite. If two friends could pay for lunch without losing
        the thread of their conversation, we’d done our job.
      </p>
      <p>
        That’s the part of building things I love. I can spend all day thinking
        in abstractions, then someone picks up the thing and in five seconds I
        see what I missed.
      </p>
      <h2>
        What’s worth <em>keeping?</em>
      </h2>
      <p>
        These days I build AI teammates at Amino.ai. I keep coming back to a
        small question. If I ask a teammate to write a difficult email, which
        part of that conversation should still be mine?
      </p>
      <div className={styles.links}>
        <Link href="/now">What I’m working on ↗</Link>
        <a href="mailto:alvis@hilbert.space">Write to me ↗</a>
      </div>
    </section>
  </main>
);
