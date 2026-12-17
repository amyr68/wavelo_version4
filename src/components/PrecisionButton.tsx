import React from 'react';

interface PrecisionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'surface';
  children: React.ReactNode;
}

export const PrecisionButton: React.FC<PrecisionButtonProps> = ({
  variant = 'primary',
  children,
  className = '',
  type = 'button',
  ...rest
}) => {
  const variantClasses =
    variant === 'primary'
      ? 'bg-wave-700 text-white border border-wave-500/70 shadow-[0_10px_26px_-8px_rgba(29,91,140,0.58),inset_0_1px_0_rgba(255,255,255,0.28)] hover:bg-wave-800 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-8px_rgba(29,91,140,0.68),inset_0_1px_0_rgba(255,255,255,0.34)] focus-visible:ring-wave-700'
      : variant === 'surface'
      ? 'bg-white text-wave-800 border border-dawn-300 shadow-[0_4px_14px_-6px_rgba(17,28,40,0.1),inset_0_1px_0_rgba(255,255,255,0.95)] hover:border-wave-700 hover:bg-wave-50 hover:text-wave-900 hover:-translate-y-0.5 focus-visible:ring-wave-700'
      : 'bg-white/12 text-white border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] hover:bg-white/22 hover:border-white/55 hover:-translate-y-0.5 focus-visible:ring-white';

  return (
    <button
      type={type}
      className={`group/btn relative inline-flex items-center justify-center gap-2.5 overflow-hidden px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ease-out active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${variantClasses} ${className}`}
      {...rest}
    >
      {/* Tactile Uiverse-style directional sheen sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/22 to-transparent"
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
};
