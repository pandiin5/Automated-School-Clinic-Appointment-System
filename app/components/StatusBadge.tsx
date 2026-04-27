'use client';

import { STATUS_COLORS } from '@/lib/constants';

interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS.pending;

  return (
    <span className={`status-badge ${colors.bg} ${colors.text}`}>
      <span className={`dot ${colors.dot}`} />
      {status}
    </span>
  );
}
