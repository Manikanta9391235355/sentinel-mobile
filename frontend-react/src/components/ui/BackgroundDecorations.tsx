import React from 'react';

export const BackgroundDecorations: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* 40px Subtle Grid Background */}
      <div className="absolute inset-0 bg-grid-mesh opacity-70" />

      {/* Atmospheric SVG Noise Texture */}
      <div className="absolute inset-0 bg-noise-overlay" />

      {/* Top-Right Cyan/Blue Radial Glow */}
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-[#0ea5e9]/12 rounded-full blur-[140px]" />

      {/* Bottom-Left Violet Radial Glow */}
      <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-[#8b5cf6]/12 rounded-full blur-[140px]" />

      {/* Center Subtle Deep Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-r from-[#0ea5e9]/5 via-[#8b5cf6]/5 to-transparent rounded-full blur-[160px]" />
    </div>
  );
};
