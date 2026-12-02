import type { CareerOSState, StudentWorkspace } from '../types.ts';

export const AVATAR_MAYA = '/src/assets/images/avatar_student_1796214943836.jpg';
export const PROJECT_CLIMATE_IMG = '/src/assets/images/project_climate_grid_1796214943517.jpg';
export const PROJECT_TRANSIT_IMG = '/src/assets/images/project_transit_app_1796214944153.jpg';

export function createBlankWorkspace(name: string, major: string, targetRole: string): StudentWorkspace {
  const id = `student-${Date.now().toString(36)}`;
  const now = new Date().toISOString();
  const safeName = name.trim() || 'New Student';
  const safeMajor = major.trim() || 'Computer Science';
  const safeRole = targetRole.trim() || 'Software Engineering Intern';

  return {
    profile: {
      id,
      fullName: safeName,
      email: '',
      university: 'State University',
      major: safeMajor,
      year: 'Junior (Class of 2027)',
      location: 'San Francisco Bay Area / Remote',
      headline: `${safeMajor} student targeting ${safeRole} roles`,
      bio: `Exploring ${safeRole} opportunities and building practical projects grounded in ${safeMajor} coursework.`,
      interests: ['Product Engineering', 'Applied AI', 'Developer Tools'],
      skills: [
        { id: 'sk-1', name: 'TypeScript', category: 'Technical', level: 'Intermediate', verifiedBy: 'Coursework' },
        { id: 'sk-2', name: 'Python', category: 'Technical', level: 'Intermediate', verifiedBy: 'Coursework' },
      ],
      coursework: [],
      projects: [],
      achievements: [],
      goals: {
        targetRoles: [safeRole],
        targetIndustries: ['Software & Developer Tools', 'Climate & Civic Tech'],
        graduationTerm: 'May 2027',
        timeline: 'Summer 2027 Internship Cycle',
        weeklyHoursAvailable: 8,
        locationPreference: 'Hybrid or Remote (US)',
        primaryObjective: `Land a ${safeRole} offer by strengthening portfolio proof and technical interview fluency.`,
      },
    },
    steps: [
      {
        id: 'step-init-1',
        title: 'Add 2 core university courses and 1 hands-on project to your profile',
        rationale: 'Your profile projects and coursework give CareerOS concrete evidence to tailor resumes and explain recommendations.',
        category: 'Skill',
        estimatedTime: '15 min',
        completed: false,
        linkedRoute: 'profile',
      },
      {
        id: 'step-init-2',
        title: 'Generate personalized learning paths & target internships',
        rationale: 'Once your skills and goals are set, CareerOS maps exact skill gaps and realistic target roles.',
        category: 'Application',
        estimatedTime: '5 min',
        completed: false,
        linkedRoute: 'explore',
      },
    ],
    learningPaths: [],
    recommendedProjects: [],
    opportunities: [],
    skillGaps: [],
    applications: [],
    resumes: [],
    interviews: [],
    agentMemory: [
      {
        id: 'mem-init-1',
        topic: 'Target Career Goal',
        detail: `Targeting ${safeRole} roles with ${safeMajor} background.`,
        updatedAt: now,
      },
    ],
    agentMessages: [
      {
        id: 'msg-init-1',
        role: 'assistant',
        content: `Welcome to CareerOS, ${safeName}. I already have your target goal (${safeRole}) in memory. Start by adding your coursework and projects in Student Profile, or ask me to map out your first 4-week roadmap.`,
        reasoning: 'Grounded in your initial onboarding profile.',
        suggestedActions: [
          { label: 'Complete Student Profile', actionType: 'open_tab', targetTab: 'profile' },
          { label: 'Explore Paths & Roles', actionType: 'open_tab', targetTab: 'explore' },
        ],
        timestamp: now,
      },
    ],
    lastRecommendationSync: now,
  };
}

export const INITIAL_CAREEROS_STATE: CareerOSState = {
  activeStudentId: 'maya-lin',
  workspaces: {
    'maya-lin': {
      profile: {
        id: 'maya-lin',
        fullName: 'Maya Lin',
        email: 'maya.lin@berkeley.edu',
        university: 'UC Berkeley',
        major: 'Computer Science',
        minor: 'Human-Centered Design',
        year: 'Junior (Class of 2027)',
        gpa: '3.82',
        location: 'Berkeley, CA',
        headline: 'CS & HCI Junior building accessible data systems and full-stack product interfaces',
        bio: 'Computer Science undergraduate focusing on frontend systems, human-computer interaction, and civic data tooling. Looking for Summer 2027 Product Engineering or Full-Stack Software Engineering internships where strong design craft meets reliable TypeScript/Python engineering.',
        avatarUrl: AVATAR_MAYA,
        interests: [
          'Product Engineering',
          'Climate & Grid Analytics',
          'Accessible Transit Systems',
          'Design Systems',
          'Human-AI Interaction',
        ],
        skills: [
          { id: 's1', name: 'TypeScript', category: 'Technical', level: 'Advanced', verifiedBy: 'GridPulse Dashboard & CS 169A' },
          { id: 's2', name: 'React', category: 'Technical', level: 'Advanced', verifiedBy: 'GridPulse & CampusTransit' },
          { id: 's3', name: 'Python', category: 'Technical', level: 'Intermediate', verifiedBy: 'CS 188 & Data 100' },
          { id: 's4', name: 'SQL & Data Modeling', category: 'Data', level: 'Intermediate', verifiedBy: 'CS 186 Intro to Databases' },
          { id: 's5', name: 'Node.js / REST APIs', category: 'Technical', level: 'Intermediate', verifiedBy: 'CampusTransit Backend' },
          { id: 's6', name: 'UI Systems & Figma', category: 'Design', level: 'Advanced', verifiedBy: 'DES INV 23 & Portfolio' },
          { id: 's7', name: 'Automated Testing (Playwright/Vitest)', category: 'Technical', level: 'Beginner', verifiedBy: 'Self-study' },
          { id: 's8', name: 'System Design Fundamentals', category: 'Technical', level: 'Beginner', verifiedBy: 'CS 162 Reading' },
        ],
        coursework: [
          {
            id: 'c1',
            code: 'CS 169A',
            title: 'Introduction to Software Engineering',
            term: 'Fall 2026',
            grade: 'A',
            keyTopics: ['Agile Delivery', 'RESTful APIs', 'Test-Driven Development', 'CI/CD'],
          },
          {
            id: 'c2',
            code: 'CS 186',
            title: 'Introduction to Database Systems',
            term: 'Spring 2026',
            grade: 'A-',
            keyTopics: ['PostgreSQL', 'Query Optimization', 'B+ Trees', 'Transactions'],
          },
          {
            id: 'c3',
            code: 'CS 160',
            title: 'User Interface Design & Development',
            term: 'Fall 2026',
            grade: 'In Progress',
            keyTopics: ['Contextual Inquiry', 'Prototyping', 'WCAG Accessibility', 'Heuristic Evaluation'],
          },
          {
            id: 'c4',
            code: 'DATA 100',
            title: 'Principles & Techniques of Data Science',
            term: 'Spring 2026',
            grade: 'A',
            keyTopics: ['Pandas', 'Feature Engineering', 'Regression', 'Visual Analytics'],
          },
        ],
        projects: [
          {
            id: 'p1',
            title: 'GridPulse Renewable Telemetry',
            role: 'Lead Frontend & Data Engineer',
            timeframe: 'Fall 2026',
            summary:
              'Built an interactive regional microgrid analytics workspace visualizing wind, solar, and battery storage load balancing across 14 substations with sub-second chart updates.',
            highlights: [
              'Reduced time-series chart re-render latency by 42% using memoized canvas layers and windowed aggregation.',
              'Designed responsive tabular telemetry views with keyboard-accessible substation inspection.',
              'Integrated Python FastAPI forecasting endpoint predicting 24-hour peak grid demand.',
            ],
            techStack: ['TypeScript', 'React', 'Python', 'FastAPI', 'PostgreSQL'],
            repoUrl: 'https://github.com/mayalin/gridpulse',
            liveUrl: 'https://gridpulse-demo.example.edu',
            imageUrl: PROJECT_CLIMATE_IMG,
            featuredInPortfolio: true,
          },
          {
            id: 'p2',
            title: 'CampusTransit Accessible Wayfinding',
            role: 'Full-Stack Developer & UX Lead',
            timeframe: 'Spring 2026',
            summary:
              'Step-free campus routing application combining elevator outage feeds, incline grades, and live shuttle arrival times for students with mobility constraints.',
            highlights: [
              'Conducted 12 user interviews with campus disability services to prioritize step-free path constraints.',
              'Built Dijkstra-based weighted graph routing server in Node.js factoring slope steepness and elevator status.',
              'Adopted by 420+ beta testers during Spring campus accessibility week.',
            ],
            techStack: ['TypeScript', 'React', 'Node.js', 'Express', 'GeoJSON'],
            repoUrl: 'https://github.com/mayalin/campustransit',
            imageUrl: PROJECT_TRANSIT_IMG,
            featuredInPortfolio: true,
          },
        ],
        achievements: [
          {
            id: 'a1',
            title: '1st Place, Cal Civic Tech Hackathon',
            issuer: 'Berkeley Center for Technology & Society',
            date: 'October 2026',
            description: 'Won top overall prize out of 48 teams for CampusTransit Accessible Wayfinding.',
          },
          {
            id: 'a2',
            title: 'Undergraduate Teaching Mentor — CS 61B',
            issuer: 'EECS Department, UC Berkeley',
            date: 'Fall 2025 – Present',
            description: 'Lead weekly data structures lab sections for 24 sophomores and hold debugging office hours.',
          },
        ],
        goals: {
          targetRoles: ['Product Engineer Intern', 'Full-Stack Software Engineer Intern'],
          targetIndustries: ['Climate & Energy Tech', 'Developer Infrastructure', 'Civic & Transit Platforms'],
          graduationTerm: 'May 2027',
          timeline: 'Summer 2027 Internship Applications (Active Now)',
          weeklyHoursAvailable: 10,
          locationPreference: 'San Francisco Bay Area, Seattle, or Hybrid',
          primaryObjective:
            'Secure a Summer 2027 Product Engineering internship by closing gaps in production testing & backend caching while tailoring applications to mission-driven teams.',
        },
      },
      steps: [
        {
          id: 'step-1',
          title: 'Add Playwright integration tests to GridPulse and document latency benchmarks',
          rationale:
            'Your TypeScript/React skills are Advanced, but Automated Testing is currently Beginner—high-signal engineering teams look for CI test coverage on flagship projects.',
          category: 'Project',
          estimatedTime: '3 hrs',
          completed: false,
          linkedRoute: 'explore',
        },
        {
          id: 'step-2',
          title: 'Tailor resume and LinkedIn bio for Watershed Product Engineering Intern',
          rationale:
            'GridPulse directly mirrors Watershed’s carbon & energy data visualization stack; leading with your 42% render latency improvement raises recruiter relevance.',
          category: 'Resume',
          estimatedTime: '25 min',
          completed: false,
          linkedRoute: 'studio',
        },
        {
          id: 'step-3',
          title: 'Run a 3-question Behavioral + Architecture mock interview on CampusTransit',
          rationale:
            'Practicing STAR stories around your 12 disability-service interviews and graph routing trade-offs prepares you for upcoming mid-December recruiter screens.',
          category: 'Interview',
          estimatedTime: '20 min',
          completed: false,
          linkedRoute: 'interviews',
        },
        {
          id: 'step-4',
          title: 'Complete Redis caching & API rate-limiting module in Distributed Web Systems',
          rationale:
            'Bridges your CS 186 SQL background into production backend reliability before technical screens.',
          category: 'Skill',
          estimatedTime: '2 hrs',
          completed: true,
          linkedRoute: 'explore',
        },
      ],
      learningPaths: [
        {
          id: 'lp-1',
          title: 'Production Frontend Reliability & End-to-End Testing',
          focusArea: 'Software Quality & CI/CD',
          duration: '3 weeks · 4 hrs/week',
          level: 'Intermediate',
          rationale:
            'Builds directly on your CS 169A TDD coursework and upgrades Automated Testing from Beginner to job-ready for Product Engineering roles.',
          skillsGained: ['Playwright E2E Suites', 'Vitest Unit Testing', 'GitHub Actions CI', 'Web Vitals Profiling'],
          modules: [
            'Testing async state & API mocking with MSW',
            'Writing deterministic Playwright user-flow assertions',
            'Automating Lighthouse accessibility & performance budgets in CI',
          ],
          status: 'In Progress',
        },
        {
          id: 'lp-2',
          title: 'Backend Caching, Queues & System Design for Interns',
          focusArea: 'Full-Stack Architecture',
          duration: '4 weeks · 3 hrs/week',
          level: 'Intermediate',
          rationale:
            'Extends your CS 186 PostgreSQL foundation into system-design interview fluency around caching, rate limiting, and geospatial indexing.',
          skillsGained: ['Redis Caching', 'PostGIS Indexing', 'API Rate Limiting', 'Trade-off Articulation'],
          modules: [
            'Read-through caching patterns for telemetry dashboards',
            'Geospatial queries with PostGIS vs in-memory graphs',
            'Structuring 30-minute intern system design walkthroughs',
          ],
          status: 'Recommended',
        },
      ],
      recommendedProjects: [
        {
          id: 'rp-1',
          title: 'GridPulse CI Benchmark & Offline Replay Mode',
          difficulty: 'Intermediate',
          duration: '1 weekend (6 hrs)',
          rationale:
            'Strengthens your strongest climate-tech project with Automated Testing + Web Performance proof—two skills explicitly listed on Watershed and Arcadia intern descriptions.',
          skillsPracticed: ['Playwright', 'GitHub Actions', 'IndexedDB', 'Performance Profiling'],
          deliverables: [
            '12 passing end-to-end tests covering substation filtering and error recovery',
            'Before/after flamegraph write-up added to your Portfolio case study',
          ],
          addedToProjects: false,
        },
        {
          id: 'rp-2',
          title: 'Live Transit Delay Diff & Accessibility Alert Webhook',
          difficulty: 'Intermediate',
          duration: '2 weeks (8 hrs)',
          rationale:
            'Demonstrates event-driven backend engineering on top of CampusTransit so recruiters see both UI craft and resilient Node.js backend systems.',
          skillsPracticed: ['Node.js', 'Redis Pub/Sub', 'PostgreSQL', 'Webhook Reliability'],
          deliverables: [
            'Deduplicated elevator outage poller with exponential backoff',
            'Public status feed endpoint with latency & uptime metrics',
          ],
          addedToProjects: false,
        },
      ],
      opportunities: [
        {
          id: 'opp-1',
          title: 'Software Engineer Intern, Product & Data Visualization',
          company: 'Watershed',
          type: 'Internship',
          location: 'San Francisco, CA (Hybrid)',
          compensation: '$56/hr + housing stipend',
          deadline: '2026-12-18',
          fitLabel: 'Strong Fit · Climate + React/TS',
          rationale:
            'Directly aligns with your GridPulse telemetry interface, TypeScript/React depth, DATA 100 analytics background, and Climate Tech interest.',
          matchingSkills: ['TypeScript', 'React', 'Python', 'SQL & Data Modeling'],
          skillsToBuild: ['Automated Testing (Playwright/Vitest)'],
          description:
            'Build high-density enterprise decarbonization dashboards, interactive supply-chain visualizations, and fast TypeScript/React workflows alongside product designers.',
        },
        {
          id: 'opp-2',
          title: 'Product Engineering Intern',
          company: 'Figma',
          type: 'Internship',
          location: 'San Francisco, CA',
          compensation: '$58/hr + relocation',
          deadline: '2026-12-22',
          fitLabel: 'Strong Fit · CS + HCI Craft',
          rationale:
            'Your CS major + Human-Centered Design minor, CS 160 accessibility focus, and 42% canvas/chart optimization story match Figma’s Product Engineering profile.',
          matchingSkills: ['TypeScript', 'React', 'UI Systems & Figma'],
          skillsToBuild: ['System Design Fundamentals', 'Automated Testing (Playwright/Vitest)'],
          description:
            'Collaborate across engineering and design to ship high-responsiveness collaborative canvas tools, accessible component primitives, and developer workflows.',
        },
        {
          id: 'opp-3',
          title: 'Junior Full-Stack Engineer (New Grad / Co-op Track)',
          company: 'TransitApp Civic Systems',
          type: 'Entry-Level',
          location: 'Remote / Montreal / Hybrid',
          compensation: '$112k–$125k annualized',
          deadline: '2027-01-15',
          fitLabel: 'High Relevance · Mobility Domain',
          rationale:
            'CampusTransit Accessible Wayfinding and your Cal Civic Tech Hackathon win provide immediate domain proof in multimodal routing and accessibility.',
          matchingSkills: ['TypeScript', 'Node.js / REST APIs', 'React', 'UI Systems & Figma'],
          skillsToBuild: ['System Design Fundamentals'],
          description:
            'Develop real-time transit routing APIs, rider accessibility alerts, and cross-platform commuter interfaces serving 300+ municipal transit agencies.',
        },
      ],
      skillGaps: [
        {
          id: 'sg-1',
          skill: 'Automated Testing (Playwright / Vitest)',
          currentLevel: 'Beginner',
          targetLevel: 'Intermediate',
          priority: 'High',
          whyItMatters:
            'Appears in 4 of 5 target Product Engineering internship listings and validates production engineering rigor beyond classroom prototypes.',
          nextStep: 'Add an E2E test suite to GridPulse this week.',
        },
        {
          id: 'sg-2',
          skill: 'System Design & Caching Patterns',
          currentLevel: 'Beginner',
          targetLevel: 'Intermediate',
          priority: 'High',
          whyItMatters:
            'Helps you articulate database indexing, caching, and API latency trade-offs cleanly during technical interviews.',
          nextStep: 'Practice explaining CampusTransit graph caching in Interview Studio.',
        },
        {
          id: 'sg-3',
          skill: 'WCAG 2.2 Keyboard & Screen Reader Audits',
          currentLevel: 'Intermediate',
          targetLevel: 'Advanced',
          priority: 'Medium',
          whyItMatters:
            'Turns your HCI minor and CampusTransit work into a concrete differentiator for design-forward product teams.',
          nextStep: 'Publish an accessibility audit summary inside your CampusTransit portfolio case study.',
        },
      ],
      applications: [
        {
          id: 'app-1',
          roleTitle: 'Software Engineer Intern, Product & Data Visualization',
          company: 'Watershed',
          type: 'Internship',
          location: 'San Francisco, CA',
          status: 'Tailoring',
          deadline: '2026-12-18',
          matchNotes:
            'Lead with GridPulse telemetry latency reduction (42%) and DATA 100 + CS 186 coursework.',
          checklist: [
            { id: 'ck-1', label: 'Tailor resume summary & GridPulse bullets', done: true },
            { id: 'ck-2', label: 'Add Playwright test link to GitHub README', done: false },
            { id: 'ck-3', label: 'Complete 1 behavioral + 1 technical mock round', done: false },
          ],
          tailoredResumeId: 'res-1',
          jobDescription:
            'Seeking a Product & Data Visualization Engineering Intern fluent in TypeScript, React, SQL, and Python to build climate intelligence tools.',
        },
        {
          id: 'app-2',
          roleTitle: 'Product Engineering Intern',
          company: 'Figma',
          type: 'Internship',
          location: 'San Francisco, CA',
          status: 'Applied',
          deadline: '2026-12-22',
          appliedDate: '2026-11-28',
          matchNotes:
            'Highlighted CS 160 UI engineering, accessibility research, and portfolio link.',
          checklist: [
            { id: 'ck-4', label: 'Submit tailored portfolio & resume', done: true },
            { id: 'ck-5', label: 'Prepare CampusTransit technical deep-dive', done: false },
          ],
        },
        {
          id: 'app-3',
          roleTitle: 'Frontend Systems Intern',
          company: 'Linear',
          type: 'Internship',
          location: 'Remote (US)',
          status: 'Interviewing',
          deadline: '2026-12-12',
          appliedDate: '2026-11-19',
          matchNotes:
            'Recruiter screen passed; 45-min UI performance & state architecture interview scheduled.',
          checklist: [
            { id: 'ck-6', label: 'Review React rendering & memoization trade-offs', done: true },
            { id: 'ck-7', label: 'Practice keyboard-first UX storytelling in Interview Studio', done: false },
          ],
        },
      ],
      resumes: [
        {
          id: 'res-1',
          title: 'Watershed — Product & Data Visualization Intern',
          targetRole: 'Software Engineer Intern, Product & Data Visualization',
          targetCompany: 'Watershed',
          updatedAt: '2026-12-01T18:10:00.000Z',
          summary:
            'UC Berkeley Computer Science & Human-Centered Design junior (3.82 GPA) experienced in TypeScript, React, Python, and PostgreSQL. Built sub-second renewable grid telemetry interfaces and accessible civic routing systems backed by empirical user research.',
          linkedinHeadline:
            'CS & HCI Junior at UC Berkeley · Building Data-Dense Climate & Civic Interfaces (TypeScript, React, Python)',
          linkedinAbout:
            'I study Computer Science and Human-Centered Design at UC Berkeley, where I focus on turning complex datasets into calm, fast, and accessible software. Recently, I engineered GridPulse (a renewable microgrid telemetry dashboard cutting chart re-render latency by 42%) and won 1st place at the Cal Civic Tech Hackathon for CampusTransit Accessible Wayfinding. Seeking Summer 2027 Product & Full-Stack Engineering internships in climate, developer tools, or civic infrastructure.',
          highlightedSkills: [
            'TypeScript',
            'React',
            'Python',
            'SQL & Data Modeling',
            'Node.js / REST APIs',
            'UI Systems & Figma',
          ],
          tailoredProjects: [
            {
              projectId: 'p1',
              title: 'GridPulse Renewable Telemetry',
              bullets: [
                'Engineered a TypeScript/React microgrid analytics workspace tracking wind, solar, and storage loads across 14 substations.',
                'Cut time-series visualization re-render latency by 42% through windowed data aggregation and memoized rendering layers.',
                'Built a FastAPI + PostgreSQL forecasting endpoint delivering 24-hour regional demand projections.',
              ],
            },
            {
              projectId: 'p2',
              title: 'CampusTransit Accessible Wayfinding',
              bullets: [
                'Developed a weighted graph routing API in Node.js combining real-time elevator status, slope grades, and shuttle feeds.',
                'Translated 12 disability-service user interviews into WCAG-compliant step-free navigation adopted by 420+ beta riders.',
              ],
            },
          ],
          explanation:
            'Prioritized GridPulse telemetry performance metrics and PostgreSQL/Python data modeling at the top to mirror Watershed’s climate data visualization stack.',
        },
      ],
      interviews: [
        {
          id: 'int-1',
          targetRole: 'Frontend Systems Intern',
          company: 'Linear',
          interviewType: 'Technical',
          createdAt: '2026-12-01T14:00:00.000Z',
          completed: false,
          turns: [
            {
              id: 'turn-1',
              role: 'interviewer',
              content:
                'Looking at your GridPulse project, you mentioned cutting time-series chart re-render latency by 42%. Walk me through how you diagnosed the bottleneck and what trade-offs you made between client aggregation and server pagination.',
              timestamp: '2026-12-01T14:00:10.000Z',
            },
          ],
        },
      ],
      agentMemory: [
        {
          id: 'm1',
          topic: 'Summer 2027 Internship Goal',
          detail: 'Targeting Product Engineering & Full-Stack Internships in Climate Tech, Developer Tools, or Civic Tech (Bay Area / Hybrid).',
          updatedAt: '2026-12-01T10:00:00.000Z',
        },
        {
          id: 'm2',
          topic: 'Current Priority Skill Gap',
          detail: 'Needs production Automated Testing (Playwright/Vitest) proof on GridPulse and sharper System Design articulation before Linear & Watershed technical screens.',
          updatedAt: '2026-12-01T15:30:00.000Z',
        },
        {
          id: 'm3',
          topic: 'Weekly Bandwidth',
          detail: '10 hrs/week available alongside Fall 2026 CS 169A and CS 160 coursework.',
          updatedAt: '2026-12-01T15:30:00.000Z',
        },
      ],
      agentMessages: [
        {
          id: 'am-1',
          role: 'assistant',
          content:
            'Hi Maya — I reviewed your UC Berkeley coursework (CS 169A, CS 186, CS 160), your GridPulse and CampusTransit builds, and your active Linear & Watershed applications. Your frontend and HCI foundation is already strong; the fastest way to boost your offer odds over the next 10 days is pairing a Playwright test suite on GridPulse with one focused technical mock round for your upcoming Linear screen.',
          reasoning:
            'Combines your 10 hr/week bandwidth with your immediate December 12 & December 18 deadlines and Beginner-level testing gap.',
          suggestedActions: [
            {
              label: 'Practice Linear Technical Screen',
              actionType: 'open_tab',
              targetTab: 'interviews',
            },
            {
              label: 'Tailor Resume for Watershed',
              actionType: 'open_tab',
              targetTab: 'studio',
            },
            {
              label: 'View Skill Gaps & Learning Paths',
              actionType: 'open_tab',
              targetTab: 'explore',
            },
          ],
          timestamp: '2026-12-02T04:00:00.000Z',
        },
      ],
      lastRecommendationSync: '2026-12-02T04:00:00.000Z',
    },
  },
};
