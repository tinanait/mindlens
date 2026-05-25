import { DecisionEngine } from '../../../../backend/src/services/DecisionEngine';

let decisionEngineInstance: DecisionEngine | null = null;

export function getDecisionEngine(): DecisionEngine {
  if (!decisionEngineInstance) {
    decisionEngineInstance = new DecisionEngine();
  }
  return decisionEngineInstance;
}
