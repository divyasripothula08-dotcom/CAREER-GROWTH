import React, { useState, useEffect } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  FolderGit2,
  Loader2,
  Printer,
  Sparkles,
} from 'lucide-react';
import type { StudentWorkspace, TailoredResume } from '../types.ts';

interface StudioViewProps {
  workspace: StudentWorkspace;
  prefillTarget?: { roleTitle: string; company: string; jobDescription?: string } | null;
  onTailorResume: (params: {
    targetRole: string;
    targetCompany: string;
    jobDescription: string;
  }) => Promise<TailoredResume>;
  onTogglePortfolioProject: (projectId: string) => void;
}

export const StudioView: React.FC<StudioViewProps> = ({
  workspace,
  prefillTarget,
  onTailorResume,
  onTogglePortfolioProject,
}) => {
  const [studioTab, setStudioTab] = useState<'resume' | 'portfolio'>('resume');
  const [selectedResumeId, setSelectedResumeId] = useState<string>(
    workspace.resumes[0]?.id || ''
  );

  const [targetRole, setTargetRole] = useState(
    prefillTarget?.roleTitle || workspace.profile.goals.targetRoles[0] || 'Product Engineer Intern'
  );
  const [targetCompany, setTargetCompany] = useState(
    prefillTarget?.company || workspace.applications[0]?.company || 'Watershed'
  );
  const [jobDescription, setJobDescription] = useState(
    prefillTarget?.jobDescription ||
      'Looking for an engineering intern with strong TypeScript, React, data visualization, and backend API design experience.'
  );

  const [isTailoring, setIsTailoring] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (prefillTarget) {
      setStudioTab('resume');
      setTargetRole(prefillTarget.roleTitle);
      setTargetCompany(prefillTarget.company);
      if (prefillTarget.jobDescription) {
        setJobDescription(prefillTarget.jobDescription);
      }
    }
  }, [prefillTarget]);

  const activeResume =
    workspace.resumes.find((r) => r.id === selectedResumeId) || workspace.resumes[0] || null;

  const handleTailorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRole.trim() || isTailoring) return;
    setIsTailoring(true);
    setErrorMsg(null);
    try {
      const created = await onTailorResume({
        targetRole: targetRole.trim(),
        targetCompany: targetCompany.trim() || 'Target Company',
        jobDescription: jobDescription.trim(),
      });
      setSelectedResumeId(created.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to tailor resume');
    } finally {
      setIsTailoring(false);
    }
  };

  const handleCopy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const formatResumeMarkdown = (res: TailoredResume): string => {
    const { profile } = workspace;
    const lines = [
      `# ${profile.fullName}`,
      `${profile.location} · ${profile.email || 'student@university.edu'}`,
      `**Target:** ${res.targetRole} (${res.targetCompany})`,
      '',
      '## Summary',
      res.summary,
      '',
      '## Education',
      `**${profile.university}** — ${profile.major}${profile.minor ? `, Minor in ${profile.minor}` : ''} (${profile.year})${profile.gpa ? ` · GPA ${profile.gpa}` : ''}`,
      profile.coursework.length > 0
        ? `Relevant Coursework: ${profile.coursework.map((c) => `${c.code} ${c.title}`).join(', ')}`
        : '',
      '',
      '## Technical & Core Skills',
      res.highlightedSkills.join(' · '),
      '',
      '## Selected Projects',
      ...res.tailoredProjects.flatMap((p) => [
        `### ${p.title}`,
        ...p.bullets.map((b) => `- ${b}`),
        '',
      ]),
    ];
    return lines.filter(Boolean).join('\n');
  };

  const featuredProjects = workspace.profile.projects.filter((p) => p.featuredInPortfolio);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="no-print flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Resume, LinkedIn & Portfolio Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tailor your resume and professional bio for specific roles, or curate your live student portfolio.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setStudioTab('resume')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              studioTab === 'resume'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tailored Resume & Profile
          </button>
          <button
            type="button"
            onClick={() => setStudioTab('portfolio')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              studioTab === 'portfolio'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Portfolio Showcase ({featuredProjects.length})
          </button>
        </div>
      </div>

      {studioTab === 'resume' ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left: AI Tailor Controls & Saved Versions */}
          <div className="no-print lg:col-span-5 space-y-6">
            <form
              onSubmit={handleTailorSubmit}
              className="rounded-lg border border-slate-200 bg-white p-5 space-y-4"
            >
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Tailor for a Target Role
                </h2>
                <p className="text-xs text-slate-500">
                  CareerOS rewrites your summary, project bullets, and LinkedIn bio strictly from your verified profile.
                </p>
              </div>

              {workspace.applications.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Quick-fill from Tracked Application
                  </label>
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      const app = workspace.applications.find((a) => a.id === e.target.value);
                      if (app) {
                        setTargetRole(app.roleTitle);
                        setTargetCompany(app.company);
                        if (app.jobDescription) setJobDescription(app.jobDescription);
                      }
                    }}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800"
                  >
                    <option value="">Choose a tracked role…</option>
                    {workspace.applications.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.company} — {a.roleTitle}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Target Role
                  </label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    value={targetCompany}
                    onChange={(e) => setTargetCompany(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Job Description or Focus Notes
                </label>
                <textarea
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste key responsibilities or skills from the posting…"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isTailoring || !targetRole.trim()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50 transition-colors"
              >
                {isTailoring ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Tailoring Resume & Bio…</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Tailor Resume & Profile with AI</span>
                  </>
                )}
              </button>
            </form>

            {/* Saved Versions */}
            <div className="rounded-lg border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-5 py-3.5">
                <h3 className="text-sm font-semibold text-slate-900">
                  Saved Tailored Versions ({workspace.resumes.length})
                </h3>
              </div>
              <div className="divide-y divide-slate-100">
                {workspace.resumes.length === 0 ? (
                  <div className="px-5 py-6 text-xs text-slate-500">
                    Generate your first tailored resume above to save and compare versions.
                  </div>
                ) : (
                  workspace.resumes.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => setSelectedResumeId(res.id)}
                      className={`w-full px-5 py-3 text-left transition-colors ${
                        activeResume?.id === res.id ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-900 truncate">
                        {res.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                        {res.targetCompany} · Updated {res.updatedAt.slice(0, 10)}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Live Printable Resume & LinkedIn Output */}
          <div className="lg:col-span-7 space-y-6">
            {!activeResume ? (
              <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
                <p className="text-sm font-medium text-slate-800">No tailored resume selected</p>
                <p className="mt-1 text-xs text-slate-500">
                  Enter a target role on the left to generate a tailored resume and LinkedIn bio.
                </p>
              </div>
            ) : (
              <>
                {/* Why these edits were made */}
                <div className="no-print rounded-lg border border-slate-200 bg-white px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-xs text-slate-600 leading-relaxed">
                    <span className="font-semibold text-slate-900">Tailoring Strategy: </span>
                    {activeResume.explanation}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy('md', formatResumeMarkdown(activeResume))
                      }
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      {copiedKey === 'md' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedKey === 'md' ? 'Copied' : 'Copy Markdown'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print / PDF</span>
                    </button>
                  </div>
                </div>

                {/* Printable Resume Sheet */}
                <div className="print-only-surface rounded-lg border border-slate-200 bg-white p-8 space-y-5">
                  <div className="border-b border-slate-200 pb-4">
                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      {workspace.profile.fullName}
                    </h2>
                    <div className="mt-1 text-xs text-slate-600">
                      {workspace.profile.location}
                      {workspace.profile.email ? ` · ${workspace.profile.email}` : ''} ·{' '}
                      {workspace.profile.university} ({workspace.profile.year})
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                      Profile Summary
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">
                      {activeResume.summary}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                      Education & Coursework
                    </h3>
                    <div className="mt-1.5 text-sm font-medium text-slate-900">
                      {workspace.profile.university} — B.S. {workspace.profile.major}
                      {workspace.profile.minor ? `, Minor in ${workspace.profile.minor}` : ''}
                      {workspace.profile.gpa ? ` · GPA ${workspace.profile.gpa}` : ''}
                    </div>
                    {workspace.profile.coursework.length > 0 && (
                      <p className="mt-1 text-xs text-slate-600">
                        Coursework:{' '}
                        {workspace.profile.coursework
                          .map((c) => `${c.code} (${c.title})`)
                          .join(', ')}
                      </p>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                      Highlighted Skills
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-800">
                      {activeResume.highlightedSkills.join(' · ')}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                      Tailored Project Experience
                    </h3>
                    {activeResume.tailoredProjects.map((tp) => (
                      <div key={tp.projectId || tp.title}>
                        <div className="text-sm font-semibold text-slate-900">{tp.title}</div>
                        <ul className="mt-1 list-disc pl-5 space-y-1 text-xs text-slate-700 leading-relaxed">
                          {tp.bullets.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {workspace.profile.achievements.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                        Honors & Leadership
                      </h3>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                        {workspace.profile.achievements.map((a) => (
                          <li key={a.id}>
                            <span className="font-semibold text-slate-900">{a.title}</span> —{' '}
                            {a.issuer} ({a.date})
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* LinkedIn / Professional Profile Copy */}
                <div className="no-print rounded-lg border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Professional Profile & LinkedIn Copy
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          'li',
                          `${activeResume.linkedinHeadline}\n\n${activeResume.linkedinAbout}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline"
                    >
                      {copiedKey === 'li' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedKey === 'li' ? 'Copied Bio' : 'Copy Headline & About'}</span>
                    </button>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-slate-500">Headline</div>
                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {activeResume.linkedinHeadline}
                    </p>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-slate-500">About Section</div>
                    <p className="mt-1 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {activeResume.linkedinAbout}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        /* Portfolio Showcase */
        <div className="space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="text-xs font-medium text-blue-700">Live Portfolio Preview</div>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                {workspace.profile.fullName} — {workspace.profile.headline}
              </h2>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                {workspace.profile.bio}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {workspace.profile.projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onTogglePortfolioProject(p.id)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                    p.featuredInPortfolio
                      ? 'border-blue-200 bg-blue-50 text-blue-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {p.featuredInPortfolio ? 'Shown: ' : 'Hidden: '}
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          {featuredProjects.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
              Toggle one or more projects above to showcase them in your portfolio.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {featuredProjects.map((proj) => (
                <article
                  key={proj.id}
                  className="overflow-hidden rounded-lg border border-slate-200 bg-white flex flex-col"
                >
                  <div className="aspect-[4/3] w-full bg-slate-100 border-b border-slate-200 overflow-hidden flex items-center justify-center">
                    {proj.imageUrl ? (
                      <img
                        src={proj.imageUrl}
                        alt={`${proj.title} interface showcase`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-8 text-center">
                        <FolderGit2 className="h-10 w-10 text-slate-400" />
                        <div className="mt-3 font-display text-base font-semibold text-slate-700">
                          {proj.title}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {proj.techStack.join(' · ')}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="text-xs text-slate-500">
                        {proj.role} · {proj.timeframe}
                      </div>
                      <h3 className="font-display text-lg font-semibold text-slate-900">
                        {proj.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{proj.summary}</p>
                      {proj.highlights.length > 0 && (
                        <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                          {proj.highlights.map((h, idx) => (
                            <li key={idx}>{h}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                      <span>{proj.techStack.join(' · ')}</span>
                      {proj.repoUrl && (
                        <a
                          href={proj.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline shrink-0"
                        >
                          <span>Repository</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
