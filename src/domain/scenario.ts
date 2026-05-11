export type ScenarioStatus =
  | "idle"
  | "leak-detected"
  | "drone-dispatched"
  | "drone-arrived"
  | "valve-closed";

export type ScenarioState = {
  status: ScenarioStatus;
  selectedPipeId: string | null;
  droneId: string | null;
  valveId: string | null;
  viewMode: "normal" | "pressure" | "leak";
  timeline: string[];
  alarms: string[];
};
