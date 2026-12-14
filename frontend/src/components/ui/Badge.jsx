const BADGE_VARIANTS = {
  blue: 'bg-[#2555E8]/10 text-[#2555E8] border-[#2555E8]/20',
  yellow: 'bg-[#FFD84D]/35 text-[#172554] border-[#FFD84D]',
  navy: 'bg-[#172554] text-white border-[#172554]',
  neutral: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export function Badge({ children, variant = 'blue', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${BADGE_VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
