import { motion, useReducedMotion } from 'framer-motion';

export function Card({ children, hover = false, className = '', ...props }) {
  const prefersReducedMotion = useReducedMotion();

  if (hover && !prefersReducedMotion) {
    return (
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={`bg-white rounded-[1.25rem] border border-[#E2E8F0] shadow-[0_10px_30px_-10px_rgba(23,37,84,0.06)] hover:shadow-[0_20px_45px_-15px_rgba(37,85,232,0.14)] hover:border-[#2555E8]/30 transition-colors ${className}`}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      className={`bg-white rounded-[1.25rem] border border-[#E2E8F0] shadow-[0_10px_30px_-10px_rgba(23,37,84,0.06)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
