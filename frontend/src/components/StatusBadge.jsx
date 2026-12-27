import React from 'react';

export default function StatusBadge({ status }) {
  const map = {
    Pending: 'badge badge-pending',
    Confirmed: 'badge badge-confirmed',
    Cancelled: 'badge badge-cancelled',
  };
  return <span className={map[status] || 'badge'}>{status}</span>;
}
