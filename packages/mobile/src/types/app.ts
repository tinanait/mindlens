import type { QuoteItem, InterceptionEvent } from '@teen-content-guardian/shared';

/**
 * Global application state managed by AppContext.
 */
export interface AppState {
  /** Whether the accessibility service is currently running */
  serviceRunning: boolean;
  /** Total number of intercepted items today */
  interceptCount: number;
  /** Most recently intercepted quote, or null if none yet */
  lastQuote: QuoteItem | null;
  /** Content sensitivity threshold (0.0 = lenient, 1.0 = strict) */
  sensitivity: number;
  /** Whether push notifications are enabled */
  notificationsEnabled: boolean;
  /** History of interception events */
  history: InterceptionEvent[];
  /** Whether the intercept overlay is currently visible */
  interceptionVisible: boolean;
  /** Current intercept quote for overlay display */
  interceptionQuote: QuoteItem | null;
  /** Current intercept summary for overlay display */
  interceptionSummary: string;
}

/** Actions that can be dispatched to update app state */
export type AppAction =
  | { type: 'SET_SERVICE_RUNNING'; payload: boolean }
  | { type: 'INCREMENT_INTERCEPT_COUNT' }
  | { type: 'SET_LAST_QUOTE'; payload: QuoteItem }
  | { type: 'SET_SENSITIVITY'; payload: number }
  | { type: 'SET_NOTIFICATIONS_ENABLED'; payload: boolean }
  | { type: 'ADD_HISTORY_ENTRY'; payload: InterceptionEvent }
  | { type: 'LOAD_SETTINGS'; payload: { sensitivity: number; notificationsEnabled: boolean } }
  | { type: 'SHOW_INTERCEPTION'; payload: { quote: QuoteItem; summary: string } }
  | { type: 'DISMISS_INTERCEPTION' };

/** Default initial state */
export const INITIAL_APP_STATE: AppState = {
  serviceRunning: false,
  interceptCount: 0,
  lastQuote: null,
  sensitivity: 0.5,
  notificationsEnabled: true,
  history: [],
  interceptionVisible: false,
  interceptionQuote: null,
  interceptionSummary: '',
};
