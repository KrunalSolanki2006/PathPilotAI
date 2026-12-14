import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const SCREEN_STATES = [
  'programming',
  'learning',
  'problem_solving',
  'career_growth',
  'ai_learning',
];

export function SidebarLearningIllustration({ collapsed = false }) {
  const prefersReducedMotion = useReducedMotion();
  const [activityIdx, setActivityIdx] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion || collapsed) return undefined;
    const timer = setInterval(() => {
      setActivityIdx((prev) => (prev + 1) % SCREEN_STATES.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, collapsed]);

  const activity = SCREEN_STATES[activityIdx];
  const isTyping = activity === 'programming' || activity === 'ai_learning';
  const isHappy = activity === 'problem_solving' || activity === 'career_growth';

  const floatA = prefersReducedMotion
    ? undefined
    : {
        y: [0, -4, 0],
        rotate: [-1.5, 1.5, -1.5],
        transition: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
      };

  const floatB = prefersReducedMotion
    ? undefined
    : {
        y: [0, 3.5, 0],
        rotate: [1.5, -1.5, 1.5],
        transition: { duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 },
      };

  const torsoMotion = prefersReducedMotion
    ? undefined
    : {
        y: [0, -1.4, 0],
        rotate: isTyping ? 1.4 : 0,
        transition: {
          y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 0.6, ease: 'easeOut' },
        },
      };

  const headMotion = prefersReducedMotion
    ? undefined
    : {
        rotate: isTyping ? [1, 2.2, 1] : [-1, 1.5, -1],
        y: isTyping ? [0.4, 1.1, 0.4] : [0, -0.8, 0],
        transition: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
      };

  const eyeBlink = prefersReducedMotion
    ? undefined
    : {
        scaleY: [1, 1, 0.08, 1, 1, 1, 0.08, 1, 0.08, 1, 1],
        transition: {
          duration: 7.5,
          repeat: Infinity,
          times: [0, 0.34, 0.36, 0.38, 0.68, 0.7, 0.72, 0.74, 0.76, 0.78, 1],
          ease: 'easeInOut',
        },
      };

  const eyePupilScan = prefersReducedMotion
    ? undefined
    : {
        x: isTyping ? [0.7, 1.5, 1.0, 1.6, 0.7] : [0, 1.4, 0.4, 1.1, 0],
        y: isTyping ? [0.2, 0.5, 0.1, 0.4, 0.2] : [-0.4, 0.4, -0.2, 0.3, -0.4],
        transition: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
      };

  const leftArmMotion = prefersReducedMotion
    ? undefined
    : isTyping
    ? {
        y: [0, -2.8, 0.4, -2.2, 0],
        rotate: [0, -6.5, 1.5, -4.5, 0],
        transition: { duration: 0.75, repeat: Infinity, ease: 'easeInOut' },
      }
    : {
        y: 0.8,
        rotate: 1.5,
        transition: { duration: 0.5, ease: 'easeOut' },
      };

  const rightArmMotion = prefersReducedMotion
    ? undefined
    : isTyping
    ? {
        y: [0, 0.5, -2.9, 0.3, 0],
        rotate: [0, 1.8, -6.5, 1.2, 0],
        transition: { duration: 0.75, repeat: Infinity, ease: 'easeInOut', delay: 0.18 },
      }
    : {
        y: 0.8,
        rotate: 1.5,
        transition: { duration: 0.5, ease: 'easeOut' },
      };

  const footTapMotion = prefersReducedMotion
    ? undefined
    : {
        rotate: [0, 0, -4, 0, -3, 0, 0],
        transition: {
          duration: 6.5,
          repeat: Infinity,
          times: [0, 0.55, 0.6, 0.65, 0.7, 0.75, 1],
          ease: 'easeInOut',
        },
      };

  const bulbGlow = prefersReducedMotion
    ? undefined
    : {
        opacity: isHappy ? [0.45, 0.95, 0.45] : [0.2, 0.45, 0.2],
        scale: isHappy ? [0.95, 1.15, 0.95] : [0.92, 1.02, 0.92],
        transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
      };

  const cursorBlink = prefersReducedMotion
    ? undefined
    : {
        opacity: [1, 1, 0, 0, 1],
        transition: { duration: 0.85, repeat: Infinity, ease: 'linear' },
      };

  if (collapsed) {
    return (
      <div
        className="px-2 pb-3 pt-2 border-t border-slate-100 flex justify-center shrink-0 overflow-hidden"
        title="PathPilot AI Learning"
      >
        <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-[#F6F8FF] to-white border border-[#E2E8F0] flex items-center justify-center relative overflow-hidden">
          <svg viewBox="0 0 44 44" className="w-9 h-9" fill="none" aria-hidden="true">
            <motion.circle
              cx="32"
              cy="12"
              r="5.5"
              fill="#FFD84D"
              fillOpacity="0.35"
              animate={bulbGlow}
            />
            <motion.g animate={torsoMotion}>
              <rect x="10" y="15" width="24" height="15" rx="3" fill="#172554" />
              <rect x="12.5" y="17.5" width="19" height="10" rx="1.5" fill="#2555E8" />
              <path
                d="M17.5 20.5L15.5 22.5L17.5 24.5"
                stroke="#FFD84D"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M26.5 20.5L28.5 22.5L26.5 24.5"
                stroke="#FFD84D"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M7 31.5H37L34.5 34H9.5L7 31.5Z" fill="#CBD5E1" />
            </motion.g>
            <motion.circle cx="32" cy="12" r="2.4" fill="#FFD84D" animate={floatA} />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="px-3 pb-3 pt-2 border-t border-slate-100 shrink-0 overflow-hidden">
      <div className="rounded-2xl bg-gradient-to-b from-[#F6F8FF]/90 via-[#F8FAFF] to-white border border-[#E2E8F0]/80 p-2 flex items-center justify-center">
        <svg
          viewBox="0 0 244 168"
          className="w-full max-w-[222px] h-[148px] overflow-visible"
          fill="none"
          role="img"
          aria-label="Animated cartoon student with round glasses and cardigan working on a laptop"
        >
          <defs>
            <radialGradient id="ppRefAura" cx="52%" cy="55%" r="50%">
              <stop offset="0%" stopColor="#2555E8" stopOpacity="0.14" />
              <stop offset="70%" stopColor="#2555E8" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#2555E8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ppCardiganGrad" x1="56" y1="62" x2="96" y2="112" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFDF7" />
              <stop offset="1" stopColor="#F3E8D2" />
            </linearGradient>
            <linearGradient id="ppHairGrad" x1="60" y1="18" x2="94" y2="42" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4A2518" />
              <stop offset="1" stopColor="#27120B" />
            </linearGradient>
            <linearGradient id="ppRefScreen" x1="126" y1="58" x2="176" y2="96" gradientUnits="userSpaceOnUse">
              <stop stopColor="#1E40AF" />
              <stop offset="1" stopColor="#0F172A" />
            </linearGradient>
            <filter id="ppRefShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#172554" floodOpacity="0.08" />
            </filter>
          </defs>

          {/* Ambient Glow & Floor Shadow */}
          <ellipse cx="122" cy="92" rx="94" ry="58" fill="url(#ppRefAura)" />
          <ellipse cx="122" cy="152" rx="86" ry="8" fill="#172554" fillOpacity="0.08" />

          {/* Floating Element 1: Lightbulb */}
          <motion.g style={{ transformOrigin: '32px 32px' }} animate={floatA} filter="url(#ppRefShadow)">
            <motion.circle cx="32" cy="32" r="16" fill="#FFD84D" animate={bulbGlow} />
            <rect x="18" y="18" width="28" height="28" rx="9" fill="#FFFFFF" stroke="#E2E8F0" />
            <path
              d="M32 24C29.4 24 27.4 26 27.4 28.5C27.4 30.1 28.3 31.4 29.6 32.2C30 32.5 30.2 33 30.2 33.5V34.2H33.8V33.5C33.8 33 34 32.5 34.4 32.2C35.7 31.4 36.6 30.1 36.6 28.5C36.6 26 34.6 24 32 24Z"
              fill="#FFD84D"
              stroke="#172554"
              strokeWidth="1.2"
            />
            <line x1="30.5" y1="36.2" x2="33.5" y2="36.2" stroke="#172554" strokeWidth="1.4" strokeLinecap="round" />
          </motion.g>

          {/* Floating Element 2: Graduation Cap */}
          <motion.g style={{ transformOrigin: '146px 24px' }} animate={floatB} filter="url(#ppRefShadow)">
            <rect x="130" y="11" width="32" height="26" rx="8.5" fill="#FFFFFF" stroke="#E2E8F0" />
            <path d="M146 17L135.5 21.8L146 26.6L156.5 21.8L146 17Z" fill="#172554" />
            <path d="M139.5 24V28C139.5 29.5 142.4 30.8 146 30.8C149.6 30.8 152.5 29.5 152.5 28V24L146 27L139.5 24Z" fill="#2555E8" />
            <line x1="155" y1="22.2" x2="155" y2="29" stroke="#FFD84D" strokeWidth="1.4" strokeLinecap="round" />
          </motion.g>

          {/* Floating Element 3: Animated Growth Chart */}
          <motion.g style={{ transformOrigin: '204px 40px' }} animate={floatA} filter="url(#ppRefShadow)">
            <rect x="184" y="27" width="40" height="26" rx="8.5" fill="#FFFFFF" stroke="#DCE4FF" />
            <motion.path
              d="M192 43L198 38L203 40.5L211 33.5"
              stroke="#2555E8"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={
                prefersReducedMotion
                  ? undefined
                  : { pathLength: [0.4, 1, 1], transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' } }
              }
            />
            <path d="M207.5 33.5H211V37" stroke="#2555E8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="216" cy="34" r="2.2" fill="#FFD84D" />
          </motion.g>

          {/* === STUDY CHAIR === */}
          <g>
            <line x1="66" y1="126" x2="66" y2="146" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
            <path d="M46 149L66 144L86 149" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="46" cy="150.5" r="2.8" fill="#1E293B" />
            <circle cx="66" cy="150.5" r="2.8" fill="#1E293B" />
            <circle cx="86" cy="150.5" r="2.8" fill="#1E293B" />
            <rect x="38" y="72" width="12" height="44" rx="6" fill="#1E293B" />
            <path d="M44 112V123H62" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="46" y="118" width="42" height="9" rx="4.5" fill="#334155" />
          </g>

          {/* === SEATED STUDENT (Cardigan + Tie + Red Backpack + Round Glasses) === */}
          <g>
            {/* Dark Charcoal Pants */}
            <path
              d="M64 114H94C99 114 102 117 102 122V141"
              stroke="#1E293B"
              strokeWidth="12.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Red & White Sneaker with occasional tap */}
            <motion.g style={{ transformOrigin: '100px 145px' }} animate={footTapMotion}>
              <path d="M95 142.5H111C114 142.5 116 144.8 116 147.2H95V142.5Z" fill="#DC2626" />
              <path d="M110 144.5H115.8C116 145.6 116 146.5 116 147.2H110V144.5Z" fill="#FFFFFF" />
              <rect x="94.5" y="147" width="22" height="2.6" rx="1.2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.6" />
            </motion.g>

            {/* Independent Upper Body / Torso */}
            <motion.g style={{ transformOrigin: '70px 114px' }} animate={torsoMotion}>
              {/* Red Backpack behind student's back */}
              <rect x="48" y="68" width="16" height="35" rx="7" fill="#DC2626" stroke="#991B1B" strokeWidth="1" />
              <rect x="48.5" y="83" width="11" height="14" rx="4" fill="#B91C1C" />

              {/* Back Arm (Cream Sleeve) */}
              <path
                d="M84 79L101 94L117 97"
                stroke="#E7DCC6"
                strokeWidth="8.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Cream Cardigan Torso + V-Neck + Shirt + Navy Tie */}
              <path
                d="M57 80C57 69 65 63 75 63C84 63 91 69 91 80L89 115H59L57 80Z"
                fill="url(#ppCardiganGrad)"
                stroke="#D6C7AA"
                strokeWidth="1"
              />
              {/* Crisp Shirt Collar & Navy Tie */}
              <polygon points="71,63 83,63 78,76" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.8" />
              <polygon points="75.5,65.5 79.5,65.5 80.5,75.5 77.5,79.5 75,75.5" fill="#1E293B" />
              {/* V-neck Dark Trim */}
              <path d="M69.5 63.5L78 79L85.5 63.5" stroke="#334155" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              {/* Red Backpack Strap over Shoulder */}
              <path d="M64 64.5C63.5 76 64 88 65.5 98" stroke="#DC2626" strokeWidth="4.2" strokeLinecap="round" />
              {/* Cardigan Buttons */}
              <circle cx="78" cy="86" r="1.2" fill="#334155" />
              <circle cx="78" cy="95" r="1.2" fill="#334155" />

              {/* Neck */}
              <rect x="71" y="54" width="10" height="10.5" rx="5" fill="#F5BC98" />

              {/* Cute Cartoon Head, Big Expressive Eyes & Round Glasses */}
              <motion.g style={{ transformOrigin: '76px 56px' }} animate={headMotion}>
                {/* Back Ear */}
                <circle cx="60.5" cy="43.5" r="4.2" fill="#F8C6A5" stroke="#D99B78" strokeWidth="0.8" />
                <circle cx="60.8" cy="43.8" r="1.8" fill="#E5A37D" />

                {/* Rounded Pixar-style Face */}
                <path
                  d="M61 38C61 25.5 69.5 19 81 19C91.5 19 98 25.8 98 37.5C98 48.5 91.5 55.5 80.5 55.5C68.5 55.5 61 48.5 61 38Z"
                  fill="#FDE0C9"
                  stroke="#D99B78"
                  strokeWidth="1"
                />

                {/* Neatly Styled Dark-Brown Hair + Top Tuft */}
                <path
                  d="M60 39C59.5 25 69 16.5 81.5 16.5C91 16.5 97.5 22 98.2 29.5C93.5 25.5 87 24.5 80 26.5C73.5 28.5 68.5 32.5 65.8 39C64.2 35.8 61.8 35.8 60 39Z"
                  fill="url(#ppHairGrad)"
                />
                {/* Cute Hair Tuft */}
                <path d="M77 17.5C79 14.2 83.5 14 85 17" stroke="#3B1D12" strokeWidth="2.4" strokeLinecap="round" />

                {/* Expressive Eyebrows */}
                <motion.path
                  d="M71.5 30.8C73.5 29.6 76 29.6 78 30.5"
                  stroke="#27120B"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  animate={prefersReducedMotion ? undefined : { y: isHappy ? -1 : isTyping ? 0.4 : 0 }}
                />
                <motion.path
                  d="M86 30.5C88 29.6 90.5 29.6 92.5 30.8"
                  stroke="#27120B"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  animate={prefersReducedMotion ? undefined : { y: isHappy ? -1 : isTyping ? 0.4 : 0 }}
                />

                {/* Big Expressive Eyes (blink + scan laptop screen) */}
                <motion.g style={{ transformOrigin: '75px 38px' }} animate={eyeBlink}>
                  <circle cx="75" cy="38" r="4.1" fill="#FFFFFF" />
                  <motion.g animate={eyePupilScan}>
                    <circle cx="75.8" cy="38" r="2.6" fill="#1E1B18" />
                    <circle cx="76.7" cy="36.9" r="0.9" fill="#FFFFFF" />
                    <circle cx="74.8" cy="39.1" r="0.45" fill="#FFFFFF" />
                  </motion.g>
                </motion.g>
                <motion.g style={{ transformOrigin: '89px 38px' }} animate={eyeBlink}>
                  <circle cx="89" cy="38" r="4" fill="#FFFFFF" />
                  <motion.g animate={eyePupilScan}>
                    <circle cx="89.8" cy="38" r="2.55" fill="#1E1B18" />
                    <circle cx="90.7" cy="36.9" r="0.9" fill="#FFFFFF" />
                    <circle cx="88.8" cy="39.1" r="0.45" fill="#FFFFFF" />
                  </motion.g>
                </motion.g>

                {/* Signature Round Dark Glasses */}
                <circle cx="75" cy="38" r="5.9" stroke="#27272A" strokeWidth="1.65" />
                <circle cx="89" cy="38" r="5.7" stroke="#27272A" strokeWidth="1.65" />
                <path d="M80.9 37.8C81.8 37.2 82.6 37.2 83.3 37.8" stroke="#27272A" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="62.5" y1="38.5" x2="69" y2="38" stroke="#27272A" strokeWidth="1.4" />

                {/* Rosy Cheeks & Cute Nose */}
                <motion.ellipse
                  cx="70"
                  cy="44.8"
                  rx="3.1"
                  ry="1.6"
                  fill="#FB7185"
                  animate={prefersReducedMotion ? undefined : { fillOpacity: isHappy ? 0.55 : 0.32 }}
                />
                <motion.ellipse
                  cx="93.5"
                  cy="44.8"
                  rx="2.6"
                  ry="1.5"
                  fill="#FB7185"
                  animate={prefersReducedMotion ? undefined : { fillOpacity: isHappy ? 0.55 : 0.32 }}
                />
                <path d="M83 41.2C84.2 42.6 84.2 43.8 82.6 44.3" stroke="#D99B78" strokeWidth="1.2" strokeLinecap="round" />

                {/* Facial Expressions: Happy vs Focused vs Gentle Smile */}
                {isHappy ? (
                  <path
                    d="M78 47.4C80.5 50.8 85 50.6 87 47.2"
                    stroke="#7C2D12"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                ) : isTyping ? (
                  <path
                    d="M79.5 48.4C81.5 49 83.8 48.9 85.4 48.2"
                    stroke="#7C2D12"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M78.8 47.8C81.2 49.8 84.4 49.6 86.2 47.7"
                    stroke="#7C2D12"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                )}
              </motion.g>

              {/* Independent Left & Right Cardigan-Sleeved Arms + Hands Typing */}
              <motion.g style={{ transformOrigin: '72px 77px' }} animate={leftArmMotion}>
                <path
                  d="M71 76L91 93L116 96"
                  stroke="#FFFDF7"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M71 76L91 93L116 96"
                  stroke="#D6C7AA"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.6"
                />
                <ellipse cx="118.5" cy="96" rx="4.5" ry="3.1" fill="#FDE0C9" stroke="#D99B78" strokeWidth="0.9" />
              </motion.g>

              <motion.g style={{ transformOrigin: '78px 77px' }} animate={rightArmMotion}>
                <path
                  d="M78 77L98 91L123 95"
                  stroke="#F5EAD5"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <ellipse cx="125.5" cy="95" rx="4.3" ry="3" fill="#FDE0C9" stroke="#D99B78" strokeWidth="0.9" />
              </motion.g>
            </motion.g>
          </g>

          {/* === DESK & MULTI-STATE LAPTOP SCREEN === */}
          <g>
            <rect x="114" y="105" width="5" height="46" rx="2.5" fill="#CBD5E1" />
            <rect x="200" y="105" width="5" height="46" rx="2.5" fill="#CBD5E1" />
            <rect x="104" y="101" width="110" height="7" rx="3.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />

            <g filter="url(#ppRefShadow)">
              <rect x="115" y="97" width="46" height="4.2" rx="2" fill="#475569" />
              <path d="M156 99L173 61C174 58.5 172.5 56.5 170 56.5H165L150 99H156Z" fill="#0F172A" />

              <motion.polygon
                points="152,97 166,60 131,63 124,97"
                fill="url(#ppRefScreen)"
                animate={prefersReducedMotion ? undefined : { opacity: isTyping ? 0.98 : 0.9 }}
                transition={{ duration: 0.4 }}
              />

              <circle cx="134" cy="67" r="1.2" fill="#F87171" />
              <circle cx="138" cy="66.8" r="1.2" fill="#FBBF24" />
              <circle cx="142" cy="66.6" r="1.2" fill="#34D399" />

              <AnimatePresence mode="wait">
                {activity === 'programming' && (
                  <motion.g
                    key="screen-programming"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <motion.rect
                      x="132"
                      y="72"
                      width="19"
                      height="2.4"
                      rx="1.2"
                      fill="#FFD84D"
                      initial={{ scaleX: 0.2 }}
                      animate={{ scaleX: 1 }}
                      style={{ transformOrigin: '132px 73px' }}
                      transition={{ duration: 0.6 }}
                    />
                    <motion.rect
                      x="131"
                      y="78"
                      width="24"
                      height="2.2"
                      rx="1.1"
                      fill="#93C5FD"
                      initial={{ scaleX: 0.2 }}
                      animate={{ scaleX: 1 }}
                      style={{ transformOrigin: '131px 79px' }}
                      transition={{ duration: 0.7, delay: 0.3 }}
                    />
                    <motion.rect
                      x="130"
                      y="84"
                      width="16"
                      height="2.2"
                      rx="1.1"
                      fill="#34D399"
                      initial={{ scaleX: 0.2 }}
                      animate={{ scaleX: 1 }}
                      style={{ transformOrigin: '130px 85px' }}
                      transition={{ duration: 0.6, delay: 0.6 }}
                    />
                    <motion.rect x="148" y="83.6" width="2" height="3" rx="0.5" fill="#FFD84D" animate={cursorBlink} />
                  </motion.g>
                )}

                {activity === 'learning' && (
                  <motion.g
                    key="screen-learning"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <rect x="132" y="72" width="24" height="3" rx="1.4" fill="#FFFFFF" fillOpacity="0.9" />
                    <rect x="131" y="78" width="20" height="2.2" rx="1.1" fill="#93C5FD" fillOpacity="0.85" />
                    <rect x="130" y="84" width="14" height="2.2" rx="1.1" fill="#93C5FD" fillOpacity="0.65" />
                    <rect x="129" y="90.5" width="23" height="2.6" rx="1.3" fill="#FFFFFF" fillOpacity="0.2" />
                    <motion.rect
                      x="129"
                      y="90.5"
                      width="20"
                      height="2.6"
                      rx="1.3"
                      fill="#FFD84D"
                      initial={{ scaleX: 0.15 }}
                      animate={{ scaleX: 1 }}
                      style={{ transformOrigin: '129px 91.5px' }}
                      transition={{ duration: 1.4, ease: 'easeOut' }}
                    />
                  </motion.g>
                )}

                {activity === 'problem_solving' && (
                  <motion.g
                    key="screen-problem"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <rect x="132" y="72" width="21" height="2.6" rx="1.2" fill="#93C5FD" />
                    <rect x="131" y="78" width="15" height="2.4" rx="1.2" fill="#FFFFFF" fillOpacity="0.75" />
                    <motion.circle
                      cx="144"
                      cy="88"
                      r="5.5"
                      fill="#34D399"
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.5, type: 'spring', stiffness: 260, damping: 16 }}
                    />
                    <motion.path
                      d="M141.5 88L143.3 89.8L146.8 86.2"
                      stroke="#0F172A"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.65, duration: 0.4 }}
                    />
                  </motion.g>
                )}

                {activity === 'career_growth' && (
                  <motion.g
                    key="screen-growth"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <motion.rect x="131" y="85" width="4" height="8" rx="1" fill="#93C5FD" initial={{ scaleY: 0.2 }} animate={{ scaleY: 1 }} style={{ transformOrigin: '133px 93px' }} transition={{ duration: 0.5 }} />
                    <motion.rect x="138" y="80" width="4" height="13" rx="1" fill="#60A5FA" initial={{ scaleY: 0.2 }} animate={{ scaleY: 1 }} style={{ transformOrigin: '140px 93px' }} transition={{ duration: 0.6, delay: 0.15 }} />
                    <motion.rect x="145" y="74" width="4" height="19" rx="1" fill="#FFD84D" initial={{ scaleY: 0.2 }} animate={{ scaleY: 1 }} style={{ transformOrigin: '147px 93px' }} transition={{ duration: 0.7, delay: 0.3 }} />
                    <circle cx="154" cy="74" r="2.2" fill="#34D399" />
                  </motion.g>
                )}

                {activity === 'ai_learning' && (
                  <motion.g
                    key="screen-ai"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <motion.circle cx="136" cy="75" r="3.4" fill="#FFD84D" animate={bulbGlow} />
                    <motion.rect x="142" y="73.5" width="14" height="2.5" rx="1.2" fill="#FFFFFF" initial={{ scaleX: 0.2 }} animate={{ scaleX: 1 }} style={{ transformOrigin: '142px 74.5px' }} transition={{ duration: 0.5 }} />
                    <motion.rect x="131" y="82" width="23" height="2.3" rx="1.1" fill="#93C5FD" initial={{ scaleX: 0.2 }} animate={{ scaleX: 1 }} style={{ transformOrigin: '131px 83px' }} transition={{ duration: 0.7, delay: 0.25 }} />
                    <motion.rect x="130" y="88" width="18" height="2.3" rx="1.1" fill="#34D399" initial={{ scaleX: 0.2 }} animate={{ scaleX: 1 }} style={{ transformOrigin: '130px 89px' }} transition={{ duration: 0.6, delay: 0.5 }} />
                  </motion.g>
                )}
              </AnimatePresence>
            </g>

            {/* Desk Books & Mug */}
            <rect x="178" y="95.5" width="22" height="5.5" rx="1.8" fill="#DC2626" />
            <rect x="180" y="90" width="18" height="5.5" rx="1.8" fill="#FFD84D" />
            <rect x="187" y="78.5" width="10" height="11.5" rx="2.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
            <motion.path
              d="M192 75.5C192 73 194 72.5 194 70"
              stroke="#94A3B8"
              strokeWidth="1.2"
              strokeLinecap="round"
              animate={prefersReducedMotion ? undefined : { opacity: [0.3, 0.8, 0.3], transition: { duration: 2.5, repeat: Infinity } }}
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
