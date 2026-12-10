// Loader.jsx: announces that data is being loaded.
function Loader({ label = "Loading transactions…", variant = "spinner" }) {
  if (variant === "dashboard") {
    return <div className="dashboard-skeleton" role="status" aria-label={label}>
      <div className="skeleton-summary">{Array.from({ length: 4 }, (_, index) => <span key={index} className="skeleton-block" />)}</div>
      <div className="skeleton-insights">{Array.from({ length: 3 }, (_, index) => <span key={index} className="skeleton-block" />)}</div>
      <span className="skeleton-block skeleton-chart" />
    </div>;
  }
  if (variant === "table") {
    return <div className="table-skeleton" role="status" aria-label={label}>
      {Array.from({ length: 5 }, (_, index) => <span key={index} className="skeleton-block" />)}
    </div>;
  }
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export default Loader;
