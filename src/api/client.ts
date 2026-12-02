import type { CareerOSState, StudentWorkspace } from '../types.ts';

async function handleJsonResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : null) || `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchCareerOSState(): Promise<CareerOSState> {
  const res = await fetch('/api/state');
  return handleJsonResponse<CareerOSState>(res);
}

export async function saveCareerOSState(state: CareerOSState): Promise<CareerOSState> {
  const res = await fetch('/api/state', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  });
  return handleJsonResponse<CareerOSState>(res);
}

export async function resetCareerOSState(): Promise<CareerOSState> {
  const res = await fetch('/api/state/reset', {
    method: 'POST',
  });
  return handleJsonResponse<CareerOSState>(res);
}

export interface AgentChatResponse {
  reply: string;
  reasoning: string;
  memoryUpdates: Array<{ topic: string; detail: string }>;
  suggestedActions: Array<{
    label: string;
    actionType: 'add_step' | 'open_tab' | 'tailor_resume' | 'start_interview';
    targetTab: 'overview' | 'profile' | 'explore' | 'studio' | 'interviews' | 'applications';
    stepTitle?: string;
    stepCategory?: 'Skill' | 'Project' | 'Resume' | 'Interview' | 'Application';
    stepEstimate?: string;
  }>;
}

export async function sendAgentChat(
  workspace: StudentWorkspace,
  message: string
): Promise<AgentChatResponse> {
  const res = await fetch('/api/agent/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workspace, message }),
  });
  return handleJsonResponse<AgentChatResponse>(res);
}

export interface RecommendationsResponse {
  learningPaths: Array<{
    title: string;
    focusArea: string;
    duration: string;
    level: string;
    rationale: string;
    skillsGained: string[];
    modules: string[];
  }>;
  recommendedProjects: Array<{
    title: string;
    difficulty: string;
    duration: string;
    rationale: string;
    skillsPracticed: string[];
    deliverables: string[];
  }>;
  opportunities: Array<{
    title: string;
    company: string;
    type: 'Internship' | 'Entry-Level' | 'Fellowship';
    location: string;
    compensation: string;
    deadline: string;
    fitLabel: string;
    rationale: string;
    matchingSkills: string[];
    skillsToBuild: string[];
    description: string;
  }>;
  skillGaps: Array<{
    skill: string;
    currentLevel: string;
    targetLevel: string;
    priority: 'High' | 'Medium' | 'Foundational';
    whyItMatters: string;
    nextStep: string;
  }>;
}

export async function fetchAIRecommendations(
  workspace: StudentWorkspace
): Promise<RecommendationsResponse> {
  const res = await fetch('/api/agent/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workspace }),
  });
  return handleJsonResponse<RecommendationsResponse>(res);
}

export interface TailorResumeResponse {
  summary: string;
  linkedinHeadline: string;
  linkedinAbout: string;
  highlightedSkills: string[];
  tailoredProjects: Array<{
    projectId: string;
    title: string;
    bullets: string[];
  }>;
  explanation: string;
}

export async function requestTailoredResume(params: {
  workspace: StudentWorkspace;
  targetRole: string;
  targetCompany: string;
  jobDescription: string;
}): Promise<TailorResumeResponse> {
  const res = await fetch('/api/agent/tailor-resume', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<TailorResumeResponse>(res);
}

export interface InterviewTurnResponse {
  feedback?: {
    strengths: string[];
    improvements: string[];
    starCheck: string;
    strongerVersion: string;
  };
  nextQuestion: string;
}

export async function requestInterviewTurn(params: {
  workspace: StudentWorkspace;
  targetRole: string;
  company: string;
  interviewType: string;
  turns: Array<{ role: string; content: string }>;
  candidateAnswer?: string;
}): Promise<InterviewTurnResponse> {
  const res = await fetch('/api/agent/interview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<InterviewTurnResponse>(res);
}
