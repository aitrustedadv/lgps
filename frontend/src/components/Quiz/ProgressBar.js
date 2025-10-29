export default function ProgressBar({ current, total }) {
  const percent = (current / total) * 100;

  return (
    <div className="progress-bar">
      <div className="progress" style={{ width: percent + "%" }} />
      <p>{current} / {total} Sectors</p>
    </div>
  );
}
