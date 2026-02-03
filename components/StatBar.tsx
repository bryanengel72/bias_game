
import React from 'react';

interface StatBarProps {
  label: string;
  value: number;
  max?: number;
  color: string;
}

export const StatBar: React.FC<StatBarProps> = ({ label, value, max = 100, color }) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs mono uppercase tracking-tighter opacity-90 font-bold">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="h-1.5 w-full bg-zinc-800 overflow-hidden">
        <div
          className={`h-full transition-all duration-700 ease-out ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
