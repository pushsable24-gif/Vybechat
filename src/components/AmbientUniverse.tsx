import React from 'react';

/**
 * Glossy liquid-glass iridescent universe background.
 * Preserves the approved blue-lilac foundation and core palette
 * (Bubble Blue #9BE7FF, Lilac #C8A9FF, Rose #FFB6D5, Lemon #F8F0A0, Pearl #F5F4F2)
 * while adding multi-depth optical refraction, curved specular streaks,
 * pearlescent edge Fresnel highlights, and polished glass dimensionality.
 */
export const AmbientUniverse: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* 1. Approved Rich Blue-Lilac Multi-Stop Foundation */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(142deg, #1E4470 0%, #2D4D8A 24%, #4B468E 50%, #6B4A84 74%, #2B5980 100%)',
        }}
      />

      {/* 2. Layered Translucent Pastel Iridescent Wash (Cyan, Lilac, Rose, Lemon, Pearl) */}
      <div
        className="absolute inset-0"
        style={{
          background: [
            'radial-gradient(62% 52% at 14% 12%, rgba(155, 231, 255, 0.34) 0%, rgba(155, 231, 255, 0.08) 55%, transparent 82%)',
            'radial-gradient(56% 48% at 88% 16%, rgba(200, 169, 255, 0.34) 0%, rgba(255, 182, 213, 0.14) 48%, transparent 80%)',
            'radial-gradient(52% 46% at 84% 58%, rgba(255, 182, 213, 0.32) 0%, rgba(248, 240, 160, 0.12) 48%, transparent 80%)',
            'radial-gradient(58% 50% at 18% 72%, rgba(155, 231, 255, 0.26) 0%, rgba(200, 169, 255, 0.16) 46%, transparent 78%)',
            'radial-gradient(48% 42% at 52% 94%, rgba(200, 169, 255, 0.28) 0%, rgba(245, 244, 242, 0.09) 52%, transparent 82%)',
          ].join(', '),
        }}
      />

      {/* 3. Subtle Aurora-Like Sweeping Ribbons (Blue -> Lilac -> Rose -> Lemon) */}
      <div
        className="absolute -top-[18%] -left-[14%] w-[130%] h-[68%] opacity-55 blur-[72px] animate-aurora-drift"
        style={{
          background:
            'linear-gradient(112deg, rgba(155,231,255,0.28) 0%, rgba(245,244,242,0.14) 24%, rgba(200,169,255,0.3) 52%, rgba(255,182,213,0.32) 78%, rgba(248,240,160,0.18) 100%)',
          transform: 'rotate(-8deg)',
        }}
      />

      <div
        className="absolute top-[36%] -right-[16%] w-[125%] h-[58%] opacity-50 blur-[82px] animate-aurora-drift-reverse"
        style={{
          background:
            'linear-gradient(248deg, rgba(155,231,255,0.26) 0%, rgba(200,169,255,0.24) 36%, rgba(255,182,213,0.3) 70%, rgba(248,240,160,0.16) 100%)',
          transform: 'rotate(7deg)',
        }}
      />

      {/* 4. Mid-Depth Optical Glass Refraction & Caustic Dispersion Layer */}
      <div
        className="absolute inset-0 mix-blend-screen opacity-55"
        style={{
          background: [
            'conic-gradient(from 215deg at 22% 24%, transparent 0deg, rgba(155,231,255,0.16) 36deg, rgba(245,244,242,0.14) 58deg, rgba(200,169,255,0.14) 88deg, transparent 140deg, rgba(255,182,213,0.11) 240deg, transparent 360deg)',
            'conic-gradient(from 42deg at 78% 66%, transparent 0deg, rgba(255,182,213,0.15) 38deg, rgba(248,240,160,0.12) 64deg, rgba(155,231,255,0.13) 102deg, transparent 165deg)',
          ].join(', '),
        }}
      />

      {/* 5. Soft Atmospheric Radial Light Pools & Optical Bloom */}
      <div
        className="absolute top-[6%] left-[22%] w-[420px] h-[420px] rounded-full blur-[95px] opacity-48"
        style={{
          background:
            'radial-gradient(circle, rgba(245,244,242,0.28) 0%, rgba(155,231,255,0.2) 45%, transparent 74%)',
        }}
      />

      <div
        className="absolute top-[28%] right-[14%] w-[380px] h-[380px] rounded-full blur-[100px] opacity-48"
        style={{
          background:
            'radial-gradient(circle, rgba(255,182,213,0.34) 0%, rgba(248,240,160,0.18) 46%, transparent 75%)',
        }}
      />

      <div
        className="absolute bottom-[8%] left-[28%] w-[460px] h-[460px] rounded-full blur-[110px] opacity-48"
        style={{
          background:
            'radial-gradient(circle, rgba(200,169,255,0.32) 0%, rgba(155,231,255,0.18) 48%, transparent 76%)',
        }}
      />

      {/* 6. Liquid Glass Specular Glaze & Curved Specular Streaks */}
      {/* Broad diagonal glossy reflection plane across the viewport */}
      <div
        className="absolute -inset-[12%] mix-blend-screen animate-glass-sheen"
        style={{
          background:
            'linear-gradient(126deg, transparent 18%, rgba(155,231,255,0.09) 31%, rgba(245,244,242,0.14) 37%, rgba(200,169,255,0.09) 43%, transparent 55%, rgba(255,182,213,0.08) 69%, rgba(248,240,160,0.09) 74%, rgba(245,244,242,0.06) 79%, transparent 89%)',
        }}
      />

      {/* Secondary fine white/cyan/rose reflective streak (polished glass catchlight) */}
      <div
        className="absolute -top-[15%] left-[8%] w-[95%] h-[52%] blur-[26px] opacity-55 mix-blend-screen"
        style={{
          background:
            'linear-gradient(108deg, transparent 20%, rgba(155,231,255,0.18) 42%, rgba(245,244,242,0.22) 50%, rgba(255,182,213,0.16) 58%, transparent 78%)',
          transform: 'rotate(-11deg)',
        }}
      />

      {/* Curved organic liquid-glass lens highlight arcs */}
      <div
        className="absolute -top-[34%] -left-[18%] w-[92%] h-[78%] rounded-[100%] blur-[24px] opacity-40 mix-blend-screen"
        style={{
          background:
            'radial-gradient(ellipse at 65% 78%, transparent 54%, rgba(155,231,255,0.16) 66%, rgba(245,244,242,0.22) 72%, rgba(200,169,255,0.14) 79%, transparent 88%)',
        }}
      />

      <div
        className="absolute -bottom-[36%] -right-[16%] w-[88%] h-[74%] rounded-[100%] blur-[28px] opacity-40 mix-blend-screen"
        style={{
          background:
            'radial-gradient(ellipse at 35% 24%, transparent 52%, rgba(255,182,213,0.18) 66%, rgba(248,240,160,0.14) 73%, rgba(245,244,242,0.16) 79%, transparent 88%)',
        }}
      />

      {/* 7. Soft Blurred Luminous Light Spots (Restrained Optical Bokeh) */}
      <div
        className="absolute top-[16%] left-[8%] w-24 h-24 rounded-full blur-[22px] opacity-45"
        style={{ background: 'radial-gradient(circle, rgba(245,244,242,0.68), transparent 72%)' }}
      />
      <div
        className="absolute top-[44%] left-[44%] w-32 h-32 rounded-full blur-[34px] opacity-32"
        style={{ background: 'radial-gradient(circle, rgba(248,240,160,0.52), transparent 72%)' }}
      />
      <div
        className="absolute top-[64%] right-[20%] w-28 h-28 rounded-full blur-[26px] opacity-38"
        style={{ background: 'radial-gradient(circle, rgba(155,231,255,0.6), transparent 72%)' }}
      />
      <div
        className="absolute bottom-[16%] right-[10%] w-36 h-36 rounded-full blur-[34px] opacity-38"
        style={{ background: 'radial-gradient(circle, rgba(255,182,213,0.58), transparent 72%)' }}
      />

      {/* 8. Pearlescent Fresnel Edge Reflections & Polished Viewport Rim */}
      <div
        className="absolute inset-x-0 top-0 h-32 opacity-55"
        style={{
          background:
            'linear-gradient(180deg, rgba(245,244,242,0.22) 0%, rgba(155,231,255,0.1) 42%, transparent 100%)',
        }}
      />
      <div
        className="absolute inset-y-0 left-0 w-28 sm:w-44 opacity-55"
        style={{
          background:
            'linear-gradient(90deg, rgba(155,231,255,0.24) 0%, rgba(200,169,255,0.09) 55%, transparent 100%)',
        }}
      />
      <div
        className="absolute inset-y-0 right-0 w-28 sm:w-44 opacity-55"
        style={{
          background:
            'linear-gradient(270deg, rgba(255,182,213,0.24) 0%, rgba(248,240,160,0.09) 55%, transparent 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-32 opacity-50"
        style={{
          background:
            'linear-gradient(0deg, rgba(200,169,255,0.22) 0%, rgba(155,231,255,0.09) 50%, transparent 100%)',
        }}
      />

      {/* Subtle crisp inner glass bevel sheen along viewport perimeter */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow:
            'inset 0 1px 0 rgba(245, 244, 242, 0.24), inset 1px 0 0 rgba(155, 231, 255, 0.16), inset -1px 0 0 rgba(255, 182, 213, 0.16), inset 0 -1px 0 rgba(200, 169, 255, 0.18)',
        }}
      />

      {/* 9. Translucent Iridescent Glass Bubble Reflections */}
      <div className="soap-bubble animate-bubble-slow absolute top-[12%] left-[3%] w-16 h-16 sm:w-20 sm:h-20 opacity-45" />
      <div className="soap-bubble animate-bubble-alt absolute top-[22%] right-[4%] w-12 h-12 sm:w-16 sm:h-16 opacity-40" />
      <div className="hidden md:block soap-bubble animate-bubble-slow absolute top-[48%] -left-8 w-36 h-36 opacity-34" />
      <div className="hidden md:block soap-bubble animate-bubble-alt absolute top-[56%] right-[3%] w-24 h-24 opacity-38" />
      <div className="soap-bubble animate-bubble-slow absolute bottom-[14%] left-[7%] w-11 h-11 opacity-42" />
      <div className="hidden lg:block soap-bubble animate-bubble-alt absolute bottom-[10%] -right-6 w-32 h-32 opacity-34" />
    </div>
  );
};
