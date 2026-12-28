/** The sun's path across the day. It shows how far through the scenes you are, and jumps between them. */
export default function DayDial({ times, active, onPick }) {
  return (
    <div className="day-dial">
      <div className="day-arc" aria-hidden="true">
        <svg viewBox="0 0 300 100" fill="none"><path d="M10 96 A140 84 0 0 1 290 96" stroke="currentColor" strokeWidth="2" /></svg>
        <span className="day-sun" />
      </div>
      <div className="day-times">
        {times.map((time, i) => (
          <button key={time} type="button" className="day-time" aria-current={i === active ? 'step' : undefined} onClick={() => onPick(i)}>
            {time}
          </button>
        ))}
      </div>
    </div>
  );
}
