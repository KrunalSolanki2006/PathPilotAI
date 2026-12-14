import { forwardRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#2555E8] text-white hover:bg-[#1D44C4] shadow-[0_8px_20px_-6px_rgba(37,85,232,0.5)] border border-transparent',
  secondary:
    'bg-white text-[#172554] hover:bg-[#F6F8FF] border border-[#CBD5E1] shadow-xs',
  accent:
    'bg-[#FFD84D] text-[#172554] hover:bg-[#F5C829] shadow-[0_8px_20px_-6px_rgba(255,216,77,0.55)] border border-transparent font-bold',
  ghost:
    'bg-transparent text-[#172033] hover:bg-[#2555E8]/8 border border-transparent',
  navy:
    'bg-[#172554] text-white hover:bg-[#1E3373] border border-transparent',
};

const SIZES = {
  sm: 'h-9 px-4 text-sm rounded-xl gap-1.5',
  md: 'h-11 px-5 text-sm rounded-xl gap-2',
  lg: 'h-12 px-7 text-base rounded-2xl gap-2.5',
};

export const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    className = '',
    type = 'button',
    ...props
  },
  ref
) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      whileHover={prefersReducedMotion || disabled || loading ? undefined : { y: -1.5 }}
      whileTap={prefersReducedMotion || disabled || loading ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.15 }}
      className={`inline-flex items-center justify-center font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2555E8] focus-visible:ring-offset-2 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </motion.button>
  );
});
