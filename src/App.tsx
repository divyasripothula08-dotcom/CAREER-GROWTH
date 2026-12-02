import React, { useEffect, useRef, useState } from 'react';
import {
  Briefcase,
  Compass,
  FileText,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Mic,
  Plus,
  RotateCcw,
  UserCircle,
  X,
} from 'lucide-react';
import type {
  ActionStep,
  AgentSuggestedAction,
  ApplicationItem,
  CareerOSState,
  InterviewSession,
  LearningPathItem,
  OpportunityItem,
  RecommendedProject,
  StudentProfile,
  StudentWorkspace,
  TailoredResume,
  WorkspaceTab,
} from './types.ts';
import { createBlankWorkspace, INITIAL_CAREEROS_STATE } from './data/seed.ts';
import {
  fetchAIRecommendations,
  fetchCareerOSState,
  requestInterviewTurn,
  requestTailoredResume,
  resetCareerOSState,
  saveCareerOSState,
  sendAgentChat,
} from './api/client.ts';
import { OverviewView } from './components/OverviewView.tsx';
import { ProfileView } from './components/ProfileView.tsx';
import { ExploreView } from './components/ExploreView.tsx';
import { StudioView } from './components/StudioView.tsx';
import { InterviewStudioView } from './components/InterviewStudioView.tsx';
import { ApplicationsView } from './components/ApplicationsView.tsx';
import { AgentPanel } from './components/AgentPanel.tsx';
import { NewStudentModal } from './components/NewStudentModal.tsx';

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Student Profile', icon: UserCircle },
  { id: 'explore', label: 'Paths & Jobs', icon: Compass },
  { id: 'studio', label: 'Resume & Portfolio', icon: FileText },
  { id: 'interviews', label: 'Interview Studio', icon: Mic },
  { id: 'applications', label: 'Applications', icon: Briefcase },
];

export default function App() {
  const [state, setState] = useState<CareerOSState>(INITIAL_CAREEROS_STATE);
  const [isBooting, setIsBooting] = useState(true);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [agentDrawerOpen, setAgentDrawerOpen] = useState(false);
  const [newStudentModalOpen, setNewStudentModalOpen] = useState(false);

  const [isSyncingRecommendations, setIsSyncingRecommendations] = useState(false);
  const [isChatSending, setIsChatSending] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [agentError, setAgentError] = useState<string | null>(null);

  const [resumePrefill, setResumePrefill] = useState<{
    roleTitle: string;
    company: string;
    jobDescription?: string;
  } | null>(null);
  const [interviewPrefill, setInterviewPrefill] = useState<{
    roleTitle: string;
    company: string;
  } | null>(null);

  const saveTimerRef = useRef<number | null>(null);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    let active = true;
    fetchCareerOSState()
      .then((loaded) => {
        if (active) {
          setState(loaded);
          hasLoadedRef.current = true;
        }
      })
      .catch((err) => {
        if (active) {
          setGlobalError(
            err instanceof Error ? err.message : 'Unable to load saved CareerOS data'
          );
          hasLoadedRef.current = true;
        }
      })
      .finally(() => {
        if (active) setIsBooting(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hasLoadedRef.current) return;
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      saveCareerOSState(state).catch((err) => {
        setGlobalError(
          err instanceof Error ? err.message : 'Failed to persist updates to server'
        );
      });
    }, 350);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [state]);

  const workspace: StudentWorkspace =
    state.workspaces[state.activeStudentId] ||
    Object.values(state.workspaces)[0];

  const updateActiveWorkspace = (
    updater: (prev: StudentWorkspace) => StudentWorkspace
  ) => {
    setState((prev) => {
      const current = prev.workspaces[prev.activeStudentId];
      if (!current) return prev;
      return {
        ...prev,
        workspaces: {
          ...prev.workspaces,
          [prev.activeStudentId]: updater(current),
        },
      };
    });
  };

  const handleUpdateProfile = (nextProfile: StudentProfile) => {
    updateActiveWorkspace((ws) => ({ ...ws, profile: nextProfile }));
  };

  const handleToggleStep = (stepId: string) => {
    updateActiveWorkspace((ws) => ({
      ...ws,
      steps: ws.steps.map((s) =>
        s.id === stepId ? { ...s, completed: !s.completed } : s
      ),
    }));
  };

  const handleAddStep = (step: Omit<ActionStep, 'id'>) => {
    updateActiveWorkspace((ws) => ({
      ...ws,
      steps: [
        {
          ...step,
          id: `step-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        },
        ...ws.steps,
      ],
    }));
  };

  const handleSyncRecommendations = async () => {
    setIsSyncingRecommendations(true);
    setGlobalError(null);
    try {
      const recs = await fetchAIRecommendations(workspace);
      const now = new Date().toISOString();
      updateActiveWorkspace((ws) => ({
        ...ws,
        learningPaths: recs.learningPaths.map((lp, idx) => ({
          ...lp,
          id: `lp-${Date.now().toString(36)}-${idx}`,
          status: 'Recommended',
        })),
        recommendedProjects: recs.recommendedProjects.map((rp, idx) => ({
          ...rp,
          id: `rp-${Date.now().toString(36)}-${idx}`,
          addedToProjects: false,
        })),
        opportunities: recs.opportunities.map((opp, idx) => ({
          ...opp,
          id: `opp-${Date.now().toString(36)}-${idx}`,
        })),
        skillGaps: recs.skillGaps.map((sg, idx) => ({
          ...sg,
          id: `sg-${Date.now().toString(36)}-${idx}`,
        })),
        lastRecommendationSync: now,
      }));
    } catch (err) {
      setGlobalError(
        err instanceof Error ? err.message : 'Failed to refresh AI recommendations'
      );
    } finally {
      setIsSyncingRecommendations(false);
    }
  };

  const handleSendAgentMessage = async (text: string) => {
    const userMsgId = `msg-u-${Date.now().toString(36)}`;
    const now = new Date().toISOString();

    const optimisticWorkspace: StudentWorkspace = {
      ...workspace,
      agentMessages: [
        ...workspace.agentMessages,
        { id: userMsgId, role: 'user', content: text, timestamp: now },
      ],
    };

    updateActiveWorkspace(() => optimisticWorkspace);
    setIsChatSending(true);
    setAgentError(null);

    try {
      const res = await sendAgentChat(optimisticWorkspace, text);
      const replyTime = new Date().toISOString();
      updateActiveWorkspace((ws) => {
        const updatedMemory = [...ws.agentMemory];
        for (const mem of res.memoryUpdates) {
          const existingIdx = updatedMemory.findIndex(
            (m) => m.topic.toLowerCase() === mem.topic.toLowerCase()
          );
          if (existingIdx >= 0) {
            updatedMemory[existingIdx] = {
              ...updatedMemory[existingIdx],
              detail: mem.detail,
              updatedAt: replyTime,
            };
          } else {
            updatedMemory.push({
              id: `mem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
              topic: mem.topic,
              detail: mem.detail,
              updatedAt: replyTime,
            });
          }
        }

        const actions: AgentSuggestedAction[] = res.suggestedActions.map((a) => ({
          label: a.label,
          actionType: a.actionType,
          targetTab: a.targetTab,
          payload: {
            ...(a.stepTitle ? { stepTitle: a.stepTitle } : {}),
            ...(a.stepCategory ? { stepCategory: a.stepCategory } : {}),
            ...(a.stepEstimate ? { stepEstimate: a.stepEstimate } : {}),
          },
        }));

        return {
          ...ws,
          agentMemory: updatedMemory,
          agentMessages: [
            ...ws.agentMessages,
            {
              id: `msg-a-${Date.now().toString(36)}`,
              role: 'assistant',
              content: res.reply,
              reasoning: res.reasoning,
              suggestedActions: actions,
              timestamp: replyTime,
            },
          ],
        };
      });
    } catch (err) {
      setAgentError(
        err instanceof Error ? err.message : 'Career Agent could not respond'
      );
    } finally {
      setIsChatSending(false);
    }
  };

  const handleExecuteAgentAction = (action: AgentSuggestedAction) => {
    if (action.actionType === 'add_step' && action.payload?.stepTitle) {
      const cat = (action.payload.stepCategory || 'Skill') as ActionStep['category'];
      handleAddStep({
        title: action.payload.stepTitle,
        rationale: 'Recommended by CareerOS Agent during advising.',
        category: ['Skill', 'Project', 'Resume', 'Interview', 'Application'].includes(cat)
          ? cat
          : 'Skill',
        estimatedTime: action.payload.stepEstimate || '45 min',
        completed: false,
        linkedRoute: action.targetTab || 'overview',
      });
      setActiveTab('overview');
      setAgentDrawerOpen(false);
      return;
    }

    if (action.targetTab) {
      setActiveTab(action.targetTab);
      setAgentDrawerOpen(false);
    }
  };

  const handleTrackOpportunity = (opp: OpportunityItem) => {
    const newApp: ApplicationItem = {
      id: `app-${Date.now().toString(36)}`,
      roleTitle: opp.title,
      company: opp.company,
      type: opp.type,
      location: opp.location,
      status: 'Saved',
      deadline: opp.deadline,
      matchNotes: opp.rationale,
      jobDescription: opp.description,
      checklist: [
        { id: `ck-${Date.now()}-1`, label: 'Tailor resume and summary', done: false },
        { id: `ck-${Date.now()}-2`, label: 'Submit application', done: false },
        { id: `ck-${Date.now()}-3`, label: 'Practice 1 mock interview round', done: false },
      ],
    };
    updateActiveWorkspace((ws) => ({
      ...ws,
      applications: [newApp, ...ws.applications],
    }));
  };

  const handleAddRecommendedProject = (rp: RecommendedProject) => {
    updateActiveWorkspace((ws) => ({
      ...ws,
      recommendedProjects: ws.recommendedProjects.map((item) =>
        item.id === rp.id ? { ...item, addedToProjects: true } : item
      ),
      profile: {
        ...ws.profile,
        projects: [
          {
            id: `proj-${Date.now().toString(36)}`,
            title: rp.title,
            role: 'Builder',
            timeframe: 'Planned · ' + rp.duration,
            summary: rp.rationale,
            highlights: rp.deliverables,
            techStack: rp.skillsPracticed,
            featuredInPortfolio: true,
          },
          ...ws.profile.projects,
        ],
      },
    }));
  };

  const handleTailorResume = async (params: {
    targetRole: string;
    targetCompany: string;
    jobDescription: string;
  }): Promise<TailoredResume> => {
    const tailored = await requestTailoredResume({
      workspace,
      targetRole: params.targetRole,
      targetCompany: params.targetCompany,
      jobDescription: params.jobDescription,
    });
    const record: TailoredResume = {
      id: `res-${Date.now().toString(36)}`,
      title: `${params.targetCompany} — ${params.targetRole}`,
      targetRole: params.targetRole,
      targetCompany: params.targetCompany,
      updatedAt: new Date().toISOString(),
      ...tailored,
    };
    updateActiveWorkspace((ws) => ({
      ...ws,
      resumes: [record, ...ws.resumes],
    }));
    return record;
  };

  const handleStartInterview = async (params: {
    targetRole: string;
    company: string;
    interviewType: InterviewSession['interviewType'];
  }): Promise<InterviewSession> => {
    const res = await requestInterviewTurn({
      workspace,
      targetRole: params.targetRole,
      company: params.company,
      interviewType: params.interviewType,
      turns: [],
    });
    const session: InterviewSession = {
      id: `int-${Date.now().toString(36)}`,
      targetRole: params.targetRole,
      company: params.company,
      interviewType: params.interviewType,
      createdAt: new Date().toISOString(),
      completed: false,
      turns: [
        {
          id: `turn-${Date.now().toString(36)}`,
          role: 'interviewer',
          content: res.nextQuestion,
          timestamp: new Date().toISOString(),
        },
      ],
    };
    updateActiveWorkspace((ws) => ({
      ...ws,
      interviews: [session, ...ws.interviews],
    }));
    return session;
  };

  const handleSubmitInterviewAnswer = async (sessionId: string, answer: string) => {
    const session = workspace.interviews.find((s) => s.id === sessionId);
    if (!session) return;

    const candidateTurnId = `turn-c-${Date.now().toString(36)}`;
    const turnsForPrompt = session.turns.map((t) => ({
      role: t.role,
      content: t.content,
    }));

    const res = await requestInterviewTurn({
      workspace,
      targetRole: session.targetRole,
      company: session.company,
      interviewType: session.interviewType,
      turns: turnsForPrompt,
      candidateAnswer: answer,
    });

    const now = new Date().toISOString();
    updateActiveWorkspace((ws) => ({
      ...ws,
      interviews: ws.interviews.map((s) => {
        if (s.id !== sessionId) return s;
        return {
          ...s,
          turns: [
            ...s.turns,
            {
              id: candidateTurnId,
              role: 'candidate',
              content: answer,
              feedback: res.feedback,
              timestamp: now,
            },
            {
              id: `turn-i-${Date.now().toString(36)}`,
              role: 'interviewer',
              content: res.nextQuestion,
              timestamp: now,
            },
          ],
        };
      }),
    }));
  };

  const handleCreateStudent = (name: string, major: string, targetRole: string) => {
    const nextWs = createBlankWorkspace(name, major, targetRole);
    setState((prev) => ({
      activeStudentId: nextWs.profile.id,
      workspaces: {
        ...prev.workspaces,
        [nextWs.profile.id]: nextWs,
      },
    }));
    setActiveTab('profile');
  };

  const handleResetDemo = async () => {
    setGlobalError(null);
    try {
      const reset = await resetCareerOSState();
      setState(reset);
      setActiveTab('overview');
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Failed to reset workspace');
    }
  };

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Overview';

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
        />
      )}

      {/* Left Workspace Sidebar */}
      <aside
        className={`no-print ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } fixed inset-y-0 left-0 z-40 flex w-[248px] shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-150 lg:static`}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('overview');
              setMobileNavOpen(false);
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            CareerOS
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden p-1 text-slate-500 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Primary Workspace Navigation" className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Student Profile Switcher Footer */}
        <div className="border-t border-slate-200 p-4 space-y-2.5 bg-slate-50/70">
          <div>
            <label
              htmlFor="student-switcher"
              className="block text-[11px] font-medium text-slate-500 mb-1"
            >
              Active Student Workspace
            </label>
            <select
              id="student-switcher"
              value={state.activeStudentId}
              onChange={(e) =>
                setState((prev) => ({ ...prev, activeStudentId: e.target.value }))
              }
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              {Object.values(state.workspaces).map((ws) => (
                <option key={ws.profile.id} value={ws.profile.id}>
                  {ws.profile.fullName} ({ws.profile.major})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setNewStudentModalOpen(true)}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Student</span>
            </button>
            <button
              type="button"
              onClick={() => void handleResetDemo()}
              title="Reset workspace to default sample data"
              aria-label="Reset demo workspace"
              className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Center Content Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="no-print flex h-14 shrink-0 items-center justify-between gap-8 border-b border-slate-200 bg-white px-5 md:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-medium text-slate-500 whitespace-nowrap">CareerOS</span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span className="font-semibold text-slate-900 truncate">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline text-xs text-slate-500 whitespace-nowrap">
              Goal: {workspace.profile.goals.targetRoles[0] || 'Career Exploration'}
            </span>
            <button
              type="button"
              onClick={() => setAgentDrawerOpen(true)}
              className="xl:hidden inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Career Agent</span>
            </button>
          </div>
        </header>

        {/* Main Scroll Viewport */}
        <main className="flex-1 overflow-y-auto px-5 py-7 md:px-8 lg:px-10">
          {globalError && (
            <div
              role="alert"
              className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
            >
              <span>{globalError}</span>
              <button
                type="button"
                onClick={() => setGlobalError(null)}
                className="font-medium underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {isBooting ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-8 w-64 rounded bg-slate-200" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="h-24 rounded-lg bg-slate-200" />
                <div className="h-24 rounded-lg bg-slate-200" />
                <div className="h-24 rounded-lg bg-slate-200" />
                <div className="h-24 rounded-lg bg-slate-200" />
              </div>
              <div className="h-80 rounded-lg bg-slate-200" />
            </div>
          ) : (
            <div className="mx-auto max-w-6xl">
              {activeTab === 'overview' && (
                <OverviewView
                  workspace={workspace}
                  onToggleStep={handleToggleStep}
                  onAddStep={handleAddStep}
                  onNavigate={setActiveTab}
                  onSyncRecommendations={handleSyncRecommendations}
                  onAskAgent={async (prompt) => {
                    setAgentDrawerOpen(true);
                    await handleSendAgentMessage(prompt);
                  }}
                  isSyncing={isSyncingRecommendations}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileView
                  profile={workspace.profile}
                  onUpdateProfile={handleUpdateProfile}
                  onSyncRecommendations={handleSyncRecommendations}
                  isSyncing={isSyncingRecommendations}
                />
              )}

              {activeTab === 'explore' && (
                <ExploreView
                  workspace={workspace}
                  onSyncRecommendations={handleSyncRecommendations}
                  onUpdateLearningPathStatus={(id: string, status: LearningPathItem['status']) =>
                    updateActiveWorkspace((ws) => ({
                      ...ws,
                      learningPaths: ws.learningPaths.map((lp) =>
                        lp.id === id ? { ...lp, status } : lp
                      ),
                    }))
                  }
                  onAddRecommendedProject={handleAddRecommendedProject}
                  onTrackOpportunity={handleTrackOpportunity}
                  onTailorForOpportunity={(opp) => {
                    setResumePrefill({
                      roleTitle: opp.title,
                      company: opp.company,
                      jobDescription: opp.description,
                    });
                    setActiveTab('studio');
                  }}
                  onAddStepFromExplore={(title, rationale, category) => {
                    handleAddStep({
                      title,
                      rationale,
                      category,
                      estimatedTime: '1 hr',
                      completed: false,
                      linkedRoute: 'explore',
                    });
                    setActiveTab('overview');
                  }}
                  isSyncing={isSyncingRecommendations}
                />
              )}

              {activeTab === 'studio' && (
                <StudioView
                  workspace={workspace}
                  prefillTarget={resumePrefill}
                  onTailorResume={handleTailorResume}
                  onTogglePortfolioProject={(projectId) =>
                    updateActiveWorkspace((ws) => ({
                      ...ws,
                      profile: {
                        ...ws.profile,
                        projects: ws.profile.projects.map((p) =>
                          p.id === projectId
                            ? { ...p, featuredInPortfolio: !p.featuredInPortfolio }
                            : p
                        ),
                      },
                    }))
                  }
                />
              )}

              {activeTab === 'interviews' && (
                <InterviewStudioView
                  workspace={workspace}
                  prefillTarget={interviewPrefill}
                  onStartInterview={handleStartInterview}
                  onSubmitAnswer={handleSubmitInterviewAnswer}
                />
              )}

              {activeTab === 'applications' && (
                <ApplicationsView
                  applications={workspace.applications}
                  onAddApplication={(app) =>
                    updateActiveWorkspace((ws) => ({
                      ...ws,
                      applications: [
                        { ...app, id: `app-${Date.now().toString(36)}` },
                        ...ws.applications,
                      ],
                    }))
                  }
                  onUpdateApplication={(next) =>
                    updateActiveWorkspace((ws) => ({
                      ...ws,
                      applications: ws.applications.map((a) =>
                        a.id === next.id ? next : a
                      ),
                    }))
                  }
                  onDeleteApplication={(id) =>
                    updateActiveWorkspace((ws) => ({
                      ...ws,
                      applications: ws.applications.filter((a) => a.id !== id),
                    }))
                  }
                  onTailorResumeForApp={(app) => {
                    setResumePrefill({
                      roleTitle: app.roleTitle,
                      company: app.company,
                      jobDescription: app.jobDescription || app.matchNotes,
                    });
                    setActiveTab('studio');
                  }}
                  onPracticeInterviewForApp={(app) => {
                    setInterviewPrefill({
                      roleTitle: app.roleTitle,
                      company: app.company,
                    });
                    setActiveTab('interviews');
                  }}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Persistent AI Career Agent Companion */}
      <AgentPanel
        workspace={workspace}
        isOpen={agentDrawerOpen}
        onCloseMobile={() => setAgentDrawerOpen(false)}
        onSendMessage={handleSendAgentMessage}
        onExecuteAction={handleExecuteAgentAction}
        onDeleteMemory={(memoryId) =>
          updateActiveWorkspace((ws) => ({
            ...ws,
            agentMemory: ws.agentMemory.filter((m) => m.id !== memoryId),
          }))
        }
        onNavigate={setActiveTab}
        isSending={isChatSending}
        errorMessage={agentError}
      />

      <NewStudentModal
        isOpen={newStudentModalOpen}
        onClose={() => setNewStudentModalOpen(false)}
        onCreateStudent={handleCreateStudent}
      />
    </div>
  );
}
