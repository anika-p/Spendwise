// SummaryCard.jsx: one reusable card (title, big number, icon).
// We write it once and use it four times with different props.

function SummaryCard({ title, value, icon: Icon, color }) {
  return (
    <div className="card summary-card">
      <div className={`summary-icon ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="summary-title">{title}</p>
        <p className="summary-value">{value}</p>
      </div>
    </div>
  );
}

export default SummaryCard;