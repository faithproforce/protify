import React from 'react';

type Alert = {
  status: 'LOGGED' | 'ALLOWED' | 'BLOCKED';
};

const StatusBadge: React.FC<{ status: Alert['status'] }> = ({ status }) => {
  const styles = {
    LOGGED: 'bg-red-500/20 text-red-400 border-red-500/30',
    ALLOWED: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    BLOCKED: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[status]}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
