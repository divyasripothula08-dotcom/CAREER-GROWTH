import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { StudentWorkspace } from '../src/types.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your Gemini API key in Settings > Secrets to run the AI Career Agent.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function summarizeWorkspaceContext(ws: StudentWorkspace): string {
  const { profile, steps, skillGaps, applications, agentMemory } = ws;
  return JSON.stringify(
    {
      student: {
        name: profile.fullName,
        university: profile.university,
        major: profile.major,
        minor: profile.minor,
        year: profile.year,
        gpa: profile.gpa,
        location: profile.location,
        headline: profile.headline,
        interests: profile.interests,
      },
      goals: profile.goals,
      skills: profile.skills.map((s) => ({
        name: s.name,
        category: s.category,
        level: s.level,
        verifiedBy: s.verifiedBy,
      })),
      coursework: profile.coursework.map((c) => ({
        code: c.code,
        title: c.title,
        term: c.term,
        keyTopics: c.keyTopics,
      })),
      projects: profile.projects.map((p) => ({
        id: p.id,
        title: p.title,
        role: p.role,
        timeframe: p.timeframe,
        summary: p.summary,
        highlights: p.highlights,
        techStack: p.techStack,
      })),
      achievements: profile.achievements,
      currentActionSteps: steps.map((st) => ({
        title: st.title,
        category: st.category,
        completed: st.completed,
      })),
      currentSkillGaps: skillGaps.map((g) => ({
        skill: g.skill,
        currentLevel: g.currentLevel,
        targetLevel: g.targetLevel,
        priority: g.priority,
      })),
      trackedApplications: applications.map((a) => ({
        roleTitle: a.roleTitle,
        company: a.company,
        status: a.status,
        deadline: a.deadline,
      })),
      rememberedAgentMemory: agentMemory.map((m) => ({
        topic: m.topic,
        detail: m.detail,
      })),
    },
    null,
    2
  );
}

export interface AgentChatResult {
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

export async function runAgentChat(
  workspace: StudentWorkspace,
  userMessage: string
): Promise<AgentChatResult> {
  const ai = getGeminiClient();
  const context = summarizeWorkspaceContext(workspace);
  const recentHistory = workspace.agentMessages.slice(-8).map((m) => ({
    role: m.role === 'user' ? 'Student' : 'CareerOS Agent',
    message: m.content,
  }));

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Student Context:\n${context}\n\nRecent Conversation:\n${JSON.stringify(
      recentHistory,
      null,
      2
    )}\n\nLatest Student Message:\n${userMessage}`,
    config: {
      systemInstruction:
        'You are CareerOS, a grounded, practical AI career advisor for university students. Reference the student profile, skills, coursework, projects, goals, applications, and remembered memory notes specifically. Always explain WHY you recommend something, propose clear, manageable next steps respecting their weekly hours, and never invent fake credentials or projects they have not built. Keep reply concise (2-4 crisp paragraphs max) and plain-spoken.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description: 'Direct, helpful response referencing specific student profile items and goals.',
          },
          reasoning: {
            type: Type.STRING,
            description: 'One concise sentence explaining how this connects to the student profile, gaps, or memory.',
          },
          memoryUpdates: {
            type: Type.ARRAY,
            description: 'New or refined goals, constraints, or preferences learned from the student message.',
            items: {
              type: Type.OBJECT,
              properties: {
                topic: { type: Type.STRING },
                detail: { type: Type.STRING },
              },
              required: ['topic', 'detail'],
            },
          },
          suggestedActions: {
            type: Type.ARRAY,
            description: '1 to 3 concrete, actionable next step buttons the student can click in CareerOS.',
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING, description: 'Short 3-6 word button label.' },
                actionType: {
                  type: Type.STRING,
                  description: 'One of: add_step, open_tab, tailor_resume, start_interview',
                },
                targetTab: {
                  type: Type.STRING,
                  description: 'One of: overview, profile, explore, studio, interviews, applications',
                },
                stepTitle: {
                  type: Type.STRING,
                  description: 'If actionType is add_step, the specific step title to add to their roadmap.',
                },
                stepCategory: {
                  type: Type.STRING,
                  description: 'One of: Skill, Project, Resume, Interview, Application',
                },
                stepEstimate: {
                  type: Type.STRING,
                  description: 'Estimated time like "45 min" or "2 hrs".',
                },
              },
              required: ['label', 'actionType', 'targetTab'],
            },
          },
        },
        required: ['reply', 'reasoning', 'memoryUpdates', 'suggestedActions'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as AgentChatResult;
  return {
    reply: parsed.reply || 'I reviewed your profile and updated your recommendations.',
    reasoning: parsed.reasoning || 'Aligned with your current skills and target roles.',
    memoryUpdates: Array.isArray(parsed.memoryUpdates) ? parsed.memoryUpdates : [],
    suggestedActions: Array.isArray(parsed.suggestedActions) ? parsed.suggestedActions : [],
  };
}

export interface RecommendationsPayload {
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

export async function generateRecommendations(
  workspace: StudentWorkspace
): Promise<RecommendationsPayload> {
  const ai = getGeminiClient();
  const context = summarizeWorkspaceContext(workspace);

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Analyze this student's profile, skills, coursework, projects, achievements, and career goals, and generate tailored recommendations:\n${context}`,
    config: {
      systemInstruction:
        'You are CareerOS. Generate realistic, personalized career recommendations grounded strictly in the student profile. Provide 2 learning paths, 2 hands-on portfolio projects, 3 realistic internship or entry-level opportunities matching their graduation timeline, and 3 prioritized skill gaps. Explain the rationale for every item by citing their actual coursework, projects, or goals. Do not invent fake percentages.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          learningPaths: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                focusArea: { type: Type.STRING },
                duration: { type: Type.STRING },
                level: { type: Type.STRING },
                rationale: { type: Type.STRING },
                skillsGained: { type: Type.ARRAY, items: { type: Type.STRING } },
                modules: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['title', 'focusArea', 'duration', 'level', 'rationale', 'skillsGained', 'modules'],
            },
          },
          recommendedProjects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                difficulty: { type: Type.STRING },
                duration: { type: Type.STRING },
                rationale: { type: Type.STRING },
                skillsPracticed: { type: Type.ARRAY, items: { type: Type.STRING } },
                deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['title', 'difficulty', 'duration', 'rationale', 'skillsPracticed', 'deliverables'],
            },
          },
          opportunities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                company: { type: Type.STRING },
                type: { type: Type.STRING, description: 'Internship, Entry-Level, or Fellowship' },
                location: { type: Type.STRING },
                compensation: { type: Type.STRING },
                deadline: { type: Type.STRING, description: 'YYYY-MM-DD date' },
                fitLabel: { type: Type.STRING, description: 'Short descriptive fit summary, e.g. Strong Fit · CS + HCI' },
                rationale: { type: Type.STRING },
                matchingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                skillsToBuild: { type: Type.ARRAY, items: { type: Type.STRING } },
                description: { type: Type.STRING },
              },
              required: [
                'title',
                'company',
                'type',
                'location',
                'compensation',
                'deadline',
                'fitLabel',
                'rationale',
                'matchingSkills',
                'skillsToBuild',
                'description',
              ],
            },
          },
          skillGaps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                currentLevel: { type: Type.STRING },
                targetLevel: { type: Type.STRING },
                priority: { type: Type.STRING, description: 'High, Medium, or Foundational' },
                whyItMatters: { type: Type.STRING },
                nextStep: { type: Type.STRING },
              },
              required: ['skill', 'currentLevel', 'targetLevel', 'priority', 'whyItMatters', 'nextStep'],
            },
          },
        },
        required: ['learningPaths', 'recommendedProjects', 'opportunities', 'skillGaps'],
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim()) as RecommendationsPayload;
}

export interface TailorResumePayload {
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

export async function tailorResumeWithAI(
  workspace: StudentWorkspace,
  targetRole: string,
  targetCompany: string,
  jobDescription: string
): Promise<TailorResumePayload> {
  const ai = getGeminiClient();
  const context = summarizeWorkspaceContext(workspace);

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Student Context:\n${context}\n\nTarget Role: ${targetRole}\nTarget Company: ${targetCompany}\nJob Description / Focus:\n${jobDescription}`,
    config: {
      systemInstruction:
        'You are CareerOS Resume & Portfolio Strategist. Tailor the student resume summary, LinkedIn headline/about bio, highlighted skills, and project bullet points strictly using real facts, coursework, metrics, and projects present in their Student Context. Never fabricate employment, metrics, or skills they do not have. Explain clearly what was emphasized and why.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          linkedinHeadline: { type: Type.STRING },
          linkedinAbout: { type: Type.STRING },
          highlightedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          tailoredProjects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                projectId: { type: Type.STRING },
                title: { type: Type.STRING },
                bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['projectId', 'title', 'bullets'],
            },
          },
          explanation: { type: Type.STRING },
        },
        required: [
          'summary',
          'linkedinHeadline',
          'linkedinAbout',
          'highlightedSkills',
          'tailoredProjects',
          'explanation',
        ],
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim()) as TailorResumePayload;
}

export interface InterviewTurnPayload {
  feedback?: {
    strengths: string[];
    improvements: string[];
    starCheck: string;
    strongerVersion: string;
  };
  nextQuestion: string;
  completed?: boolean;
}

export async function runMockInterviewTurn(params: {
  workspace: StudentWorkspace;
  targetRole: string;
  company: string;
  interviewType: string;
  turns: Array<{ role: string; content: string }>;
  candidateAnswer?: string;
}): Promise<InterviewTurnPayload> {
  const ai = getGeminiClient();
  const context = summarizeWorkspaceContext(params.workspace);
  const isStart = !params.candidateAnswer;

  const prompt = isStart
    ? `Start a realistic ${params.interviewType} mock interview for ${params.targetRole} at ${params.company}. Ground the opening question in the student's actual projects or coursework.\n\nStudent Context:\n${context}`
    : `Student Context:\n${context}\n\nInterview Role: ${params.targetRole} at ${params.company} (${params.interviewType})\nTranscript so far:\n${JSON.stringify(
        params.turns,
        null,
        2
      )}\n\nLatest Candidate Answer:\n${params.candidateAnswer}\n\nEvaluate the candidate's answer constructively (strengths, concrete improvements, STAR/clarity check, and a sharper example phrasing grounded in their real experience), then ask the next follow-up question.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction:
        'You are a thoughtful engineering & product interviewer and coach at CareerOS. Ask realistic, profile-grounded questions one at a time. When evaluating an answer, give specific, actionable feedback without harshness or fake numeric scores.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          feedback: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
              starCheck: { type: Type.STRING },
              strongerVersion: { type: Type.STRING },
            },
            required: ['strengths', 'improvements', 'starCheck', 'strongerVersion'],
          },
          nextQuestion: { type: Type.STRING },
        },
        required: ['nextQuestion'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as InterviewTurnPayload;
  if (isStart) {
    return { nextQuestion: parsed.nextQuestion };
  }
  return parsed;
}
