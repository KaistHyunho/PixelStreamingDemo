import type { ScenarioAction } from "../domain/events";
import type { ScenarioState } from "../domain/scenario";

export const initialScenarioState: ScenarioState = {
  status: "idle",
  selectedPipeId: null,
  droneId: null,
  valveId: null,
  viewMode: "normal",
  timeline: ["정상 관제"],
  alarms: [],
};

export function scenarioReducer(
  state: ScenarioState,
  action: ScenarioAction,
): ScenarioState {
  if (action.type === "START_LEAK") {
    return {
      status: "leak-detected",
      selectedPipeId: "PIPE-1042",
      droneId: null,
      valveId: "VALVE-17",
      viewMode: "leak",
      timeline: [...state.timeline, "누수 감지", "PIPE-1042 포커스"],
      alarms: ["PIPE-1042 압력 급락"],
    };
  }

  if (action.type === "DISPATCH_DRONE") {
    return {
      ...state,
      status: "drone-dispatched",
      droneId: "DRONE-01",
      timeline: [...state.timeline, "DRONE-01 출동"],
    };
  }

  if (action.type === "DRONE_ARRIVED") {
    return {
      ...state,
      status: "drone-arrived",
      timeline: [...state.timeline, "DRONE-01 현장 도착"],
    };
  }

  if (action.type === "CLOSE_VALVE") {
    return {
      ...state,
      status: "valve-closed",
      timeline: [...state.timeline, "VALVE-17 차단"],
    };
  }

  return initialScenarioState;
}
