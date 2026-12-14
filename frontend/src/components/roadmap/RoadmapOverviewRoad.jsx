import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Sparkles,
  AlertCircle,
  Flag,
  Compass,
  Code2,
  BookOpen,
  Rocket,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const STATUS_STYLE = {
  completed: {
    pinFill: '#10B981',
    ring: '#A7F3D0',
    pillBorder: 'border-emerald-200',
    pillDot: 'bg-emerald-500',
    label: 'Completed',
  },
  in_progress: {
    pinFill: '#2555E8',
    ring: '#BFDBFE',
    pillBorder: 'border-[#2555E8]/40',
    pillDot: 'bg-[#2555E8]',
    label: 'In Progress',
  },
  needs_revision: {
    pinFill: '#F59E0B',
    ring: '#FDE68A',
    pillBorder: 'border-amber-200',
    pillDot: 'bg-amber-500',
    label: 'Revision',
  },
  not_started: {
    pinFill: '#475569',
    ring: '#E2E8F0',
    pillBorder: 'border-slate-200',
    pillDot: 'bg-slate-400',
    label: 'Upcoming',
  },
};

const MILESTONE_ICONS = [Compass, BookOpen, Code2, Layers, Rocket, Flag];

/**
 * Generates a clean serpentine S-curve road layout for N tasks on desktop.
 * Uses 3 milestones per row, alternating left-to-right and right-to-left.
 */
function buildSerpentineLayout(tasks) {
  const cols = 3;
  const viewWidth = 1000;
  const colXs = [200, 500, 800];

  // Pin sits above road (y-72 to y); card sits cleanly below road (y+28 to y+104).
  // rowGap = 232 guarantees ~56px of open canvas between row N's card and row N+1's pin.
  const topPad = 105;
  const rowGap = 232;
  const rows = Math.max(1, Math.ceil(tasks.length / cols));
  const viewHeight = topPad + (rows - 1) * rowGap + 132;

  let pathD = `M 55 ${topPad}`;
  for (let r = 0; r < rows; r += 1) {
    const y = topPad + r * rowGap;
    const isEven = r % 2 === 0;
    const rowEndX = isEven ? 885 : 115;

    pathD += ` L ${rowEndX} ${y}`;

    if (r < rows - 1) {
      const nextY = topPad + (r + 1) * rowGap;
      const turnX = isEven ? 950 : 50;
      const midTurnY = (y + nextY) / 2;
      pathD += ` C ${turnX} ${y}, ${turnX} ${midTurnY}, ${turnX} ${midTurnY}`;
      pathD += ` C ${turnX} ${nextY}, ${rowEndX} ${nextY}, ${rowEndX} ${nextY}`;
    } else {
      const exitX = isEven ? 955 : 45;
      pathD += ` L ${exitX} ${y}`;
    }
  }

  const lastRowEven = (rows - 1) % 2 === 0;
  const endMarker = {
    x: lastRowEven ? 955 : 45,
    y: topPad + (rows - 1) * rowGap,
  };

  const nodes = tasks.map((task, idx) => {
    const row = Math.floor(idx / cols);
    const posInRow = idx % cols;
    const isEven = row % 2 === 0;
    const colIndex = isEven ? posInRow : cols - 1 - posInRow;
    const x = colXs[colIndex];
    const y = topPad + row * rowGap;

    return {
      task,
      index: idx,
      x,
      y,
    };
  });

  return {
    viewWidth,
    viewHeight,
    startMarker: { x: 55, y: topPad },
    endMarker,
    pathD,
    nodes,
  };
}

function StatusPinIcon({ status, index }) {
  if (status === 'completed') {
    return <CheckCircle2 className="w-4 h-4" strokeWidth={2.4} />;
  }
  if (status === 'in_progress') {
    return <Sparkles className="w-4 h-4" strokeWidth={2.2} />;
  }
  if (status === 'needs_revision') {
    return <AlertCircle className="w-4 h-4" strokeWidth={2.2} />;
  }
  const Icon = MILESTONE_ICONS[index % MILESTONE_ICONS.length];
  return <Icon className="w-4 h-4" strokeWidth={2} />;
}

export function RoadmapOverviewRoad({
  roadmap,
  selectedTaskId,
  onSelectTask,
  collapsed = false,
  onToggleCollapse,
}) {
  const shouldReduceMotion = useReducedMotion();
  const tasks = roadmap?.tasks || [];

  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const inProgressCount = tasks.filter((t) => t.status === 'in_progress').length;
  const revisionCount = tasks.filter((t) => t.status === 'needs_revision').length;
  const progressPct = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  const layout = useMemo(() => buildSerpentineLayout(tasks), [tasks]);

  if (!tasks.length) return null;

  return (
    <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* SaaS Top Bar */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#2555E8]/10 text-[#2555E8]">
              <Compass className="w-3.5 h-3.5" />
              Visual Journey Map
            </span>
            {roadmap.careerTitle && (
              <span className="text-xs font-medium text-[#64748B]">
                Track: <span className="font-semibold text-[#172033]">{roadmap.careerTitle}</span>
              </span>
            )}
            <span className="text-xs text-slate-300">•</span>
            <span className="text-xs font-medium text-[#64748B]">
              v{roadmap.version}
            </span>
          </div>
          <h2 className="mt-1 text-base sm:text-lg font-bold text-[#172554] font-heading truncate">
            {roadmap.title}
          </h2>
        </div>

        {/* Right: Legend + Progress + Collapse */}
        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="hidden sm:flex items-center gap-3 text-[11px] font-medium text-[#64748B] bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Done ({completedCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#2555E8]" />
              Active ({inProgressCount})
            </span>
            {revisionCount > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Revision ({revisionCount})
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-500" />
              Upcoming
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold text-[#172554] tabular-nums">
              {progressPct}%
            </span>
            <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2555E8] rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#64748B] hover:text-[#172033] hover:bg-slate-100 transition-colors"
            >
              {collapsed ? (
                <>
                  Expand Map <ChevronDown className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Collapse <ChevronUp className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {!collapsed && (
        <>
          {/* Desktop / Tablet Dotted SaaS Canvas with Winding Road + Sharp HTML Pin Overlays */}
          <div
            className="hidden md:block px-6 py-5 overflow-x-auto"
            style={{
              backgroundColor: '#F8FAFF',
              backgroundImage:
                'radial-gradient(circle, #CBD5E1 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          >
            <div
              className="relative mx-auto"
              style={{ minWidth: '780px', maxWidth: '1000px' }}
            >
              <div
                className="relative w-full"
                style={{
                  aspectRatio: `${layout.viewWidth} / ${layout.viewHeight}`,
                }}
              >
                {/* Vector Road & Pins */}
                <svg
                  viewBox={`0 0 ${layout.viewWidth} ${layout.viewHeight}`}
                  className="w-full h-full select-none"
                  role="img"
                  aria-label="Visual learning roadmap milestone path"
                >
                  <defs>
                    <filter id="roadShadow" x="-10%" y="-10%" width="120%" height="120%">
                      <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#172554" floodOpacity="0.12" />
                    </filter>
                    <filter id="pinShadow" x="-30%" y="-30%" width="160%" height="160%">
                      <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#0F172A" floodOpacity="0.18" />
                    </filter>
                  </defs>

                  {/* Subtle outer road shoulder */}
                  <path
                    d={layout.pathD}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="44"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Main deep-navy asphalt road */}
                  <path
                    d={layout.pathD}
                    fill="none"
                    stroke="#172554"
                    strokeWidth="34"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#roadShadow)"
                  />

                  {/* Crisp white dashed center markings */}
                  <path
                    d={layout.pathD}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeDasharray="10 10"
                    strokeLinecap="round"
                    opacity="0.88"
                  />

                  {/* Start & Finish Terminal Dots */}
                  <g transform={`translate(${layout.startMarker.x}, ${layout.startMarker.y})`}>
                    <circle r="9" fill="#FFD84D" stroke="#172554" strokeWidth="3" />
                  </g>
                  <g transform={`translate(${layout.endMarker.x}, ${layout.endMarker.y})`}>
                    <circle r="9" fill="#10B981" stroke="#FFFFFF" strokeWidth="3" />
                  </g>

                  {/* Pin Markers on SVG */}
                  {layout.nodes.map(({ task, index, x, y }) => {
                    const style = STATUS_STYLE[task.status] || STATUS_STYLE.not_started;
                    const isSelected = selectedTaskId === task._id;
                    const stepNum = String(index + 1).padStart(2, '0');

                    return (
                      <g
                        key={task._id}
                        transform={`translate(${x}, ${y})`}
                        className="cursor-pointer"
                        onClick={() => onSelectTask(task._id)}
                      >
                        {/* Active yellow halo */}
                        {isSelected && (
                          <circle
                            cx="0"
                            cy="-41"
                            r="31"
                            fill="#FFD84D"
                            opacity="0.45"
                          />
                        )}

                        {/* Anchor node on road */}
                        <circle
                          cx="0"
                          cy="0"
                          r="6.5"
                          fill={isSelected ? '#FFD84D' : '#FFFFFF'}
                          stroke="#172554"
                          strokeWidth="2.5"
                        />

                        {/* Teardrop Map Pin */}
                        <path
                          d="M 0 -5 C -14 -20 -23 -30 -23 -43 A 23 23 0 1 1 23 -43 C 23 -30 14 -20 0 -5 Z"
                          fill={style.pinFill}
                          stroke={isSelected ? '#FFD84D' : '#FFFFFF'}
                          strokeWidth={isSelected ? '3.5' : '2.5'}
                          filter="url(#pinShadow)"
                        />

                        {/* Inner subtle circle */}
                        <circle
                          cx="0"
                          cy="-43"
                          r="15"
                          fill="rgba(255,255,255,0.22)"
                        />

                        {/* Step badge */}
                        <g transform="translate(18, -62)">
                          <rect
                            x="-11"
                            y="-9"
                            width="22"
                            height="18"
                            rx="9"
                            fill="#172554"
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                          />
                          <text
                            x="0"
                            y="3.5"
                            textAnchor="middle"
                            fill="#FFD84D"
                            fontSize="9"
                            fontWeight="700"
                          >
                            {stepNum}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </svg>

                {/* Crisp HTML Icon + Label Overlays aligned 1:1 with SVG coordinates */}
                {layout.nodes.map(({ task, index, x, y }) => {
                  const style = STATUS_STYLE[task.status] || STATUS_STYLE.not_started;
                  const isSelected = selectedTaskId === task._id;
                  const leftPct = (x / layout.viewWidth) * 100;
                  const pinCenterTopPct = ((y - 43) / layout.viewHeight) * 100;
                  const cardTopPct = ((y + 28) / layout.viewHeight) * 100;

                  return (
                    <div key={task._id}>
                      {/* Crisp Lucide Icon centered in the pin */}
                      <button
                        type="button"
                        onClick={() => onSelectTask(task._id)}
                        aria-label={`Step ${index + 1}: ${task.title}`}
                        className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-white focus:outline-none"
                        style={{ left: `${leftPct}%`, top: `${pinCenterTopPct}%` }}
                      >
                        <StatusPinIcon status={task.status} index={index} />
                      </button>

                      {/* Razor-sharp SaaS Milestone Pill Card placed cleanly below the road */}
                      <button
                        type="button"
                        onClick={() => onSelectTask(task._id)}
                        style={{ left: `${leftPct}%`, top: `${cardTopPct}%` }}
                        className={`absolute -translate-x-1/2 w-[232px] px-3.5 py-2.5 rounded-xl border text-left transition-all duration-150 ${
                          isSelected
                            ? 'bg-white border-[#2555E8] shadow-md ring-2 ring-[#2555E8]/15 z-10'
                            : `bg-white/95 ${style.pillBorder} shadow-xs hover:border-[#2555E8]/60 hover:shadow-sm`
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B] whitespace-nowrap shrink-0">
                            <span className={`w-1.5 h-1.5 rounded-full ${style.pillDot}`} />
                            Step {String(index + 1).padStart(2, '0')}
                          </span>
                          {task.estimatedDuration && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#64748B] truncate max-w-[128px]">
                              <Clock className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">{task.estimatedDuration}</span>
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-semibold text-[#172033] truncate">
                          {task.title}
                        </p>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mobile Compact Vertical Road Timeline */}
          <div className="md:hidden bg-[#F8FAFF] px-4 py-5">
            <div className="relative pl-8 space-y-3.5">
              <div className="absolute left-3.5 top-2 bottom-2 w-2.5 -translate-x-1/2 rounded-full bg-[#172554]" />
              <div className="absolute left-3.5 top-3 bottom-3 w-0.5 -translate-x-1/2 border-l-2 border-dashed border-white/80" />

              {tasks.map((task, idx) => {
                const style = STATUS_STYLE[task.status] || STATUS_STYLE.not_started;
                const isSelected = selectedTaskId === task._id;
                return (
                  <motion.button
                    key={task._id}
                    type="button"
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.025 }}
                    onClick={() => onSelectTask(task._id)}
                    className={`relative w-full text-left rounded-xl p-3.5 border transition-all ${
                      isSelected
                        ? 'bg-white border-[#2555E8] shadow-sm ring-2 ring-[#2555E8]/15'
                        : 'bg-white border-slate-200/90'
                    }`}
                  >
                    <span
                      className="absolute -left-8 top-4 w-7 h-7 rounded-full flex items-center justify-center text-white border-2 border-white shadow-xs"
                      style={{ backgroundColor: style.pinFill }}
                    >
                      <StatusPinIcon status={task.status} index={idx} />
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#2555E8]">
                        STEP {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] font-semibold text-[#64748B]">
                        {style.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#172033]">
                      {task.title}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
