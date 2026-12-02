import { useCallback, useEffect, useState } from 'react';
import { Award, ExternalLink } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface AssignmentItem {
  id: string;
  team: {
    id: string;
    name: string;
    teamId?: { code: string } | null;
    track?: { name: string } | null;
    submissions: Array<{
      id: string;
      title: string;
      abstract: string;
      solutionDesc: string;
      githubUrl: string;
      liveDemoUrl?: string | null;
      evaluations: Array<{
        innovationScore: number;
        technicalScore: number;
        relevanceScore: number;
        creativityScore: number;
        impactScore: number;
        presentationScore: number;
        totalScore: number;
        feedback: string | null;
        isFinalized: boolean;
      }>;
    }>;
  };
}

export function JudgingPage() {
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [scores, setScores] = useState({
    innovationScore: 15,
    technicalScore: 20,
    relevanceScore: 12,
    creativityScore: 12,
    impactScore: 12,
    presentationScore: 8,
    feedback: '',
  });
  const [msg, setMsg] = useState<string | null>(null);

  const loadAssignments = useCallback(async () => {
    try {
      const res = await apiFetch<{ assignments: AssignmentItem[] }>('/api/judging/assignments');
      setAssignments(res.assignments);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const handleEvaluate = async (isFinalized: boolean) => {
    if (!selectedSubId) return;
    setMsg(null);
    await apiFetch('/api/judging/evaluate', {
      method: 'POST',
      body: JSON.stringify({
        submissionId: selectedSubId,
        ...scores,
        isFinalized,
      }),
    });
    setMsg(isFinalized ? 'Evaluation finalized!' : 'Draft evaluation saved.');
    await loadAssignments();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="font-mono-tech text-xs uppercase tracking-widest text-emerald-400">
        Jury Workspace
      </div>
      <h1 className="mt-1 font-display text-3xl font-bold text-white">
        Project Judging Portal
      </h1>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <div className="lab-card-dark rounded-2xl p-6 text-sm text-slate-400">
              No teams have been assigned to you yet.
            </div>
          ) : (
            assignments.map((a) => {
              const sub = a.team.submissions[0];
              const ev = sub?.evaluations?.[0];
              return (
                <div key={a.id} className="lab-card-dark rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs text-[#596BFF]">
                      {a.team.teamId?.code} • {a.team.track?.name}
                    </span>
                    {ev && (
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono-tech text-[11px] text-emerald-300">
                        SCORE: {ev.totalScore}/100 {ev.isFinalized ? '(FINAL)' : '(DRAFT)'}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold text-white">{a.team.name}</h2>
                  {sub ? (
                    <div className="mt-2 space-y-2 text-xs text-slate-300">
                      <div className="font-semibold text-white">{sub.title}</div>
                      <p className="text-slate-400">{sub.abstract}</p>
                      <div className="flex gap-3 pt-1">
                        <a
                          href={sub.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#596BFF] hover:underline"
                        >
                          GitHub <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSubId(sub.id);
                            if (ev) {
                              setScores({
                                innovationScore: ev.innovationScore,
                                technicalScore: ev.technicalScore,
                                relevanceScore: ev.relevanceScore,
                                creativityScore: ev.creativityScore,
                                impactScore: ev.impactScore,
                                presentationScore: ev.presentationScore,
                                feedback: ev.feedback || '',
                              });
                            }
                          }}
                          className="rounded-lg bg-[#C6FF45] px-3 py-1 font-bold text-[#101114]"
                        >
                          Evaluate Project
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-slate-500">Project not submitted yet.</p>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="lab-card-dark rounded-2xl p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <Award className="h-5 w-5 text-[#C6FF45]" /> Evaluation Rubric (100 pts)
          </h2>
          {!selectedSubId ? (
            <p className="mt-4 text-sm text-slate-400">
              Select an assigned project on the left to enter scores and feedback.
            </p>
          ) : (
            <div className="mt-4 space-y-3 text-xs">
              {msg && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-300">
                  {msg}
                </div>
              )}
              {[
                { key: 'innovationScore', label: 'Innovation & Originality (max 20)', max: 20 },
                { key: 'technicalScore', label: 'Technical Implementation (max 25)', max: 25 },
                { key: 'relevanceScore', label: 'Problem Relevance (max 15)', max: 15 },
                { key: 'creativityScore', label: 'Creativity & UX (max 15)', max: 15 },
                { key: 'impactScore', label: 'Real-World Impact (max 15)', max: 15 },
                { key: 'presentationScore', label: 'Presentation & Demo (max 10)', max: 10 },
              ].map((field) => (
                <div key={field.key} className="flex items-center justify-between gap-4">
                  <label className="text-slate-300">{field.label}</label>
                  <input
                    type="number"
                    min={0}
                    max={field.max}
                    value={scores[field.key as keyof typeof scores] as number}
                    onChange={(e) =>
                      setScores({ ...scores, [field.key]: Number(e.target.value) })
                    }
                    className="w-20 rounded-lg border border-white/12 bg-[#101114] px-2.5 py-1.5 text-right font-mono-tech text-white"
                  />
                </div>
              ))}
              <textarea
                rows={3}
                placeholder="Constructive feedback for the team..."
                value={scores.feedback}
                onChange={(e) => setScores({ ...scores, feedback: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#101114] p-3 text-white"
              />
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleEvaluate(false)}
                  className="rounded-xl border border-white/15 px-4 py-2 font-semibold text-white"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleEvaluate(true)}
                  className="rounded-xl bg-emerald-500 px-5 py-2 font-bold text-[#101114]"
                >
                  Finalize Score
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
