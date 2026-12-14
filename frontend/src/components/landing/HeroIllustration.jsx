import { motion, useReducedMotion } from 'framer-motion';

export function HeroIllustration() {
  const prefersReducedMotion = useReducedMotion();

  const gentleFloat = (delay = 0) =>
    prefersReducedMotion
      ? undefined
      : {
          y: [0, -4, 0],
          transition: { duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay },
        };

  const lampGlow = prefersReducedMotion
    ? undefined
    : {
        opacity: [0.55, 0.95, 0.55],
        scale: [0.96, 1.05, 0.96],
        transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
      };

  const penWrite = prefersReducedMotion
    ? undefined
    : {
        x: [0, 3.5, 1, 4.5, 0],
        y: [0, -1, 0.8, -0.6, 0],
        transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
      };

  const steamRise = (delay = 0) =>
    prefersReducedMotion
      ? undefined
      : {
          y: [0, -5, -9],
          opacity: [0, 0.75, 0],
          transition: { duration: 2.6, repeat: Infinity, ease: 'easeOut', delay },
        };

  const eyeBlink = prefersReducedMotion
    ? undefined
    : {
        scaleY: [1, 1, 0.1, 1, 1],
        transition: {
          duration: 4.8,
          repeat: Infinity,
          times: [0, 0.46, 0.49, 0.52, 1],
          ease: 'easeInOut',
        },
      };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="relative w-full max-w-[540px] mx-auto select-none"
    >
      <svg
        viewBox="0 0 560 400"
        className="w-full h-auto overflow-visible"
        fill="none"
        role="img"
        aria-label="Student studying with headphones, laptop, desk lamp, and notes"
      >
        {/* Warm Organic Blob Backdrop */}
        <path
          d="M92 316C62 276 68 190 112 156C150 126 196 140 226 108C260 72 310 68 352 94C384 114 404 106 436 116C484 132 508 188 492 248C480 294 468 316 446 316H92Z"
          fill="#F9B938"
        />

        {/* Subtle Geometric Sparkles */}
        <motion.circle cx="96" cy="144" r="3.5" stroke="#172554" strokeWidth="1.5" animate={gentleFloat(0)} />
        <motion.circle cx="290" cy="128" r="3" stroke="#172554" strokeWidth="1.4" animate={gentleFloat(0.6)} />
        <motion.circle cx="468" cy="134" r="3.8" stroke="#172554" strokeWidth="1.5" animate={gentleFloat(1.1)} />
        <motion.circle cx="484" cy="212" r="2.8" stroke="#172554" strokeWidth="1.4" animate={gentleFloat(0.3)} />
        <motion.path
          d="M258 172L262 168L266 172L262 176Z"
          stroke="#172554"
          strokeWidth="1.3"
          animate={gentleFloat(0.8)}
        />
        <motion.path
          d="M142 222L146 218L150 222L146 226Z"
          stroke="#172554"
          strokeWidth="1.3"
          animate={gentleFloat(1.4)}
        />

        {/* Pinned Study Notes on Wall */}
        {/* Note 1 (Left) */}
        <motion.g animate={gentleFloat(0.2)}>
          <rect x="116" y="70" width="54" height="68" fill="#FFFFFF" stroke="#172554" strokeWidth="1.4" />
          <rect x="108" y="66" width="22" height="8" transform="rotate(-32 108 66)" fill="#2555E8" />
          <rect x="155" y="61" width="20" height="8" transform="rotate(30 155 61)" fill="#FFFFFF" stroke="#172554" strokeWidth="1.1" />
          <line x1="125" y1="86" x2="152" y2="86" stroke="#64748B" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="125" y1="95" x2="160" y2="95" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="125" y1="104" x2="156" y2="104" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="125" y1="113" x2="146" y2="113" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="125" y1="122" x2="158" y2="122" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
        </motion.g>

        {/* Note 2 (Middle) */}
        <motion.g animate={gentleFloat(0.9)}>
          <rect x="196" y="88" width="56" height="72" fill="#FFFFFF" stroke="#172554" strokeWidth="1.4" />
          <rect x="236" y="81" width="22" height="8" transform="rotate(32 236 81)" fill="#2555E8" />
          <rect x="188" y="152" width="20" height="8" transform="rotate(35 188 152)" fill="#FFFFFF" stroke="#172554" strokeWidth="1.1" />
          <line x1="206" y1="106" x2="236" y2="106" stroke="#64748B" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="206" y1="116" x2="242" y2="116" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="206" y1="126" x2="232" y2="126" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="206" y1="136" x2="240" y2="136" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="206" y1="146" x2="228" y2="146" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
        </motion.g>

        {/* Note 3 (Right) */}
        <motion.g animate={gentleFloat(0.5)}>
          <rect x="372" y="92" width="56" height="72" fill="#FFFFFF" stroke="#172554" strokeWidth="1.4" />
          <rect x="394" y="79" width="9" height="22" transform="rotate(10 394 79)" fill="#2555E8" />
          <line x1="382" y1="112" x2="414" y2="112" stroke="#64748B" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="382" y1="122" x2="418" y2="122" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="382" y1="132" x2="408" y2="132" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="382" y1="142" x2="416" y2="142" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="382" y1="152" x2="404" y2="152" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
        </motion.g>

        {/* === STUDENT AT DESK === */}
        <g>
          {/* Back Hair */}
          <path
            d="M286 176C282 150 302 134 326 134C348 134 364 152 362 184L374 232H280L286 176Z"
            fill="#172554"
          />

          {/* Shoulders & Crisp T-shirt with Cobalt/Navy Trim */}
          <path
            d="M266 232C274 214 294 206 318 206C344 206 368 216 378 236L388 262L356 274L352 316H276L272 272L248 258L266 232Z"
            fill="#FFFFFF"
            stroke="#172554"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Collar & Sleeve Trim */}
          <path d="M300 207C306 218 328 218 334 207" stroke="#2555E8" strokeWidth="4" strokeLinecap="round" />
          <path d="M249 257L272 271" stroke="#2555E8" strokeWidth="4" strokeLinecap="round" />
          <path d="M357 273L387 261" stroke="#2555E8" strokeWidth="4" strokeLinecap="round" />

          {/* Neck */}
          <rect x="307" y="186" width="20" height="24" rx="8" fill="#C97A5B" stroke="#172554" strokeWidth="1.4" />

          {/* Head & Face */}
          <g>
            <path
              d="M292 162C292 146 303 138 318 138C333 138 342 147 342 163C342 178 332 190 317 190C302 190 292 178 292 162Z"
              fill="#D48466"
              stroke="#172554"
              strokeWidth="1.5"
            />
            {/* Hair Swoop */}
            <path
              d="M291 161C291 143 304 135 319 135C332 135 341 142 342 152C334 147 325 147 315 150C305 153 298 158 291 161Z"
              fill="#172554"
            />
            {/* Eyebrows & Blinking Eyes */}
            <path d="M301 157C304 155.5 307 155.5 309 156.5" stroke="#172554" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M319 156.5C321 155.5 324 155.5 327 157" stroke="#172554" strokeWidth="1.5" strokeLinecap="round" />

            <motion.ellipse cx="305" cy="163" rx="2.3" ry="2.6" fill="#172554" style={{ transformOrigin: '305px 163px' }} animate={eyeBlink} />
            <motion.ellipse cx="323" cy="163" rx="2.3" ry="2.6" fill="#172554" style={{ transformOrigin: '323px 163px' }} animate={eyeBlink} />

            {/* Nose & Warm Smile */}
            <path d="M312 165L310 171L314 172" stroke="#172554" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M309 178C313 181 319 180.5 322 177" stroke="#172554" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* Headphones */}
          <path
            d="M292 158C292 138 308 128 325 131C339 134 348 146 347 162"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M292 158C292 138 308 128 325 131C339 134 348 146 347 162"
            stroke="#172554"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Right Ear Cup */}
          <ellipse cx="342" cy="165" rx="9" ry="12" fill="#FFFFFF" stroke="#172554" strokeWidth="1.5" />
          <ellipse cx="342" cy="165" rx="5.5" ry="8" fill="#2555E8" />
          {/* Headphone Cord */}
          <path d="M337 177C334 198 320 218 318 240" stroke="#172554" strokeWidth="1" fill="none" />
          <path d="M298 182C298 206 312 222 310 245" stroke="#172554" strokeWidth="1" fill="none" />

          {/* Left Arm (viewer's right, resting naturally on desk) */}
          <path
            d="M376 263L399 297C403 304 400 315 390 316H328C323 316 320 312 321 307C322 303 326 301 331 301H372L356 273Z"
            fill="#C97A5B"
            stroke="#172554"
            strokeWidth="1.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Right Arm (viewer's left, extending smoothly from sleeve to writing hand) */}
          <path
            d="M251 259L235 294C231 303 238 313 249 315L271 317C276 317 279 313 279 308C279 304 276 301 271 300L254 296L271 270Z"
            fill="#C97A5B"
            stroke="#172554"
            strokeWidth="1.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>

        {/* === DESK SURFACE === */}
        <polygon
          points="56,316 504,316 534,376 26,376"
          fill="#FEE3B8"
          stroke="#172554"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Notebook / Paper Sheet + Animated Pen */}
        <g>
          <polygon
            points="250,322 362,322 372,344 242,344"
            fill="#FFFFFF"
            stroke="#172554"
            strokeWidth="1.3"
          />
          <line x1="258" y1="329" x2="348" y2="329" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="254" y1="336" x2="338" y2="336" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />

          {/* Writing Hand & Pen */}
          <motion.g animate={penWrite}>
            <path
              d="M262 316C262 311 267 308 273 309C279 310 284 313 284 317C284 320 279 322 273 322C267 322 262 320 262 316Z"
              fill="#C97A5B"
              stroke="#172554"
              strokeWidth="1.3"
            />
            <line x1="264" y1="294" x2="279" y2="328" stroke="#2555E8" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="278" y1="326" x2="280" y2="330" stroke="#172554" strokeWidth="2" strokeLinecap="round" />
            {/* Thumb/fingers gripping pen */}
            <path d="M270 312C273 311 277 312 278 315" stroke="#172554" strokeWidth="1.2" strokeLinecap="round" />
          </motion.g>
        </g>

        {/* === ARTICULATED DESK LAMP === */}
        <g>
          {/* Base */}
          <ellipse cx="102" cy="364" rx="26" ry="7" fill="#172554" />
          <ellipse cx="102" cy="361" rx="22" ry="5.5" fill="#2555E8" stroke="#172554" strokeWidth="1.3" />
          {/* Arms & Joints */}
          <line x1="102" y1="360" x2="78" y2="278" stroke="#172554" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="78" y1="278" x2="146" y2="198" stroke="#172554" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="146" y1="198" x2="176" y2="208" stroke="#172554" strokeWidth="3" strokeLinecap="round" />
          <circle cx="78" cy="278" r="4.5" fill="#FFD84D" stroke="#172554" strokeWidth="1.5" />
          <circle cx="146" cy="198" r="4.5" fill="#FFD84D" stroke="#172554" strokeWidth="1.5" />
          {/* Lamp Shade */}
          <path
            d="M158 228C160 206 176 196 192 204C204 210 208 222 206 232L158 228Z"
            fill="#2555E8"
            stroke="#172554"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Glowing Bulb & Light Rays */}
          <motion.g animate={lampGlow} style={{ transformOrigin: '182px 236px' }}>
            <circle cx="182" cy="233" r="6" fill="#FFD84D" stroke="#172554" strokeWidth="1.2" />
            <line x1="168" y1="242" x2="162" y2="250" stroke="#172554" strokeWidth="1.3" strokeLinecap="round" />
            <line x1="176" y1="244" x2="174" y2="253" stroke="#172554" strokeWidth="1.3" strokeLinecap="round" />
            <line x1="186" y1="244" x2="188" y2="253" stroke="#172554" strokeWidth="1.3" strokeLinecap="round" />
            <line x1="194" y1="242" x2="200" y2="250" stroke="#172554" strokeWidth="1.3" strokeLinecap="round" />
          </motion.g>
        </g>

        {/* === OPEN LAPTOP ON LEFT === */}
        <g>
          {/* Screen Lid */}
          <polygon
            points="116,268 176,292 174,356 128,332"
            fill="#DCE7FF"
            stroke="#172554"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Apple/AI Dot on Lid */}
          <circle cx="148" cy="312" r="4" fill="#FFFFFF" stroke="#172554" strokeWidth="1.2" />
          {/* Keyboard Base */}
          <polygon
            points="174,356 244,334 198,314 148,332"
            fill="#E2E8F0"
            stroke="#172554"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Keyboard Lines */}
          <line x1="176" y1="336" x2="210" y2="324" stroke="#64748B" strokeWidth="1.2" />
          <line x1="184" y1="341" x2="218" y2="329" stroke="#64748B" strokeWidth="1.2" />
          <line x1="192" y1="346" x2="226" y2="334" stroke="#64748B" strokeWidth="1.2" />
        </g>

        {/* === STEAMING COFFEE CUP === */}
        <g>
          <ellipse cx="384" cy="358" rx="20" ry="5.5" fill="#FFFFFF" stroke="#172554" strokeWidth="1.3" />
          <path
            d="M369 338H397L393 356C392 359 374 359 373 356L369 338Z"
            fill="#FFFFFF"
            stroke="#172554"
            strokeWidth="1.4"
          />
          <ellipse cx="383" cy="338" rx="14" ry="3.5" fill="#172554" />
          <path d="M396 342C403 342 403 351 395 351" stroke="#172554" strokeWidth="1.4" strokeLinecap="round" />
          {/* Steam */}
          <motion.path d="M377 332C375 327 379 324 377 319" stroke="#172554" strokeWidth="1.2" strokeLinecap="round" animate={steamRise(0)} />
          <motion.path d="M383 331C381 326 385 323 383 318" stroke="#172554" strokeWidth="1.2" strokeLinecap="round" animate={steamRise(0.8)} />
          <motion.path d="M389 332C387 327 391 324 389 319" stroke="#172554" strokeWidth="1.2" strokeLinecap="round" animate={steamRise(1.5)} />
        </g>

        {/* === STACKED BOOKS & POTTED PLANT === */}
        <g>
          {/* Bottom Book */}
          <rect x="414" y="340" width="84" height="16" rx="2" fill="#2555E8" stroke="#172554" strokeWidth="1.5" />
          <line x1="422" y1="348" x2="486" y2="348" stroke="#93C5FD" strokeWidth="1.4" />
          {/* Middle Book */}
          <rect x="424" y="324" width="82" height="16" rx="5" fill="#FFD84D" stroke="#172554" strokeWidth="1.5" />
          <path d="M432 329H496" stroke="#172554" strokeWidth="1.3" />
          <path d="M432 335H496" stroke="#172554" strokeWidth="1.3" />
          {/* Top Book */}
          <rect x="408" y="314" width="86" height="10" rx="2" fill="#172554" stroke="#172554" strokeWidth="1.4" />

          {/* Plant Pot */}
          <path d="M446 292H474L470 314H450L446 292Z" fill="#475569" stroke="#172554" strokeWidth="1.4" />
          {/* Leaves */}
          <path d="M460 292C452 280 450 266 460 258C470 266 468 280 460 292Z" fill="#2555E8" stroke="#172554" strokeWidth="1.4" />
          <path d="M456 292C446 284 442 274 448 266C456 272 458 282 456 292Z" fill="#60A5FA" stroke="#172554" strokeWidth="1.3" />
          <path d="M464 292C474 284 478 274 472 266C464 272 462 282 464 292Z" fill="#60A5FA" stroke="#172554" strokeWidth="1.3" />
        </g>
      </svg>
    </motion.div>
  );
}
