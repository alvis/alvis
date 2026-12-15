'use client';

import { useState } from 'react';

import { FlightEntry } from '../FlightEntry';
import { TopicTabs } from '../TopicTabs';
import { getTabId } from '../TopicTabs/TopicTabs.helpers';

import { ALL_TOPIC, filterEntries } from './FlightEntries.helpers';
import styles from './FlightEntries.module.css';

import type { FC } from 'react';

import type { FlightEntryData, TopicTab } from './FlightEntries.helpers';

/** props accepted by `FlightEntries` */
export type FlightEntriesProps = {
  /** every Flight log row, newest first */
  entries: readonly FlightEntryData[];
  /** topic tabs in display order, `All` first */
  tabs: readonly TopicTab[];
};

const ID_BASE = 'flight-topic';
const PANEL_ID = 'flight-entries';

/**
 * the topic tabs and the ledger of essays they filter. the selected tab is the
 * only client state; every row is already prepared by the server, so the
 * full list is in the page before scripts run. the first visible row always
 * leads with its watercolour plate
 * @param props component props
 * @param props.entries every Flight log row
 * @param props.tabs topic tabs in display order
 * @returns the tab bar and the tab panel listing the visible rows
 */
export const FlightEntries: FC<FlightEntriesProps> = ({ entries, tabs }) => {
  const [activeTopic, setActiveTopic] = useState(ALL_TOPIC);
  const visible = filterEntries(entries, activeTopic);
  const activeIndex = Math.max(
    0,
    tabs.findIndex(({ label }) => label === activeTopic),
  );

  return (
    <>
      <TopicTabs
        activeTopic={activeTopic}
        idBase={ID_BASE}
        panelId={PANEL_ID}
        tabs={tabs}
        visibleCount={visible.length}
        onSelect={setActiveTopic}
      />
      <div
        aria-labelledby={getTabId(ID_BASE, activeIndex)}
        id={PANEL_ID}
        role="tabpanel">
        <ol className={styles.list} role="list">
          {visible.map((entry, index) => (
            <li className={styles.item} key={entry.slug}>
              <FlightEntry entry={entry} isLead={index === 0} />
            </li>
          ))}
        </ol>
      </div>
    </>
  );
};
