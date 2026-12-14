import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  glowOnHover?: boolean;
  className?: string;
  headerClassName?: string;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  title,
  subtitle,
  action,
  glowOnHover = false,
  className = '',
  headerClassName = '',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`glass-panel rounded-2xl overflow-hidden p-6 ${
        glowOnHover ? 'glass-panel-hover cursor-pointer' : ''
      } ${className}`}
    >
      {(title || action) && (
        <div className={`flex items-start justify-between pb-4 mb-4 border-b border-white/5 ${headerClassName}`}>
          <div>
            {typeof title === 'string' ? (
              <h3 className="font-heading font-bold text-base text-white tracking-tight">{title}</h3>
            ) : (
              title
            )}
            {subtitle && (
              <p className="text-xs text-[#94a3b8] mt-1 leading-relaxed">{subtitle}</p>
            )}
          </div>
          {action && <div className="flex-shrink-0 ml-4">{action}</div>}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
};
