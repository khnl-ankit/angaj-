'use client';

import { useTheme } from './ThemeProvider';

export function StudioAura() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle architectural dot matrix */}
      <div className="studio-dot-grid absolute inset-0 opacity-35" />

      {/* Top-left subtle aqua studio glow */}
      <div
        className="absolute -left-32 -top-32 h-[540px] w-[540px] rounded-full blur-[130px] transition-opacity duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(79,209,197,0.12) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(15,118,110,0.09) 0%, transparent 70%)',
        }}
      />

      {/* Mid-right subtle indigo studio glow */}
      <div
        className="absolute -right-40 top-1/3 h-[520px] w-[520px] rounded-full blur-[140px] transition-opacity duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(129,140,248,0.11) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(79,70,229,0.07) 0%, transparent 70%)',
        }}
      />

      {/* Bottom ambient glow */}
      <div
        className="absolute -bottom-48 left-1/3 h-[460px] w-[460px] rounded-full blur-[140px] transition-opacity duration-500"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(79,209,197,0.08) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(15,118,110,0.06) 0%, transparent 70%)',
        }}
      />
    </div>
  );
}
