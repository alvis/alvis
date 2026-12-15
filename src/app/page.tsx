import { FlightContact, RandomStudio } from '#components/FlightExperiments';
import { FlightHero } from '#components/FlightHero';

import styles from '../sections/Home/Home.module.css';
import { Journal } from '../sections/Home/Journal';
import { ProjectBar, Projects } from '../sections/Home/Projects';
import { Scenery } from '../sections/Home/Scenery';
import { Story } from '../sections/Home/Story';

/**
 * The personal homepage, in reading order.
 * @returns homepage and interactive sign-off
 */
export default function HomePage(): React.JSX.Element {
  return (
    <>
      <main
        className={styles.home}
        data-flight-home=""
        id="main-content"
        tabIndex={-1}>
        <FlightHero />
        <ProjectBar />
        <Scenery scene="harbour" />
        <RandomStudio />
        <Scenery scene="forest" />
        <Journal />
        <Story />
        <Projects />
        <Scenery scene="inlet" />
      </main>
      <FlightContact />
    </>
  );
}
