export function EventTimeline({ timeline }: { timeline: string[] }) {
  return (
    <footer className="timeline" aria-label="이벤트 타임라인">
      {timeline.map((item, index) => (
        <div className="timeline-item" key={`${item}-${index}`}>
          <span className="timeline-index">{String(index + 1).padStart(2, "0")}</span>
          <span>{item}</span>
        </div>
      ))}
    </footer>
  );
}
