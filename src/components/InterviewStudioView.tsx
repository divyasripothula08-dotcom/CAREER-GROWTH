import React, { useState, useEffect } from 'react';
import { Loader2, MessageSquarePlus, Send } from 'lucide-react';
import type { InterviewSession, StudentWorkspace } from '../types.ts';

interface InterviewStudioViewProps {
  workspace: StudentWorkspace;
  prefillTarget?: { roleTitle: string; company: string } | null;
  onStartInterview: (params: {
    targetRole: string;
    company: string;
    interviewType: InterviewSession['interviewType'];
  }) => Promise<InterviewSession>;
  onSubmitAnswer: (sessionId: string, answer: string) => Promise<void>;
}

export const InterviewStudioView: React.FC<InterviewStudioViewProps> = ({
  workspace,
  prefillTarget,
  onStartInterview,
  onSubmitAnswer,
}) => {
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    workspace.interviews[0]?.id || ''
  );
  const [targetRole, setTargetRole] = useState(
    prefillTarget?.roleTitle ||
      workspace.applications[0]?.roleTitle ||
      workspace.profile.goals.targetRoles[0] ||
      'Product Engineer Intern'
  );
  const [company, setCompany] = useState(
    prefillTarget?.company || workspace.applications[0]?.company || 'Linear'
  );
  const [interviewType, setInterviewType] =
    useState<InterviewSession['interviewType']>('Technical');
  const [answerDraft, setAnswerDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (prefillTarget) {
      setTargetRole(prefillTarget.roleTitle);
      setCompany(prefillTarget.company);
    }
  }, [prefillTarget]);

  const activeSession =
    workspace.interviews.find((s) => s.id === selectedSessionId) ||
    workspace.interviews[0] ||
    null;

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRole.trim() || isLoading) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const created = await onStartInterview({
        targetRole: targetRole.trim(),
        company: company.trim() || 'Target Company',
        interviewType,
      });
      setSelectedSessionId(created.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not start mock interview');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !answerDraft.trim() || isLoading) return;
    const text = answerDraft.trim();
    setAnswerDraft('');
    setIsLoading(true);
    setErrorMsg(null);
    try {
      await onSubmitAnswer(activeSession.id, text);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to evaluate interview response');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Interview Practice Studio
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Practice behavioral, technical, and product rounds grounded in your real projects, coursework, and tracked roles.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left: Start New Session & Past Sessions */}
        <div className="lg:col-span-4 space-y-6">
          <form
            onSubmit={handleStart}
            className="rounded-lg border border-slate-200 bg-white p-5 space-y-3.5"
          >
            <h2 className="font-display text-base font-semibold text-slate-900">
              New Practice Round
            </h2>

            {workspace.applications.length > 0 && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Practice for Tracked Role
                </label>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const app = workspace.applications.find((a) => a.id === e.target.value);
                    if (app) {
                      setTargetRole(app.roleTitle);
                      setCompany(app.company);
                    }
                  }}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800"
                >
                  <option value="">Select application…</option>
                  {workspace.applications.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.company} — {a.roleTitle}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Role</label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Company</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Interview Focus
              </label>
              <select
                value={interviewType}
                onChange={(e) =>
                  setInterviewType(e.target.value as InterviewSession['interviewType'])
                }
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800"
              >
                <option value="Behavioral">Behavioral (STAR Stories)</option>
                <option value="Technical">Technical & Architecture</option>
                <option value="Product & Design">Product & Design Craft</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isLoading || !targetRole.trim()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <MessageSquarePlus className="h-3.5 w-3.5" />
              )}
              <span>Start Interview Session</span>
            </button>
          </form>

          <div className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">
                Practice Sessions ({workspace.interviews.length})
              </h3>
            </div>
            <div className="divide-y divide-slate-100">
              {workspace.interviews.length === 0 ? (
                <div className="px-5 py-6 text-xs text-slate-500">
                  Start your first mock interview above.
                </div>
              ) : (
                workspace.interviews.map((sess) => (
                  <button
                    key={sess.id}
                    type="button"
                    onClick={() => setSelectedSessionId(sess.id)}
                    className={`w-full px-5 py-3 text-left transition-colors ${
                      activeSession?.id === sess.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {sess.company} — {sess.targetRole}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                      {sess.interviewType} · {sess.turns.length} turns
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Active Interview Transcript & Coaching */}
        <div className="lg:col-span-8 rounded-lg border border-slate-200 bg-white flex flex-col">
          {!activeSession ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-800">No interview session active</p>
              <p className="mt-1 text-xs text-slate-500">
                Choose a target role on the left to start practicing with personalized AI feedback.
              </p>
            </div>
          ) : (
            <>
              <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    {activeSession.company} · {activeSession.targetRole}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {activeSession.interviewType} Interview · Grounded in your profile
                  </p>
                </div>
                <span className="text-xs text-slate-500 tabular-nums">
                  {activeSession.turns.filter((t) => t.role === 'candidate').length} answers evaluated
                </span>
              </div>

              <div className="p-6 space-y-6 max-h-[540px] overflow-y-auto">
                {activeSession.turns.map((turn) => (
                  <div key={turn.id} className="space-y-3">
                    <div
                      className={`rounded-lg p-4 text-sm leading-relaxed ${
                        turn.role === 'interviewer'
                          ? 'bg-slate-50 border border-slate-200 text-slate-900'
                          : 'bg-slate-900 text-white ml-6'
                      }`}
                    >
                      <div className="mb-1 text-[11px] font-semibold opacity-75">
                        {turn.role === 'interviewer'
                          ? 'Interviewer'
                          : workspace.profile.fullName}
                      </div>
                      <p className="whitespace-pre-wrap">{turn.content}</p>
                    </div>

                    {turn.feedback && (
                      <div className="ml-6 rounded-lg border border-blue-200 bg-blue-50/50 p-4 space-y-3 text-xs">
                        <div className="font-semibold text-slate-900">
                          CareerOS Coaching Feedback
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <div className="font-semibold text-emerald-800 mb-1">
                              What worked well
                            </div>
                            <ul className="list-disc pl-4 space-y-1 text-slate-700">
                              {turn.feedback.strengths.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <div className="font-semibold text-amber-800 mb-1">
                              What to sharpen
                            </div>
                            <ul className="list-disc pl-4 space-y-1 text-slate-700">
                              {turn.feedback.improvements.map((imp, i) => (
                                <li key={i}>{imp}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="border-t border-blue-200/70 pt-2.5 text-slate-700">
                          <span className="font-semibold text-slate-900">Structure check: </span>
                          {turn.feedback.starCheck}
                        </div>

                        <div className="border-t border-blue-200/70 pt-2.5 text-slate-700">
                          <span className="font-semibold text-slate-900">
                            Stronger phrasing example:{' '}
                          </span>
                          {turn.feedback.strongerVersion}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-700" />
                    <span>Evaluating your response and preparing the next follow-up…</span>
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                  >
                    {errorMsg}
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSendAnswer}
                className="border-t border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
              >
                <textarea
                  rows={3}
                  value={answerDraft}
                  onChange={(e) => setAnswerDraft(e.target.value)}
                  placeholder="Write your answer as you would speak it in the interview (include situation, actions you took, technical trade-offs, and outcome)…"
                  className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    Coach evaluates clarity, technical depth, and STAR alignment
                  </span>
                  <button
                    type="submit"
                    disabled={isLoading || !answerDraft.trim()}
                    className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Submit Answer for Feedback</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
