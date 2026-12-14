import { ArrowRight, ArrowDown, GitBranch } from 'lucide-react';

export function TopicDiagram({ diagram }) {
  if (!diagram || !Array.isArray(diagram.nodes) || diagram.nodes.length === 0) {
    return null;
  }

  const { type = 'flow', title, nodes } = diagram;

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-[#F6F8FF] border border-[#CBD5E1] space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-[#2555E8] text-white flex items-center justify-center">
            <GitBranch className="w-4 h-4" />
          </span>
          <h3 className="text-sm font-bold text-[#172554]">
            {title || 'Conceptual Diagram'}
          </h3>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
          {type} view
        </span>
      </div>

      {/* Layers / Stack Diagram */}
      {type === 'layers' && (
        <div className="space-y-2 max-w-xl mx-auto">
          {nodes.map((node, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div
                className={`w-full px-4 py-3 rounded-xl border text-center transition-colors ${
                  node.highlight
                    ? 'bg-[#2555E8] text-white border-[#2555E8] shadow-sm'
                    : 'bg-white text-[#172554] border-[#CBD5E1]'
                }`}
              >
                <p className="text-xs font-extrabold">{node.label}</p>
                {node.sublabel && (
                  <p
                    className={`text-[11px] mt-0.5 ${
                      node.highlight ? 'text-blue-100' : 'text-[#64748B]'
                    }`}
                  >
                    {node.sublabel}
                  </p>
                )}
              </div>
              {idx < nodes.length - 1 && (
                <ArrowDown className="w-4 h-4 text-[#2555E8] my-1" />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Comparison Diagram */}
      {type === 'comparison' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {nodes.map((node, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border ${
                node.highlight
                  ? 'bg-[#172554] text-white border-[#172554]'
                  : 'bg-white text-[#172554] border-[#CBD5E1]'
              }`}
            >
              <p
                className={`text-xs font-extrabold ${
                  node.highlight ? 'text-[#FFD84D]' : 'text-[#2555E8]'
                }`}
              >
                {node.label}
              </p>
              {node.sublabel && (
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    node.highlight ? 'text-blue-100' : 'text-[#475569]'
                  }`}
                >
                  {node.sublabel}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tree Hierarchy Diagram */}
      {type === 'tree' && (
        <div className="space-y-3">
          <div className="flex justify-center">
            <div className="px-5 py-3 rounded-xl bg-[#172554] text-white text-center shadow-sm">
              <p className="text-xs font-extrabold text-[#FFD84D]">{nodes[0].label}</p>
              {nodes[0].sublabel && (
                <p className="text-[11px] text-blue-100 mt-0.5">{nodes[0].sublabel}</p>
              )}
            </div>
          </div>
          {nodes.length > 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
              {nodes.slice(1).map((node, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white border border-[#CBD5E1] text-center"
                >
                  <p className="text-xs font-bold text-[#172554]">{node.label}</p>
                  {node.sublabel && (
                    <p className="text-[11px] text-[#64748B] mt-0.5">{node.sublabel}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Flow or Cycle Diagram */}
      {(type === 'flow' || type === 'cycle') && (
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2">
          {nodes.map((node, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row items-center gap-2">
              <div
                className={`px-4 py-3 rounded-xl border min-w-[140px] text-center ${
                  node.highlight
                    ? 'bg-[#2555E8] text-white border-[#2555E8] shadow-sm'
                    : 'bg-white text-[#172554] border-[#CBD5E1]'
                }`}
              >
                <p className="text-xs font-extrabold">{node.label}</p>
                {node.sublabel && (
                  <p
                    className={`text-[11px] mt-0.5 ${
                      node.highlight ? 'text-blue-100' : 'text-[#64748B]'
                    }`}
                  >
                    {node.sublabel}
                  </p>
                )}
              </div>
              {idx < nodes.length - 1 && (
                <>
                  <ArrowRight className="w-4 h-4 text-[#2555E8] hidden sm:block shrink-0" />
                  <ArrowDown className="w-4 h-4 text-[#2555E8] sm:hidden shrink-0" />
                </>
              )}
            </div>
          ))}
          {type === 'cycle' && (
            <span className="text-[11px] font-bold text-[#2555E8] px-2.5 py-1 rounded-full bg-[#FFD84D]/40">
              ↺ Repeats iteratively
            </span>
          )}
        </div>
      )}
    </div>
  );
}
