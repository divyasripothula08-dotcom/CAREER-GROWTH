import React, { useState } from 'react';
import { Check, Loader2, Plus, RefreshCw } from 'lucide-react';
import type {
  LearningPathItem,
  OpportunityItem,
  RecommendedProject,
  StudentWorkspace,
} from '../types.ts';

interface ExploreViewProps {
  workspace: StudentWorkspace;
  onSyncRecommendations: () => Promise<void>;
  onUpdateLearningPathStatus: (id: string, status: LearningPathItem['status']) => void;
  onAddRecommendedProject: (project: RecommendedProject) => void;
  onTrackOpportunity: (opp: OpportunityItem) => void;
  onTailorForOpportunity: (opp: OpportunityItem) => void;
  onAddStepFromExplore: (title: string, rationale: string, category: 'Skill' | 'Project' | 'Application') => void;
  isSyncing: boolean;
}

type ExploreFilter = 'all' | 'paths' | 'projects' | 'jobs';

export const ExploreView: React.FC<ExploreViewProps> = ({
  workspace,
  onSyncRecommendations,
  onUpdateLearningPathStatus,
  onAddRecommendedProject,
  onTrackOpportunity,
  onTailorForOpportunity,
  onAddStepFromExplore,
  isSyncing,
}) => {
  const [filter, setFilter] = useState<ExploreFilter>('all');

  const trackedKeySet = new Set(
    workspace.applications.map((a) => `${a.company.toLowerCase()}::${a.roleTitle.toLowerCase()}`)
  );

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Paths, Projects & Opportunities
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Personalized recommendations generated from {workspace.profile.fullName}&rsquo;s skills, coursework, and career goals—with clear explanations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
            {(
              [
                ['all', 'All'],
                ['paths', 'Learning Paths'],
                ['projects', 'Hands-On Projects'],
                ['jobs', 'Internships & Jobs'],
              ] as Array<[ExploreFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={isSyncing}
            onClick={() => void onSyncRecommendations()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {isSyncing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            <span>Generate Fresh Matches</span>
          </button>
        </div>
      </div>

      {/* Section 1: Internships & Entry-Level Jobs */}
      {(filter === 'all' || filter === 'jobs') && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Recommended Internships & Entry-Level Roles
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {workspace.opportunities.length} matched roles
            </span>
          </div>

          {workspace.opportunities.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm text-slate-700 font-medium">No role recommendations yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Click Generate Fresh Matches above so CareerOS can match internships and entry-level roles to your profile.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {workspace.opportunities.map((opp) => {
                const isTracked = trackedKeySet.has(
                  `${opp.company.toLowerCase()}::${opp.title.toLowerCase()}`
                );
                return (
                  <article
                    key={opp.id}
                    className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5"
                  >
                    <div className="space-y-3">
                      <div>
                        <div className="text-xs font-medium text-blue-700">{opp.fitLabel}</div>
                        <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                          {opp.title}
                        </h3>
                        <div className="mt-0.5 text-xs text-slate-600 tabular-nums">
                          {opp.company} · {opp.type} · {opp.location}
                        </div>
                        {(opp.compensation || opp.deadline) && (
                          <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                            {opp.compensation ? opp.compensation : ''}
                            {opp.compensation && opp.deadline ? ' · ' : ''}
                            {opp.deadline ? `Apply by ${opp.deadline}` : ''}
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{opp.description}</p>

                      <div className="border-t border-slate-100 pt-3 space-y-1.5">
                        <div className="text-xs font-semibold text-slate-800">
                          Why CareerOS recommends this
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{opp.rationale}</p>
                      </div>

                      <div className="text-xs text-slate-500 space-y-1">
                        <div>
                          <span className="font-medium text-slate-700">Matching skills: </span>
                          {opp.matchingSkills.join(', ')}
                        </div>
                        {opp.skillsToBuild.length > 0 && (
                          <div>
                            <span className="font-medium text-amber-700">Build next: </span>
                            {opp.skillsToBuild.join(', ')}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        disabled={isTracked}
                        onClick={() => onTrackOpportunity(opp)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                          isTracked
                            ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        {isTracked ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Tracked</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            <span>Track Role</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onTailorForOpportunity(opp)}
                        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                      >
                        Tailor Resume
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Section 2: Learning Paths */}
      {(filter === 'all' || filter === 'paths') && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Tailored Learning Paths
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {workspace.learningPaths.length} active tracks
            </span>
          </div>

          {workspace.learningPaths.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-6 text-xs text-slate-500">
              No learning paths generated yet. Click Generate Fresh Matches above.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {workspace.learningPaths.map((lp) => (
                <article
                  key={lp.id}
                  className="rounded-lg border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-slate-500">
                          {lp.focusArea} · {lp.level} · {lp.duration}
                        </div>
                        <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                          {lp.title}
                        </h3>
                      </div>
                      <select
                        value={lp.status}
                        aria-label={`Status for ${lp.title}`}
                        onChange={(e) =>
                          onUpdateLearningPathStatus(
                            lp.id,
                            e.target.value as LearningPathItem['status']
                          )
                        }
                        className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        <option value="Recommended">Recommended</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-800">Why this fits: </span>
                      {lp.rationale}
                    </p>

                    <div>
                      <div className="text-xs font-semibold text-slate-800 mb-1.5">Modules</div>
                      <ol className="list-decimal pl-4 space-y-1 text-xs text-slate-600">
                        {lp.modules.map((m, idx) => (
                          <li key={idx}>{m}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="text-xs text-slate-500">
                      <span className="font-medium text-slate-700">Skills gained: </span>
                      {lp.skillsGained.join(' · ')}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onAddStepFromExplore(
                          `Start "${lp.modules[0] || lp.title}"`,
                          lp.rationale,
                          'Skill'
                        )
                      }
                      className="text-xs font-medium text-blue-700 hover:underline"
                    >
                      + Add Next Module to Roadmap
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Section 3: Hands-On Projects */}
      {(filter === 'all' || filter === 'projects') && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Recommended Hands-On Projects
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {workspace.recommendedProjects.length} portfolio-building briefs
            </span>
          </div>

          {workspace.recommendedProjects.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-6 text-xs text-slate-500">
              No project briefs generated yet. Click Generate Fresh Matches above.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {workspace.recommendedProjects.map((rp) => (
                <article
                  key={rp.id}
                  className="rounded-lg border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-slate-500">
                        {rp.difficulty} · {rp.duration}
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                        {rp.title}
                      </h3>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-800">Why build this: </span>
                      {rp.rationale}
                    </p>

                    <div>
                      <div className="text-xs font-semibold text-slate-800 mb-1.5">
                        Concrete Deliverables
                      </div>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600">
                        {rp.deliverables.map((d, idx) => (
                          <li key={idx}>{d}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="text-xs text-slate-500">
                      <span className="font-medium text-slate-700">Skills practiced: </span>
                      {rp.skillsPracticed.join(' · ')}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onAddStepFromExplore(
                          `Scope & start build: ${rp.title}`,
                          rp.rationale,
                          'Project'
                        )
                      }
                      className="text-xs font-medium text-slate-700 hover:text-slate-900 hover:underline"
                    >
                      + Add to Roadmap Steps
                    </button>

                    <button
                      type="button"
                      disabled={rp.addedToProjects}
                      onClick={() => onAddRecommendedProject(rp)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        rp.addedToProjects
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      {rp.addedToProjects ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Added to Profile</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add to My Projects</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
