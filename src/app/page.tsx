import { FlightContact, RandomStudio } from './components/FlightExperiments';
import { FlightHero } from './components/FlightHero';

import styles from './components/Home/Home.module.css';
import { Journal } from './components/Home/Journal';
import { ProjectBar } from './components/Home/ProjectBar';
import { Projects } from './components/Home/Projects';
import { Scenery } from './components/Home/Scenery';
import { Story } from './components/Home/Story';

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
