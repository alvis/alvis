import { faXTwitter } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { ArrowIcon } from './ArrowIcon';
import controls from './controls.module.css';
import { DotsInstrument } from './DotsInstrument';
import styles from './FlightContact.module.css';
import { joinClasses } from './motion';
import { PlaneIcon } from './PlaneIcon';

import type { FC } from 'react';

const X_URL = 'https://x.com/alvvst';
const LINKEDIN_URL = 'https://www.linkedin.com/in/alvistang';
const GITHUB_URL = 'https://github.com/alvis';
const EMAIL = 'alvis@hilbert.space';

const PRIMARY_CLASS = joinClasses(
  controls.action,
  controls.primary,
  styles.contactPrimary,
);
const INK_CLASS = joinClasses(controls.action, controls.ink, styles.contactInk);

/**
 * closing section of the homepage: an invitation to follow along, the dots
 * instrument, and a way back to the top
 * @returns the page footer with id `contact`
 */
export const FlightContact: FC = () => (
  <footer className={styles.footer} id="contact">
    <div className={styles.wrap}>
      <div className={styles.night}>
        <div className={styles.invite}>
          <div className={joinClasses(controls.label, styles.eyebrow)}>
            <PlaneIcon className={styles.plane} />
            One last thought
          </div>
          <h2 className={joinClasses(controls.heading, styles.heading)}>
            A change of <em>perspective.</em>
          </h2>
          <p className={joinClasses(controls.body, styles.intro)}>
            Sometimes I wonder what I’d see if I could look at the same facts
            from a different angle.
          </p>
          <div className={styles.actions}>
            <a
              aria-label="Follow me on X"
              className={PRIMARY_CLASS}
              href={X_URL}
              rel="noopener noreferrer"
              target="_blank">
              Follow me on <FontAwesomeIcon icon={faXTwitter} />{' '}
              <ArrowIcon className={controls.icon} direction="out" />
            </a>
            <a
              className={INK_CLASS}
              href={LINKEDIN_URL}
              rel="noopener noreferrer"
              target="_blank">
              LinkedIn <ArrowIcon className={controls.icon} direction="out" />
            </a>
            <a
              className={INK_CLASS}
              href={GITHUB_URL}
              rel="noopener noreferrer"
              target="_blank">
              GitHub <ArrowIcon className={controls.icon} direction="out" />
            </a>
          </div>
          <a className={styles.write} href={`mailto:${EMAIL}`}>
            {EMAIL} <ArrowIcon className={controls.icon} direction="out" />
          </a>
        </div>
        <DotsInstrument />
      </div>
      <div className={styles.colophon}>
        <a href="#top">
          <PlaneIcon className={styles.crest} />
          Alvis Tang
        </a>
        <a href="#top">
          Back to top <ArrowIcon className={controls.icon} direction="up" />
        </a>
      </div>
    </div>
  </footer>
);
