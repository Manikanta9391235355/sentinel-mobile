import React from 'react';
import { HelpCircle } from 'lucide-react';

interface RiskGaugeProps {
  score: number;
  riskLevel?: 'Low' | 'Guarded' | 'Moderate' | 'High' | 'Critical' | 'INCONCLUSIVE';
  verdict?: 'CLEAN' | 'SUSPICIOUS' | 'MALICIOUS' | 'INCONCLUSIVE';
  size?: 'sm' | 'md' | 'lg';
  showDetails?: boolean;
  className?: string;
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({
  score,
  riskLevel,
  verdict,
  size = 'md',
  showDetails = true,
  className = '',
}) => {
  const isInconclusive = verdict === 'INCONCLUSIVE' || riskLevel === 'INCONCLUSIVE';

  const getColor = (val: number) => {
    if (isInconclusive) return { stroke: '#a855f7', text: 'text-purple-400', label: 'INCONCLUSIVE' };
    if (val < 20) return { stroke: '#10b981', text: 'text-emerald-400', label: 'Low Risk' };
    if (val < 40) return { stroke: '#0ea5e9', text: 'text-sky-400', label: 'Guarded' };
    if (val < 60) return { stroke: '#f59e0b', text: 'text-amber-400', label: 'Moderate' };
    if (val < 80) return { stroke: '#f43f5e', text: 'text-rose-400', label: 'High Risk' };
    return { stroke: '#ef4444', text: 'text-red-500', label: 'Critical' };
  };

  const currentTheme = getColor(score);
  const activeLabel = riskLevel || currentTheme.label;

  const dimensions = {
    sm: { radius: 32, strokeWidth: 5, sizePx: 80, fontSize: 'text-lg' },
    md: { radius: 46, strokeWidth: 7, sizePx: 120, fontSize: 'text-3xl' },
    lg: { radius: 64, strokeWidth: 9, sizePx: 160, fontSize: 'text-5xl' },
  }[size];

  const circumference = 2 * Math.PI * dimensions.radius;
  const strokeDashoffset = isInconclusive
    ? circumference * 0.5
    : circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className="relative flex items-center justify-center" style={{ width: dimensions.sizePx, height: dimensions.sizePx }}>
        <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${dimensions.sizePx} ${dimensions.sizePx}`}>
          {/* Background Track */}
          <circle
            cx={dimensions.sizePx / 2}
            cy={dimensions.sizePx / 2}
            r={dimensions.radius}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={dimensions.strokeWidth}
            fill="transparent"
          />
          {/* Active Gradient Meter */}
          <circle
            cx={dimensions.sizePx / 2}
            cy={dimensions.sizePx / 2}
            r={dimensions.radius}
            stroke={currentTheme.stroke}
            strokeWidth={dimensions.strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center Score */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {isInconclusive ? (
            <HelpCircle className="w-8 h-8 text-purple-400 animate-pulse" />
          ) : (
            <>
              <span className={`font-heading font-black ${dimensions.fontSize} ${currentTheme.text} tracking-tight leading-none`}>
                {Math.round(score)}
              </span>
              <span className="text-[10px] text-slate-500 font-mono mt-0.5">/ 100</span>
            </>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="text-center mt-2.5">
          <p className={`font-heading font-bold text-xs uppercase tracking-wider ${currentTheme.text}`}>
            {activeLabel}
          </p>
          {verdict && (
            <p className="meta-technical text-[9px] text-slate-400 mt-0.5">
              VERDICT: <span className="text-white font-semibold">{verdict}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};
