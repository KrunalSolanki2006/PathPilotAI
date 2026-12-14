import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Logo } from '../ui';

const GRID_BG_STYLE = {
  backgroundColor: '#F3F7FF',
  backgroundImage:
    'linear-gradient(to right, rgba(37, 85, 232, 0.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 85, 232, 0.075) 1px, transparent 1px)',
  backgroundSize: '36px 36px',
};

export function AuthLayout({ title, subtitle, children }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden" style={GRID_BG_STYLE}>
      {/* Curved Cobalt Blue Top Header */}
      <header className="relative bg-[#2555E8] text-white pt-6 pb-28 sm:pt-7 sm:pb-36 rounded-bl-[56px] sm:rounded-bl-[88px] shadow-[0_14px_40px_-16px_rgba(37,85,232,0.45)] overflow-hidden">
        {/* Subtle decorative glow */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-20 w-80 h-80 rounded-full bg-white/10 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/4 w-64 h-40 rounded-full bg-[#172554]/25 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 flex items-center justify-start">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 text-xs sm:text-sm font-semibold text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>

        <div className="relative z-10 max-w-xl mx-auto px-4 mt-4 sm:mt-5 flex flex-col items-center gap-3 text-center">
          <Link
            to="/"
            aria-label="Back to PathPilot AI home"
            className="inline-flex items-center px-4 py-2 rounded-2xl bg-white shadow-sm hover:shadow-md transition-shadow"
          >
            <Logo />
          </Link>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#FFD84D] text-[#172554] shadow-xs">
            <Sparkles className="w-3 h-3" />
            CS &amp; CE Career Intelligence Platform
          </span>
        </div>
      </header>

      {/* Floating Auth Card */}
      <main className="relative z-20 flex-1 px-4 sm:px-6 -mt-20 sm:-mt-24 pb-12 flex flex-col items-center">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="w-full max-w-[460px] bg-white rounded-[1.75rem] border border-[#DCE4FF] shadow-[0_24px_60px_-15px_rgba(23,37,84,0.16)] p-7 sm:p-9"
        >
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold text-[#172554] tracking-tight">{title}</h1>
            {subtitle && (
              <p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">{subtitle}</p>
            )}
          </div>

          {children}
        </motion.div>

        <p className="mt-7 text-center text-xs font-medium text-[#64748B]">
          &copy; {new Date().getFullYear()} PathPilot AI &bull; Built for CS &amp; Engineering Students
        </p>
      </main>
    </div>
  );
}
