import { CROWD_SIZE, createInitialFlight } from './RandomStudio.helpers';

import type { Flight } from './RandomStudio.helpers';

/** state of the experiment from the first idle flight to the latest run */
export interface FlightRunState {
  /** increments with every run so stale animations can be told apart */
  id: number;
  /** planes in the run */
  count: number;
  /** the flights being shown */
  flights: Flight[];
  /** true once every trail is fully drawn */
  settled: boolean;
  /** true for the quiet flight shown before any interaction */
  initial: boolean;
  /** text announced to assistive technology */
  status: string;
  /** label of the crowd button */
  launchLabel: string;
}

/** a flight run beginning */
export interface StartRunAction {
  /** discriminator */
  type: 'start';
  /** planes in the run */
  count: number;
  /** the flights to show */
  flights: Flight[];
  /** whether the visitor asked for less motion */
  reduced: boolean;
}

/** a flight run finishing */
export interface SettleRunAction {
  /** discriminator */
  type: 'settle';
  /** the run that finished */
  id: number;
}

/** everything that can happen to a run */
export type FlightRunAction = StartRunAction | SettleRunAction;

const IDLE_STATUS = 'One simulated flight. The dot marks where it lands.';
const CROWD_DONE_STATUS =
  '100 simulated flights. Each dot is a landing. Try again and watch the shape.';
const CROWD_LABEL = 'Fly 100 planes';
const AGAIN_LABEL = 'Fly another 100';

/** the quiet flight shown before any interaction */
export const INITIAL_RUN: FlightRunState = {
  id: 0,
  count: 1,
  flights: [createInitialFlight()],
  settled: true,
  initial: true,
  status: IDLE_STATUS,
  launchLabel: CROWD_LABEL,
};

/**
 * move the run forward when a flight starts or settles
 *
 * a settle for an earlier run is ignored, so a late timer cannot end a newer
 * run
 * @param state the current run
 * @param action what happened
 * @returns the next run
 */
export function reduceRun(
  state: FlightRunState,
  action: FlightRunAction,
): FlightRunState {
  if (action.type === 'settle') {
    return action.id === state.id && !state.settled
      ? { ...state, ...finishedText(state.count), settled: true }
      : state;
  }

  const started: FlightRunState = {
    id: state.id + 1,
    count: action.count,
    flights: action.flights,
    settled: action.reduced,
    initial: false,
    status:
      action.count === 1 ? 'In flight…' : `Tracing ${CROWD_SIZE} flights…`,
    launchLabel: state.launchLabel,
  };

  return action.reduced
    ? { ...started, ...finishedText(action.count) }
    : started;
}

/**
 * the status line and button label to show once a run has settled
 * @param count how many flights the run had
 * @returns the status text and the launch label
 */
function finishedText(
  count: number,
): Pick<FlightRunState, 'status' | 'launchLabel'> {
  return count === 1
    ? { status: IDLE_STATUS, launchLabel: CROWD_LABEL }
    : { status: CROWD_DONE_STATUS, launchLabel: AGAIN_LABEL };
}
