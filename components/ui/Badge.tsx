import React from 'react';

interface BadgeProps {
  status: 'Contact Now' | 'Nurture' | 'Disqualify';
}

export function Badge({ status }: BadgeProps) {
  const styles = {
    'Contact Now': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    'Nurture': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    'Disqualify': 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium border rounded-sm ${styles[status]}`}>
      {status}
    </span>
  );
}