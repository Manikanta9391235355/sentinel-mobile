import React from 'react';

export interface BadgeProps {
  variant?: 'clean' | 'guarded' | 'moderate' | 'high' | 'critical' | 'inconclusive' | 'neutral' | 'accent';
  size?: 'xs' | 'sm' | 'md';
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  size = 'sm',
  children,
  icon,
  className = '',
}) => {
  const sizeClasses = {
    xs: 'text-[9px] px-1.5 py-0.5 gap-1',
    sm: 'text-[10px] px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-2',
  };

  const variantClasses = {
    clean: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    guarded: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
    moderate: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    high: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    critical: 'bg-red-600/20 text-red-400 border-red-500/40 shadow-sm shadow-red-500/10',
    inconclusive: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    neutral: 'bg-white/5 text-slate-300 border-white/10',
    accent: 'bg-gradient-to-r from-sky-500/10 to-violet-500/10 text-sky-300 border-sky-500/30',
  };

  return (
    <span
      className={`meta-technical font-bold border rounded-md inline-flex items-center select-none ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
