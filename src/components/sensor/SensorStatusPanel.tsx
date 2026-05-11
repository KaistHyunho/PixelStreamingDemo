import { waterNetworkSensors } from "../../scenario/mockScenario";

export function SensorStatusPanel() {
  return (
    <section className="panel">
      <p className="eyebrow">Sensors</p>
      <div className="sensor-list">
        {waterNetworkSensors.map((sensor) => (
          <div className="sensor-row" key={sensor.id}>
            <span>{sensor.label}</span>
            <strong className={`sensor-${sensor.state}`}>{sensor.value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
