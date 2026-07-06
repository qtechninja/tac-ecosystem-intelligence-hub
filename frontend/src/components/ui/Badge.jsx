const VARIANTS = {
  primary: 'badge-primary',
  success: 'badge-success',
  warning: 'badge-warning',
  danger: 'badge-danger',
  gray: 'badge bg-gray-100 text-gray-700',
  purple: 'badge bg-purple-50 text-purple-700',
  teal: 'badge bg-teal-50 text-teal-700',
};

export function Badge({ children, variant = 'gray', className = '' }) {
  return (
    <span className={`${VARIANTS[variant] || VARIANTS.gray} ${className}`}>
      {children}
    </span>
  );
}

export function StageBadge({ stage }) {
  const map = {
    'Fund': 'primary',
    'Pre-Seed': 'purple',
    'Seed': 'warning',
    'Series A': 'teal',
    'Series B': 'success',
    'Series C': 'success',
    'Growth': 'success',
  };
  return <Badge variant={map[stage] || 'gray'}>{stage}</Badge>;
}

export function StatusBadge({ status }) {
  const map = {
    active: 'success',
    watch: 'warning',
    exited: 'gray',
    'wind-down': 'danger',
    new: 'primary',
    actioned: 'success',
    dismissed: 'gray',
  };
  return <Badge variant={map[status] || 'gray'}>{status}</Badge>;
}

export function CategoryBadge({ category }) {
  const map = {
    'blind-spot': 'danger',
    'redundancy': 'warning',
    'opportunity': 'success',
    'underserved': 'purple',
    'concentration': 'warning',
    'redirect': 'teal',
  };
  return <Badge variant={map[category] || 'gray'}>{category.replace(/-/g, ' ')}</Badge>;
}

export function ResourceTypeBadge({ type }) {
  const map = { capital: 'success', knowledge: 'primary', talent: 'purple' };
  return <Badge variant={map[type] || 'gray'}>{type}</Badge>;
}
