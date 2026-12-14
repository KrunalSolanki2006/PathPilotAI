import { Inbox } from 'lucide-react';

export function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'Items will appear here once they are added.',
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-6 rounded-[1.25rem] border border-dashed border-[#CBD5E1] bg-white/70 ${className}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-[#2555E8]/10 text-[#2555E8] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-[#172554]">{title}</h3>
      <p className="text-sm text-[#64748B] max-w-sm mt-1.5">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
