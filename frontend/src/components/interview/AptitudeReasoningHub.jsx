import { useMemo, useState } from 'react';
import { ExternalLink, Search, Calculator } from 'lucide-react';
import { Card } from '../ui';
import { APTITUDE_REASONING_HUB } from '../../data/interviewResourcesData';

export function AptitudeReasoningHub() {
  const [search, setSearch] = useState('');

  const filteredSections = useMemo(() => {
    const q = search.trim().toLowerCase();
    return APTITUDE_REASONING_HUB.map((sec) => ({
      ...sec,
      topics: sec.topics.filter(
        (t) =>
          !q ||
          t.title.toLowerCase().includes(q) ||
          t.platform.toLowerCase().includes(q) ||
          sec.category.toLowerCase().includes(q)
      ),
    })).filter((sec) => sec.topics.length > 0);
  }, [search]);

  return (
    <div className="space-y-5">
      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search aptitude topics (Probability, Puzzles, Grammar)..."
            className="w-full pl-10 pr-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-[#F8FAFF] text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:border-[#2555E8] focus:bg-white transition-colors"
          />
        </div>
        <span className="text-xs text-[#64748B]">
          Curated IndiaBIX &amp; GeeksforGeeks practice sets
        </span>
      </div>

      {/* Category Cards */}
      {filteredSections.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[#64748B]">
          No aptitude topics match your search.
        </Card>
      ) : (
        <div className="space-y-5">
          {filteredSections.map((sec) => (
            <Card key={sec.id} className={`p-5 sm:p-6 space-y-4 ${sec.cardClass}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-white text-[#172554] flex items-center justify-center border border-slate-200/80 shrink-0">
                    <Calculator className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-[#172554]">{sec.category}</h2>
                    <p className="text-xs text-[#64748B]">{sec.description}</p>
                  </div>
                </div>
                <span
                  className={`self-start sm:self-auto text-[11px] font-semibold px-2.5 py-1 rounded-full border ${sec.badgeClass}`}
                >
                  {sec.topics.length} Topics
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {sec.topics.map((topic) => (
                  <a
                    key={topic.url}
                    href={topic.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white rounded-xl border border-slate-200/90 p-3.5 hover:border-[#2555E8] hover:shadow-xs transition-all flex items-center justify-between gap-3 group"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#172554] truncate group-hover:text-[#2555E8] transition-colors">
                        {topic.title}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        Practice on {topic.platform}
                      </p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#2555E8] shrink-0" />
                  </a>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
