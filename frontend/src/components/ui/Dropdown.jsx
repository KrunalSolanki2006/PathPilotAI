import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export function Dropdown({ label, options = [], value, onChange, placeholder = 'Select option', className = '' }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selected = options.find((opt) => opt.value === value);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-semibold text-[#172554] mb-1.5">{label}</label>
      )}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#CBD5E1] text-sm text-left flex items-center justify-between gap-2 hover:border-[#2555E8]/60 focus:outline-none focus:ring-2 focus:ring-[#2555E8]/20 transition-all cursor-pointer"
      >
        <span className={selected ? 'text-[#172033]' : 'text-[#94A3B8]'}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#64748B] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute z-30 mt-1.5 w-full bg-white rounded-xl border border-[#E2E8F0] shadow-lg py-1.5 max-h-60 overflow-auto">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange?.(opt.value);
                setOpen(false);
              }}
              className={`w-full px-3.5 py-2 text-sm text-left transition-colors cursor-pointer ${
                opt.value === value
                  ? 'bg-[#2555E8]/10 text-[#2555E8] font-semibold'
                  : 'text-[#172033] hover:bg-[#F6F8FF]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
