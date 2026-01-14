'use client';

interface MetricCardProps {
  label: string;
  value: string;
  variant?: 'default' | 'highlight' | 'warning';
}

export function MetricCard({ label, value, variant = 'default' }: MetricCardProps) {
  const variantClasses = {
    default: 'bg-muted/50',
    highlight: 'bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800',
    warning: 'bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800',
  };

  return (
    <div className={`rounded-lg border p-3 ${variantClasses[variant]}`}>
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-sm font-semibold truncate" title={value}>
        {value}
      </p>
    </div>
  );
}
