import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Loader2,
  Plus,
  RefreshCw,
} from 'lucide-react';
import type { ActionStep, StudentWorkspace, WorkspaceTab } from '../types.ts';

interface OverviewViewProps {
  workspace: StudentWorkspace;
  onToggleStep: (stepId: string) => void;
  onAddStep: (step: Omit<ActionStep, 'id'>) => void;
  onNavigate: (tab: WorkspaceTab) => void;
  onSyncRecommendations: () => Promise<void>;
  onAskAgent: (prompt: string) => Promise<void>;
  isSyncing: boolean;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  workspace,
  onToggleStep,
  onAddStep,
  onNavigate,
  onSyncRecommendations,
  onAskAgent,
  isSyncing,
}) => {
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepCategory, setNewStepCategory] = useState<ActionStep['category']>('Skill');

  const { profile, steps, skillGaps, opportunities, applications } = workspace;
  const completedCount = steps.filter((s) => s.completed).length;
  const activeAppsCount = applications.filter((a) => a.status !== 'Archived').length;
  const interviewingCount = applications.filter((a) => a.status === 'Interviewing').length;

  const handleCreateStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepTitle.trim()) return;
    onAddStep({
      title: newStepTitle.trim(),
      rationale: 'Added directly to your personal career roadmap.',
      category: newStepCategory,
      estimatedTime: '30 min',
      completed: false,
      linkedRoute: 'overview',
    });
    setNewStepTitle('');
  };

  return (
    <div className="space-y-8">
      {/* Header Summary & Primary Context */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            {profile.university} · {profile.major}
            {profile.minor ? ` & ${profile.minor}` : ''} · {profile.year}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
            {profile.fullName}&rsquo;s Career Roadmap
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            {profile.goals.primaryObjective}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={isSyncing}
            onClick={() => void onSyncRecommendations()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {isSyncing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-700" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
            )}
            <span>Refresh AI Roadmap</span>
          </button>
        </div>
      </div>

      {/* 4-Column Summary Metric Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Target Career Track</div>
          <div className="mt-1 font-display text-base font-semibold text-slate-900 truncate">
            {profile.goals.targetRoles[0] || 'Explore Roles'}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {profile.goals.timeline} · {profile.goals.weeklyHoursAvailable} hrs/wk
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Verified Profile Proof</div>
          <div className="mt-1 font-display text-base font-semibold text-slate-900 tabular-nums">
            {profile.projects.length} Projects · {profile.coursework.length} Courses
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {profile.skills.length} skills · {profile.achievements.length} achievements
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Roadmap Progress</div>
          <div className="mt-1 font-display text-base font-semibold text-slate-900 tabular-nums">
            {completedCount} of {steps.length} Steps Done
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Clear, manageable milestones
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Hiring Pipeline</div>
          <div className="mt-1 font-display text-base font-semibold text-slate-900 tabular-nums">
            {activeAppsCount} Active Applications
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {interviewingCount} interviewing · {workspace.resumes.length} tailored resumes
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left: Manageable Next Steps */}
        <section className="lg:col-span-7 rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Next Manageable Steps
              </h2>
              <p className="text-xs text-slate-500">
                Prioritized around your {profile.goals.weeklyHoursAvailable} hrs/week bandwidth and active deadlines
              </p>
            </div>
            <button
              type="button"
              onClick={() => void onAskAgent('Build me a 3-step action plan for this week based on my deadlines and skill gaps.')}
              className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
            >
              Ask Agent to Re-plan
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {steps.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-sm text-slate-600">No steps on your roadmap yet.</p>
                <p className="mt-1 text-xs text-slate-500">
                  Add a step below or ask your Career Agent to plan your week.
                </p>
              </div>
            ) : (
              steps.map((step) => (
                <div key={step.id} className="px-5 py-4 flex items-start gap-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleStep(step.id)}
                    aria-label={step.completed ? `Mark "${step.title}" incomplete` : `Mark "${step.title}" complete`}
                    className="mt-0.5 shrink-0 text-slate-400 hover:text-blue-700 transition-colors"
                  >
                    {step.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-sm font-medium ${
                          step.completed ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums shrink-0">
                        {step.category} · {step.estimatedTime}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {step.rationale}
                    </p>
                    {step.linkedRoute && step.linkedRoute !== 'overview' && (
                      <button
                        type="button"
                        onClick={() => onNavigate(step.linkedRoute!)}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                      >
                        <span>Open workspace</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleCreateStep}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-3"
          >
            <input
              type="text"
              value={newStepTitle}
              onChange={(e) => setNewStepTitle(e.target.value)}
              placeholder="Add a custom career step…"
              className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            <select
              value={newStepCategory}
              onChange={(e) => setNewStepCategory(e.target.value as ActionStep['category'])}
              aria-label="Step category"
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="Skill">Skill</option>
              <option value="Project">Project</option>
              <option value="Resume">Resume</option>
              <option value="Interview">Interview</option>
              <option value="Application">Application</option>
            </select>
            <button
              type="submit"
              disabled={!newStepTitle.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Step</span>
            </button>
          </form>
        </section>

        {/* Right: What Skills to Develop Next + Top Matched Opportunities */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Skills to Develop Next
                </h2>
                <p className="text-xs text-slate-500">
                  Gaps identified from your target roles vs. current profile
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
              >
                Edit Skills
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {skillGaps.length === 0 ? (
                <div className="px-5 py-6 text-xs text-slate-500">
                  Click Refresh AI Roadmap above to analyze your skill gaps against target roles.
                </div>
              ) : (
                skillGaps.map((gap) => (
                  <div key={gap.id} className="px-5 py-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">{gap.skill}</h3>
                      <span
                        className={`text-xs font-medium shrink-0 ${
                          gap.priority === 'High'
                            ? 'text-amber-700'
                            : gap.priority === 'Medium'
                              ? 'text-blue-700'
                              : 'text-slate-600'
                        }`}
                      >
                        {gap.priority} Priority
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      Current: {gap.currentLevel} → Target: {gap.targetLevel}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      {gap.whyItMatters}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-700 font-medium truncate">
                        Next: {gap.nextStep}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onAddStep({
                            title: `Develop ${gap.skill}: ${gap.nextStep}`,
                            rationale: gap.whyItMatters,
                            category: 'Skill',
                            estimatedTime: '2 hrs',
                            completed: false,
                            linkedRoute: 'explore',
                          })
                        }
                        className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                      >
                        + Add to Steps
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Top Matched Opportunities
                </h2>
                <p className="text-xs text-slate-500">
                  Grounded in your projects and coursework
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
              >
                Explore All
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {opportunities.slice(0, 2).map((opp) => (
                <div key={opp.id} className="px-5 py-4">
                  <div className="text-xs text-blue-700 font-medium">{opp.fitLabel}</div>
                  <h3 className="mt-0.5 text-sm font-semibold text-slate-900">
                    {opp.title} · {opp.company}
                  </h3>
                  <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    {opp.type} · {opp.location}
                    {opp.deadline ? ` · Due ${opp.deadline}` : ''}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    {opp.rationale}
                  </p>
                </div>
              ))}
              {opportunities.length === 0 && (
                <div className="px-5 py-6 text-xs text-slate-500">
                  No opportunities loaded yet. Refresh AI Roadmap to discover matched internships and entry-level jobs.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
