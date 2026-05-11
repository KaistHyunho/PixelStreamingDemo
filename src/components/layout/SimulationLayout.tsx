import { PixelStreamingViewport } from "../../pixel-streaming/PixelStreamingViewport";
import { useScenarioRunner } from "../../scenario/useScenarioRunner";
import { ScenarioControls } from "../control/ScenarioControls";
import { DroneEventPanel } from "../drone/DroneEventPanel";
import { AlarmList } from "../events/AlarmList";
import { EventTimeline } from "../events/EventTimeline";
import { SensorStatusPanel } from "../sensor/SensorStatusPanel";

export function SimulationLayout() {
  const {
    state,
    startLeak,
    dispatchDrone,
    closeValve,
    reset,
    handleUnrealEvent,
  } = useScenarioRunner();

  return (
    <div className="app-shell">
      <main className="simulation-main">
        <PixelStreamingViewport onUnrealEvent={handleUnrealEvent} />
        <div className="overlay-strip">
          <div>
            <span className="overlay-label">Selected pipe</span>
            <strong>{state.selectedPipeId ?? "none"}</strong>
          </div>
          <div>
            <span className="overlay-label">View mode</span>
            <strong>{state.viewMode}</strong>
          </div>
          <div>
            <span className="overlay-label">Valve</span>
            <strong>{state.valveId ?? "standby"}</strong>
          </div>
        </div>
      </main>
      <aside className="side-panel">
        <ScenarioControls
          state={state}
          onStartLeak={startLeak}
          onDispatchDrone={dispatchDrone}
          onCloseValve={closeValve}
          onReset={reset}
        />
        <AlarmList alarms={state.alarms} />
        <DroneEventPanel state={state} />
        <SensorStatusPanel />
      </aside>
      <EventTimeline timeline={state.timeline} />
    </div>
  );
}
