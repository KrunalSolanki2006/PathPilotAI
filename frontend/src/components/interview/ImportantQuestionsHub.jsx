import { useMemo, useState } from 'react';
import { ExternalLink, Search, BookOpen } from 'lucide-react';
import { Card } from '../ui';
import { IMPORTANT_QUESTIONS_HUB } from '../../data/interviewResourcesData';

export function ImportantQuestionsHub() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return IMPORTANT_QUESTIONS_HUB.filter(
      (cat) => selectedCategory === 'all' || cat.id === selectedCategory
    )
      .map((cat) => ({
        ...cat,
        resources: cat.resources.filter(
          (r) =>
            !q ||
            r.title.toLowerCase().includes(q) ||
            r.platform.toLowerCase().includes(q) ||
            r.description.toLowerCase().includes(q)
        ),
      }))
      .filter((cat) => cat.resources.length > 0);
  }, [selectedCategory, search]);

  return (
    <div className="space-y-5">
      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search topics, platforms (GeeksforGeeks, InterviewBit)..."
              className="w-full pl-10 pr-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-[#F8FAFF] text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:border-[#2555E8] focus:bg-white transition-colors"
            />
          </div>
          <span className="text-xs text-[#64748B]">
            Curated external guides open in a new tab
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#2555E8] text-white'
                : 'bg-[#F6F8FF] text-[#475569] hover:text-[#172554]'
            }`}
          >
            All Categories
          </button>
          {IMPORTANT_QUESTIONS_HUB.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#2555E8] text-white'
                  : 'bg-[#F6F8FF] text-[#475569] hover:text-[#172554]'
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>
      </div>

      {/* Category Sections */}
      {filteredCategories.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[#64748B]">
          No curated resources match your search.
        </Card>
      ) : (
        <div className="space-y-5">
          {filteredCategories.map((cat) => (
            <Card key={cat.id} className={`p-5 sm:p-6 space-y-4 ${cat.accent}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-[#172554]">{cat.title}</h2>
                  <p className="text-xs text-[#64748B] mt-0.5">{cat.description}</p>
                </div>
                <span
                  className={`self-start sm:self-auto text-[11px] font-semibold px-2.5 py-1 rounded-full border ${cat.badgeClass}`}
                >
                  {cat.resources.length} Resource{cat.resources.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {cat.resources.map((res) => (
                  <a
                    key={res.url}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white rounded-xl border border-slate-200/90 p-4 hover:border-[#2555E8] hover:shadow-sm transition-all flex flex-col justify-between gap-3 group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2555E8]">
                          <BookOpen className="w-3.5 h-3.5" />
                          {res.platform}
                        </span>
                        <span className="text-[10px] font-semibold text-[#64748B] bg-slate-100 px-2 py-0.5 rounded-md">
                          {res.level}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[#172554] group-hover:text-[#2555E8] transition-colors">
                        {res.title}
                      </h3>
                      <p className="text-xs text-[#64748B] leading-relaxed">
                        {res.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2555E8]">
                      Open Practice Guide
                      <ExternalLink className="w-3.5 h-3.5" />
                    </span>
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
