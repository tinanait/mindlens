import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { AppState, AppAction, INITIAL_APP_STATE } from '../types/app';
import { ContentPipeline } from '../services/ContentPipeline';
import type { PipelineConfig } from '../services/ContentPipeline';
import type { ContentItem, DecisionResult, QuoteItem } from '@teen-content-guardian/shared';
import { DecisionAction, LocalScreenerVerdict } from '@teen-content-guardian/shared';

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  setServiceRunning: (running: boolean) => void;
  recordInterception: () => void;
  setLastQuote: (quote: QuoteItem) => void;
  setSensitivity: (value: number) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  dismissInterception: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SERVICE_RUNNING':
      return { ...state, serviceRunning: action.payload };
    case 'INCREMENT_INTERCEPT_COUNT':
      return { ...state, interceptCount: state.interceptCount + 1 };
    case 'SET_LAST_QUOTE':
      return { ...state, lastQuote: action.payload };
    case 'SET_SENSITIVITY':
      return { ...state, sensitivity: action.payload };
    case 'SET_NOTIFICATIONS_ENABLED':
      return { ...state, notificationsEnabled: action.payload };
    case 'ADD_HISTORY_ENTRY':
      return { ...state, history: [action.payload, ...state.history].slice(0, 100) };
    case 'SHOW_INTERCEPTION':
      return {
        ...state,
        interceptionVisible: true,
        interceptionQuote: action.payload.quote,
        interceptionSummary: action.payload.summary,
      };
    case 'DISMISS_INTERCEPTION':
      return {
        ...state,
        interceptionVisible: false,
      };
    case 'LOAD_SETTINGS':
      return {
        ...state,
        sensitivity: action.payload.sensitivity,
        notificationsEnabled: action.payload.notificationsEnabled,
      };
    default:
      return state;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, INITIAL_APP_STATE);
  const pipelineRef = useRef<ContentPipeline | null>(null);

  const buildConfig = useCallback(
    (overrides?: Partial<PipelineConfig>): PipelineConfig => ({
      sensitivity: state.sensitivity,
      parentId: undefined,
      fcmToken: state.notificationsEnabled ? undefined : undefined,
      onIntercept: (quote: QuoteItem, decision: DecisionResult, content: ContentItem) => {
        dispatch({ type: 'INCREMENT_INTERCEPT_COUNT' });
        dispatch({ type: 'SET_LAST_QUOTE', payload: quote });
        dispatch({
          type: 'ADD_HISTORY_ENTRY',
          payload: {
            id: `evt-${Date.now()}`,
            contentItem: content,
            decision,
            quote,
            timestamp: Date.now(),
          },
        });
        dispatch({
          type: 'SHOW_INTERCEPTION',
          payload: {
            quote,
            summary: decision.cognitiveDistortionSummary,
          },
        });
      },
      onPass: (_content: ContentItem) => {
        // No-op: content passes through silently
      },
      onError: (error: Error, _content: ContentItem) => {
        console.error('[AppContext] Pipeline error:', error.message);
      },
      ...overrides,
    }),
    [state.sensitivity, state.notificationsEnabled],
  );

  const setServiceRunning = useCallback(
    (running: boolean) => {
      if (running) {
        if (pipelineRef.current) {
          pipelineRef.current.stop();
        }
        const pipeline = new ContentPipeline(buildConfig());
        pipelineRef.current = pipeline;
        pipeline.start();
      } else {
        pipelineRef.current?.stop();
        pipelineRef.current = null;
      }
      dispatch({ type: 'SET_SERVICE_RUNNING', payload: running });
    },
    [buildConfig],
  );

  const recordInterception = useCallback(
    () => dispatch({ type: 'INCREMENT_INTERCEPT_COUNT' }),
    [],
  );

  const setLastQuote = useCallback(
    (quote: QuoteItem) => dispatch({ type: 'SET_LAST_QUOTE', payload: quote }),
    [],
  );

  const setSensitivity = useCallback(
    (value: number) => {
      dispatch({ type: 'SET_SENSITIVITY', payload: value });
      pipelineRef.current?.updateSensitivity(value);
    },
    [],
  );

  const setNotificationsEnabled = useCallback(
    (enabled: boolean) => {
      dispatch({ type: 'SET_NOTIFICATIONS_ENABLED', payload: enabled });
    },
    [],
  );

  const dismissInterception = useCallback(
    () => dispatch({ type: 'DISMISS_INTERCEPTION' }),
    [],
  );

  useEffect(() => {
    return () => {
      pipelineRef.current?.stop();
    };
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      dispatch,
      setServiceRunning,
      recordInterception,
      setLastQuote,
      setSensitivity,
      setNotificationsEnabled,
      dismissInterception,
    }),
    [state, setServiceRunning, recordInterception, setLastQuote, setSensitivity, setNotificationsEnabled, dismissInterception],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useAppContext(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}

export { AppContext };
