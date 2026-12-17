import React from 'react';

interface MascotProps {
  size?: number;
  className?: string;
}

/**
 * Iridescent Bubble Mascot matching the official Vybechat V4 brand mark.
 */
export const VybeBubbleMascot: React.FC<MascotProps> = ({ size = 40, className = '' }) => {
  const uid = React.useId().replace(/:/g, '');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Vybechat Bubble Mascot"
    >
      <defs>
        {/* Main spherical iridescent glass fill */}
        <radialGradient id={`sphereBase-${uid}`} cx="44%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#E6DCFF" stopOpacity="0.92" />
          <stop offset="38%" stopColor="#B49BFF" stopOpacity="0.88" />
          <stop offset="70%" stopColor="#8FD9FF" stopOpacity="0.92" />
          <stop offset="92%" stopColor="#FFB6D5" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#F8F0A0" stopOpacity="0.98" />
        </radialGradient>

        {/* Left cyan / bubble-blue glow */}
        <radialGradient id={`cyanSweep-${uid}`} cx="18%" cy="62%" r="58%">
          <stop offset="0%" stopColor="#9BE7FF" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#9BE7FF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#9BE7FF" stopOpacity="0" />
        </radialGradient>

        {/* Right rose & lemon warm sunset refraction */}
        <radialGradient id={`roseSweep-${uid}`} cx="84%" cy="38%" r="56%">
          <stop offset="0%" stopColor="#F8F0A0" stopOpacity="0.72" />
          <stop offset="32%" stopColor="#FFB6D5" stopOpacity="0.85" />
          <stop offset="75%" stopColor="#C8A9FF" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#C8A9FF" stopOpacity="0" />
        </radialGradient>

        {/* Outer iridescent glass rim */}
        <linearGradient id={`rimStroke-${uid}`} x1="12" y1="108" x2="108" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9BE7FF" />
          <stop offset="36%" stopColor="#F5F4F2" />
          <stop offset="72%" stopColor="#FFB6D5" />
          <stop offset="100%" stopColor="#F8F0A0" />
        </linearGradient>

        {/* Swirling lower light filament */}
        <linearGradient id={`swirlGrad-${uid}`} x1="18" y1="84" x2="104" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9BE7FF" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#F5F4F2" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#FFB6D5" stopOpacity="0.85" />
        </linearGradient>

        {/* Soft pink cheek blush */}
        <radialGradient id={`blush-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF8FC2" stopOpacity="0.78" />
          <stop offset="65%" stopColor="#FFB6D5" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#FFB6D5" stopOpacity="0" />
        </radialGradient>

        {/* Glossy eye iris */}
        <radialGradient id={`eyeGrad-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#090D16" />
          <stop offset="75%" stopColor="#131B2E" />
          <stop offset="100%" stopColor="#2D4A7C" />
        </radialGradient>

        <clipPath id={`bubbleClip-${uid}`}>
          <circle cx="60" cy="60" r="50" />
        </clipPath>
      </defs>

      {/* Ambient soft drop shadow halo */}
      <circle cx="60" cy="62" r="51" fill="#9BE7FF" fillOpacity="0.12" />

      {/* Main clipped sphere */}
      <g clipPath={`url(#bubbleClip-${uid})`}>
        <circle cx="60" cy="60" r="50" fill={`url(#sphereBase-${uid})`} />
        <circle cx="60" cy="60" r="50" fill={`url(#cyanSweep-${uid})`} />
        <circle cx="60" cy="60" r="50" fill={`url(#roseSweep-${uid})`} />

        {/* Subtle inner depth vignette */}
        <circle
          cx="60"
          cy="60"
          r="49"
          stroke="#111318"
          strokeOpacity="0.14"
          strokeWidth="4"
        />

        {/* Swirling holographic light waves in lower third */}
        <path
          d="M10 74 C34 94, 72 98, 110 72"
          stroke={`url(#swirlGrad-${uid})`}
          strokeWidth="1.6"
          strokeOpacity="0.7"
          fill="none"
        />
        <path
          d="M12 82 C38 102, 78 100, 108 79"
          stroke={`url(#swirlGrad-${uid})`}
          strokeWidth="1.2"
          strokeOpacity="0.55"
          fill="none"
        />
        <path
          d="M18 66 C42 96, 86 96, 106 64"
          stroke="#F5F4F2"
          strokeWidth="0.9"
          strokeOpacity="0.38"
          fill="none"
        />

        {/* Delicate stardust sparkles inside the bubble */}
        <circle cx="48" cy="24" r="1.4" fill="#F5F4F2" fillOpacity="0.9" />
        <circle cx="75" cy="30" r="1.1" fill="#F8F0A0" fillOpacity="0.85" />
        <circle cx="32" cy="40" r="1.0" fill="#9BE7FF" fillOpacity="0.9" />
        <circle cx="88" cy="62" r="1.2" fill="#F5F4F2" fillOpacity="0.8" />
        <circle cx="63" cy="86" r="1.1" fill="#F5F4F2" fillOpacity="0.75" />
        <circle cx="24" cy="78" r="1.7" fill="#F5F4F2" fillOpacity="0.95" />

        {/* Glossy top-left specular highlight */}
        <ellipse
          cx="34"
          cy="28"
          rx="10"
          ry="5.5"
          transform="rotate(-34 34 28)"
          fill="#FFFFFF"
          fillOpacity="0.82"
        />
        <ellipse
          cx="25"
          cy="39"
          rx="3.2"
          ry="2"
          transform="rotate(-48 25 39)"
          fill="#FFFFFF"
          fillOpacity="0.58"
        />
        <path
          d="M22 48 C22 28, 40 14, 62 14"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.48"
        />

        {/* Cute rosy blush */}
        <ellipse cx="34.5" cy="63.5" rx="8.5" ry="6" fill={`url(#blush-${uid})`} />
        <ellipse cx="85.5" cy="63.5" rx="8.5" ry="6" fill={`url(#blush-${uid})`} />

        {/* Left glossy eye + cyan/white star catchlight */}
        <ellipse cx="42.5" cy="52" rx="6.6" ry="7.8" fill={`url(#eyeGrad-${uid})`} />
        <circle cx="42.7" cy="50.8" r="3.2" fill="#9BE7FF" fillOpacity="0.52" />
        <circle cx="42.5" cy="50.5" r="2.1" fill="#FFFFFF" />
        <circle cx="45.2" cy="55.2" r="0.9" fill="#9BE7FF" fillOpacity="0.85" />

        {/* Right glossy eye + cyan/white star catchlight */}
        <ellipse cx="77.5" cy="52" rx="6.6" ry="7.8" fill={`url(#eyeGrad-${uid})`} />
        <circle cx="77.7" cy="50.8" r="3.2" fill="#9BE7FF" fillOpacity="0.52" />
        <circle cx="77.5" cy="50.5" r="2.1" fill="#FFFFFF" />
        <circle cx="80.2" cy="55.2" r="0.9" fill="#9BE7FF" fillOpacity="0.85" />

        {/* Happy cute D-smile */}
        <path
          d="M52.5 60.5 Q60 62 67.5 60.5 C67.2 66.2, 52.8 66.2, 52.5 60.5 Z"
          fill="#111318"
        />
        <path
          d="M54.8 62.6 Q60 64.3 65.2 62.6"
          stroke="#FFB6D5"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
      </g>

      {/* Crisp iridescent outer edge stroke */}
      <circle
        cx="60"
        cy="60"
        r="50"
        stroke={`url(#rimStroke-${uid})`}
        strokeWidth="2.2"
      />
    </svg>
  );
};

interface WordmarkProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Vybechat wordmark with signature cyan-to-rose iridescent swoosh under "bechat".
 */
export const VybeWordmark: React.FC<WordmarkProps> = ({ size = 'md', className = '' }) => {
  const uid = React.useId().replace(/:/g, '');
  const textClass =
    size === 'lg'
      ? 'text-[30px] tracking-[-0.025em]'
      : size === 'sm'
        ? 'text-[19px] tracking-[-0.02em]'
        : 'text-[23px] tracking-[-0.022em]';

  const swooshWidth = size === 'lg' ? 104 : size === 'sm' ? 68 : 82;

  return (
    <div className={`inline-flex flex-col items-center leading-none select-none ${className}`}>
      <span className={`font-display font-bold ${textClass}`}>
        <span className="text-[#F5F4F2]">Vybe</span>
        <span
          className="bg-clip-text text-transparent"
          style={{
            backgroundImage: 'linear-gradient(95deg, #F5F4F2 0%, #9BE7FF 34%, #C8A9FF 68%, #FFB6D5 100%)',
          }}
        >
          chat
        </span>
      </span>
      <svg
        width={swooshWidth}
        height="7"
        viewBox="0 0 100 10"
        fill="none"
        className="-mt-0.5 translate-x-2"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`swoosh-${uid}`} x1="0" y1="5" x2="100" y2="5" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9BE7FF" stopOpacity="0.1" />
            <stop offset="28%" stopColor="#9BE7FF" />
            <stop offset="68%" stopColor="#C8A9FF" />
            <stop offset="92%" stopColor="#FFB6D5" />
            <stop offset="100%" stopColor="#FFB6D5" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path
          d="M4 7.5 C32 2.2, 68 2.2, 96 6.8"
          stroke={`url(#swoosh-${uid})`}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

/**
 * Full squircle app icon lockup matching Image 4.
 */
export const VybeAppIconCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      className={`relative rounded-[28px] p-5 flex flex-col items-center justify-center bg-[#141720]/95 shadow-2xl overflow-hidden ${className}`}
      style={{
        boxShadow:
          '0 0 42px -10px rgba(155, 231, 255, 0.28), 0 0 52px -14px rgba(255, 182, 213, 0.24), 0 22px 44px rgba(0, 0, 0, 0.72)',
      }}
    >
      {/* 4-corner iridescent squircle rim matching Image 4 */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[28px]"
        style={{
          padding: '1.75px',
          background:
            'linear-gradient(135deg, #9BE7FF 0%, #C8A9FF 34%, #F8F0A0 68%, #FFB6D5 100%)',
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
      <div
        className="absolute inset-0 rounded-[28px] pointer-events-none opacity-65"
        style={{
          background:
            'radial-gradient(circle at 20% 82%, rgba(155,231,255,0.16), transparent 55%), radial-gradient(circle at 82% 18%, rgba(248,240,160,0.12), transparent 50%), radial-gradient(circle at 80% 80%, rgba(255,182,213,0.14), transparent 55%)',
        }}
      />
      <VybeBubbleMascot size={92} className="relative z-10 drop-shadow-[0_8px_22px_rgba(155,231,255,0.3)]" />
      <VybeWordmark size="lg" className="relative z-10 mt-2" />
    </div>
  );
};
