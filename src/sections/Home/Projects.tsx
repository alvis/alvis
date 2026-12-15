import Image from 'next/image';
import Link from 'next/link';

import styles from './Home.module.css';
import { ProjectList } from './ProjectList';

const work = [
  {
    id: 'amino',
    name: 'Amino.ai',
    action: 'Delegate a whole job',
    pitch: 'AI teammates with spending limits and a record of each job.',
    question: 'When should an AI stop and ask you?',
    story:
      'Give an AI teammate a job and decide what it can do on its own. For a refund, that might mean checking the policy, preparing the payment and waiting for your approval. You get a record of what happened.',
    url: 'https://amino.ai/',
    visit: 'Meet Amino',
  },
  {
    id: 'contexta',
    name: 'Contexta',
    action: 'Keep AI up to date',
    pitch: 'A memory for AI that shows what changed and where it came from.',
    question: 'How do you remember why a decision changed?',
    story:
      'Two documents give different answers. Which one was true on Friday? Contexta gives AI a memory you can check, with sources and a history of changes.',
    url: 'https://contexta.ai/',
    visit: 'Explore Contexta',
  },
  {
    id: 'future',
    name: 'Work for Future',
    action: 'Find work by cause',
    pitch: 'A job search that starts with a cause you care about.',
    question: 'What if you chose a problem before a job title?',
    story:
      'Say you care about clean water. Start there and discover organisations working on it, then find a role where the skills you already have could help.',
    url: 'https://workforfuture.io/',
    visit: 'Find a cause',
  },
  {
    id: 'presetter',
    name: 'Presetter',
    action: 'Share one setup',
    pitch: 'Shared settings for building and testing TypeScript projects.',
    question: 'Why do we keep fixing the same thing?',
    story:
      'I got tired of copying the same settings between projects. Presetter lets a team agree on how to build, check and test its TypeScript code once, then share those decisions across projects.',
    url: 'https://presetter.dev/',
    visit: 'Try Presetter',
  },
];

const ProjectMark = ({ id }: { id: string }): React.JSX.Element => (
  <Image alt="" height={44} src={'/images/flight/' + id + '.webp'} width={44} />
);

export const ProjectBar = (): React.JSX.Element => (
  <nav aria-label="Selected projects" className={styles.bar}>
    {work.map(({ id, name, action }) => (
      <a href={'#' + id} key={id}>
        <ProjectMark id={id} />
        <strong>{name}</strong>
        <small>{action}</small>
        <span aria-hidden="true">↘</span>
      </a>
    ))}
  </nav>
);

export const Projects = (): React.JSX.Element => (
  <section className={styles.projects} id="projects">
    <h2>
      Things I’ve <em>made</em>
    </h2>
    <ProjectList>
      {work.map(({ id, name, pitch, question, story, url, visit }) => (
        <details id={id} key={id}>
          <summary>
            <ProjectMark id={id} />
            <strong>
              {name}
              <small>{pitch}</small>
            </strong>
            <span>{question}</span>
          </summary>
          <div>
            <p>{story}</p>
            <a href={url}>{visit} ↗</a>
          </div>
        </details>
      ))}
    </ProjectList>
    <Link className={styles.more} href="/work">
      More about my work ↗
    </Link>
  </section>
);
