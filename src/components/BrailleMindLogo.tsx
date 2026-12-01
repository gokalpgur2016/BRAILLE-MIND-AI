import React from 'react';

interface BrailleMindLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

export const BrailleMindLogo: React.FC<BrailleMindLogoProps> = ({
  size = 'md',
}) => {
  const dim = size === 'sm' ? 32 : size === 'lg' ? 52 : 40;

  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="12"
        fill="#172338"
        stroke="#22D3EE"
        strokeWidth="2"
      />
      {/* Neural connection arc linking active dots 1 and 2 */}
      <path
        d="M17 15C17 15 17 24 17 24C21.5 24 25 21 31 15"
        stroke="#22D3EE"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Left column: Dots 1 (active), 2 (active), 3 (inactive) */}
      <circle cx="17" cy="15" r="3.6" fill="#22D3EE" />
      <circle cx="17" cy="24" r="3.6" fill="#22D3EE" />
      <circle cx="17" cy="33" r="3.2" fill="#2B3E5E" stroke="#64748B" strokeWidth="1.2" />

      {/* Right column: Dots 4 (neural highlight), 5, 6 */}
      <circle cx="31" cy="15" r="3.6" fill="#22C55E" />
      <circle cx="31" cy="24" r="3.2" fill="#2B3E5E" stroke="#64748B" strokeWidth="1.2" />
      <circle cx="31" cy="33" r="3.2" fill="#2B3E5E" stroke="#64748B" strokeWidth="1.2" />
    </svg>
  );
};
