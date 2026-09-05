import React from 'react';

// Icon class map for Flaticon UIcons
export const iconClassMap: Record<string, string> = {
  rocket: 'fi-rr-rocket',
  bot: 'fi-rr-artificial-intelligence',
  banknote: 'fi-rr-bank',
  wrench: 'fi-rr-tools',
  clock: 'fi-rr-alarm-clock',
  brain: 'fi-rr-brain',
  unplug: 'fi-rr-plug',
  'file-spreadsheet': 'fi-rr-file',
};

type FlaticonIconProps = {
  name: string;
  size?: number;
  className?: string;
  label?: string;
};

export const FlaticonIcon: React.FC<FlaticonIconProps> = ({ name, size = 16, className = '', label }) => (
  <span
    className={`fi ${name} leading-none align-middle ${className}`}
    style={{ fontSize: `${size}px` }}
    aria-hidden={label ? undefined : true}
    aria-label={label}
  />
);
