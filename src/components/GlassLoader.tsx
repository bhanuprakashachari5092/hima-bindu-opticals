import React from 'react';

interface GlassLoaderProps {
  variant?: 'fullscreen' | 'inline';
  title?: string;
  subtitle?: string;
  rows?: number;
}

/**
 * Unified glassmorphic clinical loader with concentric orbital rings and shimmer sweep.
 */
export default function GlassLoader({
  variant = 'inline',
  title = 'Synchronizing Clinic Terminal...',
  subtitle = 'Authenticating encrypted cloud channels',
  rows = 3,
}: GlassLoaderProps) {
  if (variant === 'fullscreen') {
    return (
      <div className="min-h-screen flex items-center justify-center font-sans relative overflow-hidden p-4 bg-[#f4f7f9]">
        {/* Calm ambient teal & slate glow */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -left-24 w-112 h-112 rounded-full bg-teal-500/10 blur-[140px] animate-orb-float" />
          <div className="absolute -bottom-32 right-0 w-104 h-104 rounded-full bg-slate-400/12 blur-[140px] animate-orb-float" style={{ animationDelay: '-6s' }} />
        </div>

        <div className="relative z-10 glass-card-strong rounded-3xl p-8 sm:p-10 max-w-sm w-full text-center flex flex-col items-center">
          {/* Concentric orbital logo spinner */}
          <div className="relative w-20 h-20 mb-5 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-teal-500/12 blur-xl animate-pulse" />
            <div className="absolute inset-0 rounded-full border-2 border-slate-200/80" />
            <div className="absolute inset-0 rounded-full border-2 border-t-teal-600 border-r-teal-400/40 border-b-transparent border-l-transparent animate-spin" />
            <div
              className="absolute inset-2 rounded-full border-2 border-b-slate-700 border-t-transparent border-l-transparent border-r-transparent"
              style={{ animation: 'spinReverse 1.3s linear infinite' }}
            />
            <div className="w-11 h-11 rounded-xl bg-slate-950 border border-white/20 flex items-center justify-center p-1.5 shadow-md">
              <img src="/hima-logo.png" alt="Himabindhu Logo" className="w-full h-full object-contain scale-125" />
            </div>
          </div>

          <h3 className="text-slate-900 font-black text-sm tracking-wide">{title}</h3>
          <p className="text-[11px] text-slate-500 font-medium mt-1">{subtitle}</p>

          {/* Smooth frosted sweep bar */}
          <div className="w-full h-1.5 bg-slate-200/70 rounded-full mt-5 overflow-hidden relative">
            <div
              className="h-full w-1/2 rounded-full bg-linear-to-r from-transparent via-teal-600 to-transparent"
              style={{ animation: 'loaderSweep 1.4s ease-in-out infinite' }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-5">
      <div className="relative w-12 h-12 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-teal-500/10 blur-md animate-pulse" />
        <div className="absolute inset-0 rounded-full border-2 border-slate-200/80" />
        <div className="absolute inset-0 rounded-full border-2 border-t-teal-600 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        <div
          className="absolute inset-1.5 rounded-full border-2 border-b-slate-600 border-t-transparent border-l-transparent border-r-transparent"
          style={{ animation: 'spinReverse 1.2s linear infinite' }}
        />
        <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse" />
      </div>

      <div className="space-y-1">
        <p className="text-xs font-extrabold text-slate-700 uppercase tracking-widest">{title}</p>
        {subtitle && <p className="text-[11px] text-slate-400 font-medium">{subtitle}</p>}
      </div>

      {rows > 0 && (
        <div className="w-full max-w-md space-y-2.5 pt-1">
          {Array.from({ length: rows }).map((_, i) => (
            <div
              key={i}
              className="h-9 rounded-xl bg-white/60 border border-white/80 overflow-hidden relative shadow-xs"
            >
              <div
                className="h-full w-1/2 bg-linear-to-r from-transparent via-white/80 to-transparent"
                style={{
                  animation: 'loaderSweep 1.5s ease-in-out infinite',
                  animationDelay: `${i * 0.18}s`,
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
