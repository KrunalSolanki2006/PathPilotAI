import { useEffect, useState } from 'react';
import { Code2, Lightbulb, Eye, Send, Info } from 'lucide-react';
import { Badge, Button, Card, Dropdown, EmptyState, Input } from '../ui';
import { studentService } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';

const DSA_CATEGORIES = [
  { label: 'All DSA Topics', value: 'all' },
  { label: 'Arrays', value: 'Arrays' },
  { label: 'Strings', value: 'Strings' },
  { label: 'Searching', value: 'Searching' },
  { label: 'Sorting', value: 'Sorting' },
  { label: 'Linked Lists', value: 'Linked Lists' },
  { label: 'Stacks and Queues', value: 'Stacks and Queues' },
  { label: 'Trees', value: 'Trees' },
  { label: 'Graphs', value: 'Graphs' },
  { label: 'Recursion', value: 'Recursion' },
  { label: 'Backtracking', value: 'Backtracking' },
  { label: 'Dynamic Programming', value: 'Dynamic Programming' },
];

export function CodingPracticeTab() {
  const toast = useToast();
  const [category, setCategory] = useState('all');
  const [problems, setProblems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showHints, setShowHints] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [codeDraft, setCodeDraft] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadProblems = async () => {
    setLoading(true);
    try {
      const res = await studentService.getQuestions({
        questionType: 'coding',
        dsaCategory: category,
        limit: 30,
      });
      const list = res.data.questions || [];
      setProblems(list);
      setSelected(list[0] || null);
      setShowHints(false);
      setShowSolution(false);
      setCodeDraft('');
      setGithubUrl('');
    } catch {
      setProblems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProblems();
  }, [category]);

  const handleSaveSubmission = async (e) => {
    e.preventDefault();
    if (!selected) return;
    if (!codeDraft.trim() && !githubUrl.trim()) {
      toast.error('Please write your solution or provide a GitHub link.');
      return;
    }

    setSubmitting(true);
    try {
      await studentService.submitAssessment({
        attemptType: 'coding',
        answers: [
          {
            questionId: selected._id,
            codeSubmission: codeDraft,
            githubUrl,
          },
        ],
      });
      toast.success('Your solution and GitHub link have been saved.');
    } catch (err) {
      toast.error(err.message || 'Unable to save submission.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="sm:w-72">
          <Dropdown
            label="DSA Category"
            options={DSA_CATEGORIES}
            value={category}
            onChange={setCategory}
          />
        </div>
        <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] flex items-center gap-2 text-xs text-[#64748B]">
          <Info className="w-4 h-4 text-[#2555E8] shrink-0" />
          <span>
            Save your code/explanation and GitHub URL for portfolio review (no automated hidden-test
            code execution is claimed).
          </span>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[#64748B]">Loading DSA problems...</p>
      ) : problems.length === 0 ? (
        <EmptyState
          icon={Code2}
          title="No coding problems found"
          description="Try selecting All DSA Topics."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Problem List */}
          <Card className="lg:col-span-4 p-4 space-y-2 max-h-[620px] overflow-y-auto">
            <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider px-2 pb-1">
              Problems ({problems.length})
            </p>
            {problems.map((p) => (
              <button
                key={p._id}
                type="button"
                onClick={() => {
                  setSelected(p);
                  setShowHints(false);
                  setShowSolution(false);
                  setCodeDraft('');
                  setGithubUrl('');
                }}
                className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                  selected?._id === p._id
                    ? 'bg-[#2555E8] text-white border-[#2555E8]'
                    : 'bg-[#F6F8FF] border-[#E2E8F0] text-[#172554] hover:border-[#2555E8]/50'
                }`}
              >
                <p className="text-xs font-bold">{p.title || p.question}</p>
                <div className="flex items-center justify-between mt-1 text-[11px] opacity-85">
                  <span>{p.dsaCategory}</span>
                  <span className="capitalize">{p.difficulty}</span>
                </div>
              </button>
            ))}
          </Card>

          {/* Problem Detail & Editor */}
          {selected && (
            <Card className="lg:col-span-8 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="blue">{selected.dsaCategory}</Badge>
                  <Badge variant="yellow" className="capitalize">
                    {selected.difficulty}
                  </Badge>
                </div>
                {selected.expectedComplexity && (
                  <span className="text-xs font-mono font-semibold text-[#172554]">
                    {selected.expectedComplexity}
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-[#172554]">{selected.title}</h2>
                <p className="text-sm text-[#475569] mt-2 leading-relaxed">{selected.question}</p>
              </div>

              {selected.constraints?.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-[#172554] mb-1">Constraints</p>
                  <ul className="list-disc pl-5 text-xs text-[#64748B] space-y-0.5">
                    {selected.constraints.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selected.examples?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#172554]">Examples</p>
                  {selected.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-[#F6F8FF] border border-[#E2E8F0] font-mono text-xs space-y-1"
                    >
                      <p>
                        <strong>Input:</strong> {ex.input}
                      </p>
                      <p>
                        <strong>Output:</strong> {ex.output}
                      </p>
                      {ex.explanation && (
                        <p className="font-sans text-[#64748B]">{ex.explanation}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowHints((v) => !v)}
                >
                  <Lightbulb className="w-4 h-4" />
                  {showHints ? 'Hide Hints' : 'Show Hints'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowSolution((v) => !v)}
                >
                  <Eye className="w-4 h-4" />
                  {showSolution ? 'Hide Reference Solution' : 'View Reference Solution'}
                </Button>
              </div>

              {showHints && selected.hints?.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                  {selected.hints.map((h) => (
                    <p key={h}>• {h}</p>
                  ))}
                </div>
              )}

              {showSolution && (
                <div className="p-4 rounded-xl bg-[#172554] text-white space-y-2">
                  <p className="text-xs font-bold text-[#FFD84D]">Reference Solution &amp; Approach</p>
                  <p className="text-xs text-blue-100">{selected.explanation}</p>
                  <pre className="text-xs font-mono overflow-x-auto bg-black/25 p-3 rounded-lg">
                    {selected.referenceSolution}
                  </pre>
                </div>
              )}

              <form onSubmit={handleSaveSubmission} className="space-y-3 pt-3 border-t border-[#E2E8F0]">
                <label className="block text-sm font-semibold text-[#172554]">
                  Your Solution / Approach
                </label>
                <textarea
                  rows={6}
                  placeholder="Write your code or pseudocode approach here..."
                  value={codeDraft}
                  onChange={(e) => setCodeDraft(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] p-3.5 font-mono text-xs text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2555E8]/20 focus:border-[#2555E8]"
                />
                <Input
                  label="Optional GitHub Solution Link"
                  placeholder="https://github.com/username/dsa-solutions"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                />
                <div className="flex justify-end">
                  <Button type="submit" variant="primary" loading={submitting}>
                    <Send className="w-4 h-4" />
                    Save Submission
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
