export function Countdown({
  left,
  full,
  round,
}: {
  left: number;
  full: number;
  round: number;
}) {
  const seconds = Math.ceil(left / 1000);
  return (
    <div className="ring">
      <svg viewBox="0 0 180 180">
        <circle cx="90" cy="90" r="84" />
        <circle
          cx="90"
          cy="90"
          r="84"
          pathLength="100"
          strokeDasharray={100 * Math.min(1, left / full) + " 100"}
        />
      </svg>
      <strong role="timer">
        {String(Math.floor(seconds / 60)).padStart(2, "0")}:
        {String(seconds % 60).padStart(2, "0")}
      </strong>
      <span>Session {round + 1} of 4</span>
    </div>
  );
}
