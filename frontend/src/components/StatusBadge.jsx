const statusConfig = {
  pending:   { label: 'Pending',   cls: 'badge-pending' },
  confirmed: { label: 'Confirmed', cls: 'badge-confirmed' },
  completed: { label: 'Completed', cls: 'badge-completed' },
  cancelled: { label: 'Cancelled', cls: 'badge-cancelled' },
  rejected:  { label: 'Rejected',  cls: 'badge-rejected' },
  High:      { label: 'High Risk', cls: 'badge-high' },
  Medium:    { label: 'Medium Risk', cls: 'badge-medium' },
  Low:       { label: 'Low Risk',  cls: 'badge-low' },
  paid:      { label: 'Paid',      cls: 'badge bg-emerald-100 text-emerald-700' },
  refunded:  { label: 'Refunded',  cls: 'badge bg-purple-100 text-purple-700' },
  verified:  { label: 'Verified',  cls: 'badge-verified' },
};

const StatusBadge = ({ status, customLabel }) => {
  const config = statusConfig[status] || { label: status, cls: 'badge bg-slate-100 text-slate-600' };
  return <span className={config.cls}>{customLabel || config.label}</span>;
};

export default StatusBadge;
