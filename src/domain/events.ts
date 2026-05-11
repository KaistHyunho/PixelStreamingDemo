export type ScenarioAction =
  | { type: "START_LEAK" }
  | { type: "DISPATCH_DRONE" }
  | { type: "DRONE_ARRIVED" }
  | { type: "CLOSE_VALVE" }
  | { type: "RESET" };
