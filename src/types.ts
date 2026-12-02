export type WorkspaceTab =
  | 'overview'
  | 'profile'
  | 'explore'
  | 'studio'
  | 'interviews'
  | 'applications';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface StudentSkill {
  id: string;
  name: string;
  category: 'Technical' | 'Design' | 'Data' | 'Leadership';
  level: SkillLevel;
  verifiedBy?: string;
}

export interface CourseworkItem {
  id: string;
  code: string;
  title: string;
  term: string;
  grade?: string;
  keyTopics: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  timeframe: string;
  summary: string;
  highlights: string[];
  techStack: string[];
  repoUrl?: string;
  liveUrl?: string;
  imageUrl?: string;
  featuredInPortfolio: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
}

export interface CareerGoal {
  targetRoles: string[];
  targetIndustries: string[];
  graduationTerm: string;
  timeline: string;
  weeklyHoursAvailable: number;
  locationPreference: string;
  primaryObjective: string;
}

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  university: string;
  major: string;
  minor?: string;
  year: string;
  gpa?: string;
  location: string;
  headline: string;
  bio: string;
  avatarUrl?: string;
  interests: string[];
  skills: StudentSkill[];
  coursework: CourseworkItem[];
  projects: ProjectItem[];
  achievements: AchievementItem[];
  goals: CareerGoal;
}

export interface ActionStep {
  id: string;
  title: string;
  rationale: string;
  category: 'Skill' | 'Project' | 'Resume' | 'Interview' | 'Application';
  estimatedTime: string;
  completed: boolean;
  linkedRoute?: WorkspaceTab;
}

export interface LearningPathItem {
  id: string;
  title: string;
  focusArea: string;
  duration: string;
  level: string;
  rationale: string;
  skillsGained: string[];
  modules: string[];
  status: 'Recommended' | 'In Progress' | 'Completed';
}

export interface RecommendedProject {
  id: string;
  title: string;
  difficulty: string;
  duration: string;
  rationale: string;
  skillsPracticed: string[];
  deliverables: string[];
  addedToProjects?: boolean;
}

export interface OpportunityItem {
  id: string;
  title: string;
  company: string;
  type: 'Internship' | 'Entry-Level' | 'Fellowship';
  location: string;
  compensation?: string;
  deadline?: string;
  fitLabel: string;
  rationale: string;
  matchingSkills: string[];
  skillsToBuild: string[];
  description: string;
}

export interface SkillGapItem {
  id: string;
  skill: string;
  currentLevel: string;
  targetLevel: string;
  priority: 'High' | 'Medium' | 'Foundational';
  whyItMatters: string;
  nextStep: string;
}

export type ApplicationStatus =
  | 'Saved'
  | 'Tailoring'
  | 'Applied'
  | 'Interviewing'
  | 'Offer'
  | 'Archived';

export interface ApplicationChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface ApplicationItem {
  id: string;
  roleTitle: string;
  company: string;
  type: 'Internship' | 'Entry-Level' | 'Fellowship';
  location: string;
  status: ApplicationStatus;
  deadline?: string;
  appliedDate?: string;
  matchNotes: string;
  checklist: ApplicationChecklistItem[];
  tailoredResumeId?: string;
  jobDescription?: string;
}

export interface TailoredProjectBullets {
  projectId: string;
  title: string;
  bullets: string[];
}

export interface TailoredResume {
  id: string;
  title: string;
  targetRole: string;
  targetCompany: string;
  updatedAt: string;
  summary: string;
  linkedinHeadline: string;
  linkedinAbout: string;
  highlightedSkills: string[];
  tailoredProjects: TailoredProjectBullets[];
  explanation: string;
}

export interface InterviewFeedback {
  strengths: string[];
  improvements: string[];
  starCheck: string;
  strongerVersion: string;
}

export interface InterviewTurn {
  id: string;
  role: 'interviewer' | 'candidate';
  content: string;
  feedback?: InterviewFeedback;
  timestamp: string;
}

export interface InterviewSession {
  id: string;
  targetRole: string;
  company: string;
  interviewType: 'Behavioral' | 'Technical' | 'Product & Design';
  createdAt: string;
  turns: InterviewTurn[];
  completed: boolean;
}

export interface AgentMemoryNote {
  id: string;
  topic: string;
  detail: string;
  updatedAt: string;
}

export interface AgentSuggestedAction {
  label: string;
  actionType:
    | 'add_step'
    | 'track_application'
    | 'open_tab'
    | 'tailor_resume'
    | 'start_interview'
    | 'add_recommended_project';
  targetTab?: WorkspaceTab;
  payload?: Record<string, string>;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  reasoning?: string;
  suggestedActions?: AgentSuggestedAction[];
  timestamp: string;
}

export interface StudentWorkspace {
  profile: StudentProfile;
  steps: ActionStep[];
  learningPaths: LearningPathItem[];
  recommendedProjects: RecommendedProject[];
  opportunities: OpportunityItem[];
  skillGaps: SkillGapItem[];
  applications: ApplicationItem[];
  resumes: TailoredResume[];
  interviews: InterviewSession[];
  agentMemory: AgentMemoryNote[];
  agentMessages: AgentMessage[];
  lastRecommendationSync: string;
}

export interface CareerOSState {
  activeStudentId: string;
  workspaces: Record<string, StudentWorkspace>;
}
