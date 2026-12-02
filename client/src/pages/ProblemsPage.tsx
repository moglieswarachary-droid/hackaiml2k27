import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Copy, Terminal, X } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface ProblemItem {
  id: string;
  code: string;
  title: string;
  difficulty: string;
  description: string;
  requirements: string;
  expectedOutcomes: string;
  submissionReqs: string | null;
  track: { id: string; name: string; slug: string; accentColor: string };
}

export function ProblemsPage() {
  const [problems, setProblems] = useState<ProblemItem[]>([]);
  const [selected, setSelected] = useState<ProblemItem | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ problems: ProblemItem[] }>('/api/public/problems')
      .then((r) => setProblems(r.problems.slice(0, 3)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCopyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#C6FF45]">
        ZERO-ONE // Official Challenges
      </div>
      <h1 className="mt-2 font-editorial text-4xl font-extrabold text-[#F5F3EC]">
        Problem Statements
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-[#A6ABB1]">
        Three official problem statements are published for ZERO-ONE HACKATHON.
      </p>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {problems.map((p) => (
          <div key={p.id} className="glass-elevated flex flex-col justify-between rounded-2xl p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyCode(p.code)}
                  title="Copy Problem ID"
                  className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-bold text-[#C6FF45] hover:underline cursor-pointer"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>{p.code}</span>
                  {copiedCode === p.code ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3 opacity-70" />
                  )}
                </button>
                <span className="rounded-md border border-white/12 bg-white/5 px-2.5 py-0.5 font-mono-tech text-[11px] text-[#F5F3EC]">
                  {p.difficulty}
                </span>
              </div>
              <div className="mt-3 font-mono-tech text-[11px] uppercase text-[#596BFF]">
                {p.track.name}
              </div>
              <h2 className="mt-2 font-editorial text-xl font-bold text-[#F5F3EC]">{p.title}</h2>
              <p className="mt-2 text-sm text-[#A6ABB1]">{p.description}</p>
              <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs">
                <div>
                  <span className="font-semibold text-[#F5F3EC]">Requirements: </span>
                  <span className="text-[#A6ABB1]">{p.requirements}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#F5F3EC]">Expected Outcome: </span>
                  <span className="text-[#A6ABB1]">{p.expectedOutcomes}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelected(p)}
              className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2.5 font-mono-tech text-xs font-semibold text-[#C6FF45] hover:border-[#C6FF45]/50"
            >
              View Details <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setSelected(null)}
        >
          <div
            className="glass-elevated max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono-tech text-xs font-bold text-[#C6FF45]">
                  {selected.code} • {selected.track.name} • {selected.difficulty}
                </div>
                <h3 className="mt-2 font-editorial text-2xl font-bold text-[#F5F3EC]">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl border border-white/15 p-2 text-[#A6ABB1] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4 text-sm text-[#A6ABB1]">
              <div>
                <div className="font-semibold text-[#F5F3EC]">Description</div>
                <p className="mt-1">{selected.description}</p>
              </div>
              <div>
                <div className="font-semibold text-[#F5F3EC]">Requirements</div>
                <p className="mt-1">{selected.requirements}</p>
              </div>
              <div>
                <div className="font-semibold text-[#F5F3EC]">Expected Outcome</div>
                <p className="mt-1">{selected.expectedOutcomes}</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end border-t border-white/10 pt-4">
              <Link
                to="/register"
                className="rounded-xl bg-[#C6FF45] px-5 py-2.5 text-xs font-bold text-[#0B0D0F]"
              >
                Register Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
