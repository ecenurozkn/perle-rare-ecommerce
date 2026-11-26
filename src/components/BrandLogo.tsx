import { useId } from 'react';

interface BrandLogoProps {
  compact?: boolean;
  className?: string;
}

/**
 * Perle Rare — Haute-Joaillerie Emblem
 * Inspired by Cartier, Van Cleef & Arpels and Tiffany & Co.:
 * A luminous nacreous pearl cradled within sculpted architectural
 * platinum-silver filigree arcs and an airy Baby Blue (#89CFF0) halo.
 */
export function BrandLogo({ compact = false, className = '' }: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const pearlBody = `pr-pearl-${uid}`;
  const pearlAura = `pr-aura-${uid}`;
  const metalArc = `pr-metal-${uid}`;
  const babyAccent = `pr-baby-${uid}`;

  return (
    <div className={`inline-flex items-center gap-3 select-none group ${className}`}>
      <svg
        width={compact ? 38 : 44}
        height={compact ? 38 : 44}
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 group-hover:scale-[1.03]"
      >
        <defs>
          {/* Soft Baby Blue ambient aura behind the pearl */}
          <radialGradient id={pearlAura} cx="50%" cy="48%" r="50%">
            <stop offset="0%" stopColor="#89CFF0" stopOpacity="0.34" />
            <stop offset="62%" stopColor="#C5E8F9" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>

          {/* 3D Nacreous Luminous Pearl */}
          <radialGradient id={pearlBody} cx="36%" cy="32%" r="64%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="42%" stopColor="#F8FCFF" />
            <stop offset="76%" stopColor="#D7EEFA" />
            <stop offset="100%" stopColor="#94C9E6" />
          </radialGradient>

          {/* Brushed Platinum-Silver Filigree */}
          <linearGradient id={metalArc} x1="8" y1="8" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="45%" stopColor="#475569" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>

          {/* Refined Baby Blue Crest Gradient */}
          <linearGradient id={babyAccent} x1="10" y1="10" x2="46" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="50%" stopColor="#89CFF0" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>

        {/* Subtle Luminous Halo */}
        <circle cx="28" cy="28" r="26" fill={`url(#${pearlAura})`} />

        {/* Architectural Fine Outer Medallion Ring (Tiffany / Cartier precision) */}
        <circle
          cx="28"
          cy="28"
          r="23.2"
          stroke={`url(#${babyAccent})`}
          strokeWidth="1.15"
          strokeOpacity="0.85"
        />

        {/* Delicate Quatrefoil / Clover-Inspired Filigree Petals (Van Cleef nuance) */}
        <path
          d="M28 7.5C32.2 13.8 39.2 16.5 46.5 28C39.2 39.5 32.2 42.2 28 48.5C23.8 42.2 16.8 39.5 9.5 28C16.8 16.5 23.8 13.8 28 7.5Z"
          stroke={`url(#${metalArc})`}
          strokeWidth="1.05"
          strokeOpacity="0.6"
          fill="#FFFFFF"
          fillOpacity="0.55"
        />

        {/* Sculpted Open Crescent Cradle Embracing the Pearl */}
        <path
          d="M14.5 29.5C15.5 37 21.2 42 28 42C34.8 42 40.5 37 41.5 29.5"
          stroke={`url(#${babyAccent})`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Fine Prong Accents */}
        <path
          d="M17.5 22.5C19.8 17.5 23.6 15 28 15C32.4 15 36.2 17.5 38.5 22.5"
          stroke={`url(#${metalArc})`}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.55"
        />

        {/* Center Rare Pearl (Perle Rare) */}
        <circle
          cx="28"
          cy="28"
          r="9.4"
          fill={`url(#${pearlBody})`}
          stroke="#89CFF0"
          strokeWidth="0.9"
        />

        {/* Crisp Specular Nacre Highlight */}
        <ellipse
          cx="24.8"
          cy="24.6"
          rx="3.1"
          ry="2.1"
          transform="rotate(-28 24.8 24.6)"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
        <circle cx="31.5" cy="31.5" r="1.05" fill="#FFFFFF" fillOpacity="0.65" />

        {/* Crown Starlight Sparkle (Haute-Joaillerie Signature) */}
        <path
          d="M28 2.8Q28.45 6.3 31.8 6.8Q28.45 7.3 28 10.8Q27.55 7.3 24.2 6.8Q27.55 6.3 28 2.8Z"
          fill="#38BDF8"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-editorial font-semibold tracking-[0.22em] text-slate-900 ${
            compact ? 'text-[17px]' : 'text-[22px]'
          }`}
        >
          PERLE RARE
        </span>
        {!compact && (
          <span className="mt-1 text-[8.5px] font-medium uppercase tracking-[0.32em] text-slate-400">
            MAISON DE JOAILLERIE
          </span>
        )}
      </div>
    </div>
  );
}
