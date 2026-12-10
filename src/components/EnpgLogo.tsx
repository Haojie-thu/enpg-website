import React from 'react';

interface EnpgLogoProps {
  className?: string;
  showSubtleGlow?: boolean;
}

export const EnpgLogo: React.FC<EnpgLogoProps> = ({
  className = 'h-10 w-auto',
  showSubtleGlow = true,
}) => {
  return (
    <img
      src="./logo-enpg-tech.svg"
      alt="ENPG — Experimental Nuclear Physics Group, Tsinghua University"
      className={`${className} select-none transition-transform duration-300 ${
        showSubtleGlow ? 'drop-shadow-[0_0_12px_rgba(56,189,248,0.35)]' : ''
      }`}
    />
  );
};
