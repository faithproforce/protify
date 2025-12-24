import React from 'react';

const StatCard: React.FC<{
  icon: React.ReactNode;
  value: string;
  label: string;
  color: string;
}> = ({ icon, value, label, color }) => (
  <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-6 hover:border-[#2d5a8f] transition-colors">
    <div className="flex items-center gap-4">
      <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
      <div>
        <div className="text-3xl font-bold text-white">{value}</div>
        <div className="text-gray-400 text-sm mt-1">{label}</div>
      </div>
    </div>
  </div>
);

export default StatCard;
