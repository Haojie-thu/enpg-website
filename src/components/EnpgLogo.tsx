import React from 'react';

interface EnpgLogoProps {
  className?: string;
  showSubtleGlow?: boolean;
}

export const EnpgLogo: React.FC<EnpgLogoProps> = ({
  className = 'h-10 w-auto',
}) => {
  return (
    <img
      src="./logo-enpg-hd.jpg"
      alt="ENPG — Experimental Nuclear Physics Group, Tsinghua University"
      className={`${className} rounded-md object-cover select-none`}
    />
  );
};
