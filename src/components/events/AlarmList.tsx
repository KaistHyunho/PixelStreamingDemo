export function AlarmList({ alarms }: { alarms: string[] }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <p className="eyebrow">Alarm</p>
        <span className="count">{alarms.length}</span>
      </div>
      {alarms.length === 0 ? (
        <p className="muted">활성 알람 없음</p>
      ) : (
        <ul className="alarm-list">
          {alarms.map((alarm) => (
            <li key={alarm}>{alarm}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
