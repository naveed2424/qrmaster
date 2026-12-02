interface AnimatedQRBackgroundProps {
  tone?: 'champagne' | 'pearl';
}

export default function AnimatedQRBackground({ tone = 'champagne' }: AnimatedQRBackgroundProps) {
  const isPearl = tone === 'pearl';

  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none select-none z-0"
      aria-hidden="true"
    >
      {/* Silky Multi-Tone Champagne Base Canvas */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isPearl
            ? 'bg-gradient-to-br from-[#FFFDF9] via-[#FAF0DF] to-[#F3E1C4]'
            : 'bg-gradient-to-br from-[#FBF3E4] via-[#F7E7CE] to-[#EED5AE]'
        }`}
      />

      {/* Lightweight CSS Radial Silk Clouds (Zero GPU blur shader passes) */}
      <div
        className="absolute -top-32 -left-24 w-[560px] h-[560px] rounded-full pointer-events-none"
        style={{
          background: isPearl
            ? 'radial-gradient(circle, rgba(255,249,237,0.85) 0%, rgba(255,249,237,0) 70%)'
            : 'radial-gradient(circle, rgba(255,248,236,0.8) 0%, rgba(255,248,236,0) 70%)',
        }}
      />
      <div
        className="hidden md:block absolute top-1/4 -right-24 w-[640px] h-[640px] rounded-full pointer-events-none"
        style={{
          background: isPearl
            ? 'radial-gradient(circle, rgba(243,215,172,0.45) 0%, rgba(243,215,172,0) 70%)'
            : 'radial-gradient(circle, rgba(232,197,142,0.55) 0%, rgba(232,197,142,0) 70%)',
        }}
      />

      {/* Desktop Ambient Embossed Champagne-Gold QR Motifs (Hidden on phones to keep mobile GPU free) */}
      <div
        className="hidden md:block absolute top-16 left-[4%] opacity-30 animate-qr-float-1"
        style={{ width: '170px', height: '170px' }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full text-amber-800/65" fill="none">
          <rect x="8" y="8" width="28" height="28" rx="7" stroke="currentColor" strokeWidth="2.5" />
          <rect x="15" y="15" width="14" height="14" rx="3.5" fill="currentColor" />
          <rect x="64" y="8" width="28" height="28" rx="7" stroke="currentColor" strokeWidth="2.5" />
          <rect x="71" y="15" width="14" height="14" rx="3.5" fill="currentColor" />
          <rect x="8" y="64" width="28" height="28" rx="7" stroke="currentColor" strokeWidth="2.5" />
          <rect x="15" y="71" width="14" height="14" rx="3.5" fill="currentColor" />
          <rect x="44" y="44" width="12" height="12" rx="3" fill="currentColor" opacity="0.85" />
          <rect x="76" y="52" width="8" height="8" rx="2" fill="currentColor" />
        </svg>
      </div>

      <div
        className="hidden md:block absolute top-24 right-[5%] opacity-25 animate-qr-float-2"
        style={{ width: '200px', height: '200px' }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full text-amber-700/65" fill="none">
          <rect x="6" y="6" width="30" height="30" rx="8" stroke="currentColor" strokeWidth="3" />
          <rect x="14" y="14" width="14" height="14" rx="4" fill="currentColor" />
          <rect x="64" y="6" width="30" height="30" rx="8" stroke="currentColor" strokeWidth="3" />
          <rect x="72" y="14" width="14" height="14" rx="4" fill="currentColor" />
          <rect x="6" y="64" width="30" height="30" rx="8" stroke="currentColor" strokeWidth="3" />
          <rect x="14" y="72" width="14" height="14" rx="4" fill="currentColor" />
          <circle cx="50" cy="50" r="10" stroke="currentColor" strokeWidth="2" opacity="0.8" />
        </svg>
      </div>

      {/* Subtle Warm Gold Matrix Grid Dots */}
      <div
        className="hidden sm:block absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage: 'radial-gradient(circle, #9a6b2f 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
    </div>
  );
}
