const TONES = {
  blue: {
    iconBg: 'bg-[#2555E8]/10 text-[#2555E8]',
    valueText: 'text-[#172554]',
    borderHover: 'hover:border-[#2555E8]/35',
  },
  emerald: {
    iconBg: 'bg-emerald-500/12 text-emerald-700',
    valueText: 'text-[#172554]',
    borderHover: 'hover:border-emerald-300',
  },
  amber: {
    iconBg: 'bg-amber-500/15 text-amber-700',
    valueText: 'text-[#172554]',
    borderHover: 'hover:border-amber-300',
  },
  indigo: {
    iconBg: 'bg-indigo-500/12 text-indigo-600',
    valueText: 'text-[#172554]',
    borderHover: 'hover:border-indigo-300',
  },
  rose: {
    iconBg: 'bg-rose-500/12 text-rose-600',
    valueText: 'text-[#172554]',
    borderHover: 'hover:border-rose-300',
  },
};

export function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  tone = 'blue',
  compactValue = false,
  valueClassName = '',
}) {
  const palette = TONES[tone] || TONES.blue;

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/90 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_24px_-16px_rgba(23,37,84,0.22)] transition-all duration-200 flex flex-col justify-between ${palette.borderHover}`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className="text-xs font-semibold text-[#64748B] leading-snug pt-0.5">
          {label}
        </span>
        {Icon && (
          <span
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${palette.iconBg}`}
          >
            <Icon className="w-[18px] h-[18px]" />
          </span>
        )}
      </div>

      <div>
        <p
          className={`font-extrabold tracking-tight tabular-nums truncate ${
            compactValue ? 'text-lg sm:text-[19px]' : 'text-2xl'
          } ${palette.valueText} ${valueClassName}`}
          title={typeof value === 'string' ? value : undefined}
        >
          {value}
        </p>
        {subtitle && (
          <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed truncate">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
