import React from 'react';
import { Shield } from 'lucide-react';

interface SentinelLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

export const SentinelLogo: React.FC<SentinelLogoProps> = ({
  size = 'md',
  showSubtitle = true,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  return (
    <div className={`flex items-center space-x-3 select-none ${className}`}>
      <div
        className={`${iconSizes[size]} rounded-xl bg-gradient-to-tr from-[#0ea5e9] to-[#8b5cf6] p-0.5 shadow-lg shadow-sky-500/20 flex items-center justify-center relative group`}
      >
        <div className="w-full h-full bg-[#0a0a0f] rounded-[10px] flex items-center justify-center">
          <Shield className="w-1/2 h-1/2 text-[#0ea5e9] stroke-[2.4] group-hover:scale-110 transition-transform duration-300" />
        </div>
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0a0a0f] animate-pulse" />
      </div>

      <div>
        <div className={`font-heading font-black tracking-tight ${textSizes[size]} flex items-center gap-1.5`}>
          <span className="text-white">SENTINEL</span>
          <span className="text-[#0ea5e9] font-mono text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-500/20">
            MOBILE
          </span>
        </div>
        {showSubtitle && (
          <p className="meta-technical text-[#94a3b8] text-[9px] mt-0.5">
            AI Threat Intelligence Platform
          </p>
        )}
      </div>
    </div>
  );
};
