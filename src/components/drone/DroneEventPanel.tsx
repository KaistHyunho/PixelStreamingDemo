import type { ScenarioState } from "../../domain/scenario";

export function DroneEventPanel({ state }: { state: ScenarioState }) {
  const statusText =
    state.status === "idle"
      ? "드론 대기"
      : state.status === "leak-detected"
        ? "드론 출동 대기"
        : state.status === "drone-dispatched"
          ? "DRONE-01 이동 중"
          : state.status === "drone-arrived"
            ? "DRONE-01 현장 도착"
            : "현장 조치 완료";

  return (
    <section className="panel">
      <p className="eyebrow">Drone</p>
      <div className="drone-card">
        <strong>{statusText}</strong>
        <span>{state.droneId ?? "DRONE-01"}</span>
        <div className="drone-image" aria-label="드론 현장 이미지 placeholder">
          {state.status === "drone-arrived" || state.status === "valve-closed"
            ? "현장 이미지 수신"
            : "영상 대기"}
        </div>
      </div>
    </section>
  );
}
