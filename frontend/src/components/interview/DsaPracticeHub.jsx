import { useMemo, useState } from 'react';
import { Code2, ExternalLink, Search } from 'lucide-react';
import { Badge, Card } from '../ui';
import { DSA_PRACTICE_HUB } from '../../data/interviewResourcesData';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

const DIFF_BADGE = {
  Easy: 'success',
  Medium: 'blue',
  Hard: 'yellow',
};

export function DsaPracticeHub() {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DSA_PRACTICE_HUB.filter((item) => {
      const matchesDiff =
        difficulty === 'All' || item.difficulties.includes(difficulty);
      const matchesSearch =
        !q ||
        item.topic.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesDiff && matchesSearch;
    });
  }, [search, difficulty]);

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search DSA topics (Arrays, Graphs, Dynamic Programming)..."
            className="w-full pl-10 pr-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-[#F8FAFF] text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:border-[#2555E8] focus:bg-white transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {DIFFICULTIES.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDifficulty(level)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                difficulty === level
                  ? 'bg-[#2555E8] text-white'
                  : 'bg-[#F6F8FF] text-[#475569] hover:text-[#172554]'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Topic Grid */}
      {filteredTopics.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[#64748B]">
          No DSA topics match your filter.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTopics.map((item) => (
            <Card
              key={item.id}
              className="p-5 flex flex-col justify-between gap-4 bg-white border-slate-200/90"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="w-9 h-9 rounded-xl bg-violet-600/10 text-violet-700 flex items-center justify-center shrink-0">
                    <Code2 className="w-4 h-4" />
                  </span>
                  <div className="flex flex-wrap gap-1 justify-end">
                    {item.difficulties.map((d) => (
                      <Badge key={d} variant={DIFF_BADGE[d] || 'neutral'}>
                        {d}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#172554]">{item.topic}</h2>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  Practice On
                </p>
                <div className="flex flex-wrap gap-2">
                  {item.links.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F6F8FF] border border-slate-200 text-xs font-semibold text-[#172554] hover:border-[#2555E8] hover:text-[#2555E8] transition-colors"
                    >
                      <span>{link.platform}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
