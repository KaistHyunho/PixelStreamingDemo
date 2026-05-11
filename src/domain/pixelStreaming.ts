export type PixelStreamingStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "streaming"
  | "reconnecting"
  | "disconnected"
  | "error";

export type UnrealCommand =
  | { type: "FOCUS_PIPE"; pipeId: string }
  | { type: "FOLLOW_DRONE"; droneId: string }
  | { type: "SET_VIEW_MODE"; mode: "normal" | "pressure" | "leak" }
  | { type: "CLOSE_VALVE"; valveId: string };

export type UnrealEvent =
  | { type: "PIPE_FOCUSED"; pipeId: string; label: string }
  | { type: "DRONE_FOLLOWING"; droneId: string }
  | { type: "VIEW_MODE_CHANGED"; mode: "normal" | "pressure" | "leak" }
  | { type: "VALVE_CLOSED"; valveId: string };
