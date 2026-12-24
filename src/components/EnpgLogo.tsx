import React from 'react';
import { useApp } from '../context/AppContext';

interface EnpgLogoProps {
  className?: string;
  showSubtleGlow?: boolean;
}

export const EnpgLogo: React.FC<EnpgLogoProps> = ({
  className = 'h-10 w-auto',
}) => {
  const { theme } = useApp();
  const isLight = theme === 'light';

  return (
    <img
      src={isLight ? './logo-enpg-light.png' : './logo-enpg-hd.jpg'}
      alt="ENPG — Experimental Nuclear Physics Group, Tsinghua University"
      className={`${className} ${isLight ? 'object-contain' : 'rounded-md object-cover'} select-none`}
    />
  );
};
