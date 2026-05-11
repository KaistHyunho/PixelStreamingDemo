import type { ScenarioState } from "../../domain/scenario";

export function ScenarioControls({
  state,
  onStartLeak,
  onDispatchDrone,
  onCloseValve,
  onReset,
}: {
  state: ScenarioState;
  onStartLeak: () => void;
  onDispatchDrone: () => void;
  onCloseValve: () => void;
  onReset: () => void;
}) {
  const canDispatchDrone = state.status === "leak-detected";
  const canCloseValve = state.status === "drone-arrived";

  return (
    <section className="panel control-panel">
      <div>
        <p className="eyebrow">Scenario</p>
        <h2>수도 관망 관제</h2>
      </div>
      <div className="button-row">
        <button type="button" onClick={onStartLeak}>
          누수 이벤트 시작
        </button>
        <button type="button" onClick={onDispatchDrone} disabled={!canDispatchDrone}>
          드론 출동
        </button>
        <button type="button" onClick={onCloseValve} disabled={!canCloseValve}>
          밸브 차단
        </button>
        <button type="button" className="secondary" onClick={onReset}>
          초기화
        </button>
      </div>
    </section>
  );
}
