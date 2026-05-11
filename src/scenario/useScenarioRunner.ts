import { useCallback, useReducer } from "react";
import type { UnrealEvent } from "../domain/pixelStreaming";
import { usePixelStreamingClient } from "../pixel-streaming/PixelStreamingProvider";
import { initialScenarioState, scenarioReducer } from "./scenarioReducer";

export function useScenarioRunner() {
  const [state, dispatch] = useReducer(scenarioReducer, initialScenarioState);
  const pixelStreamingClient = usePixelStreamingClient();

  const startLeak = useCallback(() => {
    dispatch({ type: "START_LEAK" });
    pixelStreamingClient.sendCommand({ type: "FOCUS_PIPE", pipeId: "PIPE-1042" });
    pixelStreamingClient.sendCommand({ type: "SET_VIEW_MODE", mode: "leak" });
  }, [pixelStreamingClient]);

  const dispatchDrone = useCallback(() => {
    dispatch({ type: "DISPATCH_DRONE" });
    pixelStreamingClient.sendCommand({ type: "FOLLOW_DRONE", droneId: "DRONE-01" });
  }, [pixelStreamingClient]);

  const closeValve = useCallback(() => {
    dispatch({ type: "CLOSE_VALVE" });
    pixelStreamingClient.sendCommand({ type: "CLOSE_VALVE", valveId: "VALVE-17" });
  }, [pixelStreamingClient]);

  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);

  const handleUnrealEvent = useCallback((event: UnrealEvent) => {
    if (event.type === "DRONE_FOLLOWING") {
      window.setTimeout(() => {
        dispatch({ type: "DRONE_ARRIVED" });
      }, 1200);
    }
  }, []);

  return {
    state,
    startLeak,
    dispatchDrone,
    closeValve,
    reset,
    handleUnrealEvent,
  };
}
