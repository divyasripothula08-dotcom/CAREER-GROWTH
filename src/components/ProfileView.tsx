import React, { useState } from 'react';
import {
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  User,
} from 'lucide-react';
import type {
  AchievementItem,
  CourseworkItem,
  ProjectItem,
  SkillLevel,
  StudentProfile,
  StudentSkill,
} from '../types.ts';

interface ProfileViewProps {
  profile: StudentProfile;
  onUpdateProfile: (next: StudentProfile) => void;
  onSyncRecommendations: () => Promise<void>;
  isSyncing: boolean;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  onUpdateProfile,
  onSyncRecommendations,
  isSyncing,
}) => {
  const [imgError, setImgError] = useState(false);

  // Add forms
  const [newInterest, setNewInterest] = useState('');
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] = useState<StudentSkill['category']>('Technical');
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('Intermediate');
  const [skillVerifiedBy, setSkillVerifiedBy] = useState('');

  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseTerm, setCourseTerm] = useState('Fall 2026');
  const [courseTopics, setCourseTopics] = useState('');

  const [projTitle, setProjTitle] = useState('');
  const [projRole, setProjRole] = useState('');
  const [projTimeframe, setProjTimeframe] = useState('Fall 2026');
  const [projSummary, setProjSummary] = useState('');
  const [projStack, setProjStack] = useState('');
  const [projHighlight, setProjHighlight] = useState('');

  const [achTitle, setAchTitle] = useState('');
  const [achIssuer, setAchIssuer] = useState('');
  const [achDate, setAchDate] = useState('Fall 2026');
  const [achDesc, setAchDesc] = useState('');

  const updateField = <K extends keyof StudentProfile>(key: K, value: StudentProfile[K]) => {
    onUpdateProfile({ ...profile, [key]: value });
  };

  const updateGoals = <K extends keyof StudentProfile['goals']>(
    key: K,
    value: StudentProfile['goals'][K]
  ) => {
    onUpdateProfile({
      ...profile,
      goals: { ...profile.goals, [key]: value },
    });
  };

  const handleAddInterest = (e: React.FormEvent) => {
    e.preventDefault();
    const val = newInterest.trim();
    if (!val || profile.interests.includes(val)) return;
    updateField('interests', [...profile.interests, val]);
    setNewInterest('');
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    const item: StudentSkill = {
      id: `skill-${Date.now().toString(36)}`,
      name: skillName.trim(),
      category: skillCategory,
      level: skillLevel,
      verifiedBy: skillVerifiedBy.trim() || 'Self-reported',
    };
    updateField('skills', [...profile.skills, item]);
    setSkillName('');
    setSkillVerifiedBy('');
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode.trim() || !courseTitle.trim()) return;
    const item: CourseworkItem = {
      id: `course-${Date.now().toString(36)}`,
      code: courseCode.trim(),
      title: courseTitle.trim(),
      term: courseTerm.trim() || 'Fall 2026',
      keyTopics: courseTopics
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    updateField('coursework', [...profile.coursework, item]);
    setCourseCode('');
    setCourseTitle('');
    setCourseTopics('');
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim() || !projSummary.trim()) return;
    const item: ProjectItem = {
      id: `proj-${Date.now().toString(36)}`,
      title: projTitle.trim(),
      role: projRole.trim() || 'Builder',
      timeframe: projTimeframe.trim() || 'Fall 2026',
      summary: projSummary.trim(),
      highlights: projHighlight.trim() ? [projHighlight.trim()] : [],
      techStack: projStack
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      featuredInPortfolio: true,
    };
    updateField('projects', [item, ...profile.projects]);
    setProjTitle('');
    setProjRole('');
    setProjSummary('');
    setProjStack('');
    setProjHighlight('');
  };

  const handleAddAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!achTitle.trim() || !achIssuer.trim()) return;
    const item: AchievementItem = {
      id: `ach-${Date.now().toString(36)}`,
      title: achTitle.trim(),
      issuer: achIssuer.trim(),
      date: achDate.trim() || '2026',
      description: achDesc.trim(),
    };
    updateField('achievements', [item, ...profile.achievements]);
    setAchTitle('');
    setAchIssuer('');
    setAchDesc('');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Student Profile & Career Goals
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Everything here powers your AI Career Agent, tailored resumes, mock interviews, and matched roles.
          </p>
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
          <span>Sync Recommendations with Profile</span>
        </button>
      </div>

      {/* Identity & Goals */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center">
            {profile.avatarUrl && !imgError ? (
              <img
                src={profile.avatarUrl}
                alt={`${profile.fullName} profile portrait`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-8 w-8 text-slate-400" />
            )}
          </div>

          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">University</label>
              <input
                type="text"
                value={profile.university}
                onChange={(e) => updateField('university', e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Major & Minor</label>
              <input
                type="text"
                value={profile.major}
                onChange={(e) => updateField('major', e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Academic Year</label>
              <input
                type="text"
                value={profile.year}
                onChange={(e) => updateField('year', e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Target Role</label>
              <input
                type="text"
                value={profile.goals.targetRoles[0] || ''}
                onChange={(e) =>
                  updateGoals('targetRoles', [
                    e.target.value,
                    ...profile.goals.targetRoles.slice(1),
                  ])
                }
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Weekly Prep Hours
              </label>
              <input
                type="number"
                min={1}
                max={40}
                value={profile.goals.weeklyHoursAvailable}
                onChange={(e) =>
                  updateGoals('weeklyHoursAvailable', Math.max(1, Number(e.target.value) || 5))
                }
                className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Primary Career Objective
              </label>
              <textarea
                rows={2}
                value={profile.goals.primaryObjective}
                onChange={(e) => updateGoals('primaryObjective', e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Interests */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Career & Domain Interests</h2>
              <p className="text-xs text-slate-500">
                {profile.interests.length === 0
                  ? 'Add domains you want CareerOS to prioritize.'
                  : profile.interests.join(' · ')}
              </p>
            </div>
            <form onSubmit={handleAddInterest} className="flex items-center gap-2 shrink-0">
              <input
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                placeholder="Add domain interest…"
                className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                Add
              </button>
            </form>
          </div>
          {profile.interests.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-700">
              {profile.interests.map((interest) => (
                <span key={interest} className="inline-flex items-center gap-1.5">
                  <span>{interest}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateField(
                        'interests',
                        profile.interests.filter((i) => i !== interest)
                      )
                    }
                    aria-label={`Remove interest ${interest}`}
                    className="text-slate-400 hover:text-red-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Skills Inventory */}
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">Skills Inventory</h2>
          <p className="text-xs text-slate-500">
            Track current proficiency levels and where each skill is proven
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="px-5 py-2.5">Skill</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Proficiency</th>
                <th className="px-4 py-2.5">Verified By</th>
                <th className="px-5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profile.skills.map((sk) => (
                <tr key={sk.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-medium text-slate-900">{sk.name}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{sk.category}</td>
                  <td className="px-4 py-3">
                    <select
                      value={sk.level}
                      aria-label={`Proficiency for ${sk.name}`}
                      onChange={(e) =>
                        updateField(
                          'skills',
                          profile.skills.map((item) =>
                            item.id === sk.id
                              ? { ...item, level: e.target.value as SkillLevel }
                              : item
                          )
                        )
                      }
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{sk.verifiedBy || '—'}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'skills',
                          profile.skills.filter((item) => item.id !== sk.id)
                        )
                      }
                      aria-label={`Remove ${sk.name}`}
                      className="text-slate-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleAddSkill}
          className="grid grid-cols-1 gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-3 sm:grid-cols-12"
        >
          <input
            type="text"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            placeholder="Skill name (e.g. Docker)"
            className="sm:col-span-4 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <select
            value={skillCategory}
            onChange={(e) => setSkillCategory(e.target.value as StudentSkill['category'])}
            className="sm:col-span-2 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700"
          >
            <option value="Technical">Technical</option>
            <option value="Design">Design</option>
            <option value="Data">Data</option>
            <option value="Leadership">Leadership</option>
          </select>
          <select
            value={skillLevel}
            onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
            className="sm:col-span-2 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-700"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <input
            type="text"
            value={skillVerifiedBy}
            onChange={(e) => setSkillVerifiedBy(e.target.value)}
            placeholder="Course or project proof"
            className="sm:col-span-3 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!skillName.trim()}
            className="sm:col-span-1 inline-flex items-center justify-center rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-40"
          >
            Add
          </button>
        </form>
      </section>

      {/* Projects & Coursework Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Projects */}
        <section className="lg:col-span-7 rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Projects & Builds
            </h2>
            <p className="text-xs text-slate-500">
              Your primary proof for resumes, portfolios, and technical interview questions
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {profile.projects.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-slate-500">
                No projects added yet. Add your first academic or personal build below.
              </div>
            ) : (
              profile.projects.map((proj) => (
                <div key={proj.id} className="px-5 py-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{proj.title}</h3>
                      <div className="text-xs text-slate-500">
                        {proj.role} · {proj.timeframe}
                        {proj.techStack.length > 0 ? ` · ${proj.techStack.join(', ')}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={proj.featuredInPortfolio}
                          onChange={(e) =>
                            updateField(
                              'projects',
                              profile.projects.map((p) =>
                                p.id === proj.id
                                  ? { ...p, featuredInPortfolio: e.target.checked }
                                  : p
                              )
                            )
                          }
                          className="rounded border-slate-300 text-blue-700"
                        />
                        <span>In Portfolio</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            'projects',
                            profile.projects.filter((p) => p.id !== proj.id)
                          )
                        }
                        aria-label={`Delete project ${proj.title}`}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{proj.summary}</p>
                  {proj.highlights.length > 0 && (
                    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                      {proj.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAddProject}
            className="border-t border-slate-200 bg-slate-50/70 px-5 py-4 space-y-2.5"
          >
            <div className="text-xs font-semibold text-slate-800">Add Project</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="Project title"
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
              />
              <input
                type="text"
                value={projRole}
                onChange={(e) => setProjRole(e.target.value)}
                placeholder="Your role"
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
              />
              <input
                type="text"
                value={projTimeframe}
                onChange={(e) => setProjTimeframe(e.target.value)}
                placeholder="Term / Year"
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
              />
            </div>
            <input
              type="text"
              value={projSummary}
              onChange={(e) => setProjSummary(e.target.value)}
              placeholder="1–2 sentence summary of what you built and why"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={projStack}
                onChange={(e) => setProjStack(e.target.value)}
                placeholder="Tech stack (comma-separated)"
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
              />
              <input
                type="text"
                value={projHighlight}
                onChange={(e) => setProjHighlight(e.target.value)}
                placeholder="Key measurable outcome or highlight"
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={!projTitle.trim() || !projSummary.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Save Project</span>
            </button>
          </form>
        </section>

        {/* Coursework & Achievements */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Relevant Coursework
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {profile.coursework.length === 0 ? (
                <div className="px-5 py-6 text-xs text-slate-500">
                  No coursework recorded yet.
                </div>
              ) : (
                profile.coursework.map((c) => (
                  <div key={c.id} className="px-5 py-3 flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        {c.code} · {c.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {c.term}
                        {c.grade ? ` · Grade: ${c.grade}` : ''}
                      </div>
                      {c.keyTopics.length > 0 && (
                        <div className="mt-1 text-xs text-slate-600">
                          {c.keyTopics.join(' · ')}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'coursework',
                          profile.coursework.filter((item) => item.id !== c.id)
                        )
                      }
                      aria-label={`Remove course ${c.code}`}
                      className="text-slate-400 hover:text-red-600 p-1 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
            <form
              onSubmit={handleAddCourse}
              className="border-t border-slate-200 bg-slate-50/70 px-5 py-3 space-y-2"
            >
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  placeholder="Code (CS 162)"
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="Course title"
                  className="col-span-2 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={courseTopics}
                  onChange={(e) => setCourseTopics(e.target.value)}
                  placeholder="Key topics (comma-separated)"
                  className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={courseTerm}
                  onChange={(e) => setCourseTerm(e.target.value)}
                  placeholder="Term"
                  className="w-24 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={!courseCode.trim() || !courseTitle.trim()}
                  className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-40"
                >
                  Add
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Achievements & Leadership
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {profile.achievements.length === 0 ? (
                <div className="px-5 py-6 text-xs text-slate-500">
                  No achievements added yet.
                </div>
              ) : (
                profile.achievements.map((a) => (
                  <div key={a.id} className="px-5 py-3 flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{a.title}</div>
                      <div className="text-xs text-slate-500">
                        {a.issuer} · {a.date}
                      </div>
                      {a.description && (
                        <p className="mt-1 text-xs text-slate-600">{a.description}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'achievements',
                          profile.achievements.filter((item) => item.id !== a.id)
                        )
                      }
                      aria-label={`Remove achievement ${a.title}`}
                      className="text-slate-400 hover:text-red-600 p-1 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
            <form
              onSubmit={handleAddAchievement}
              className="border-t border-slate-200 bg-slate-50/70 px-5 py-3 space-y-2"
            >
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={achTitle}
                  onChange={(e) => setAchTitle(e.target.value)}
                  placeholder="Award, hackathon, or role"
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={achIssuer}
                  onChange={(e) => setAchIssuer(e.target.value)}
                  placeholder="Organization / Issuer"
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={achDesc}
                  onChange={(e) => setAchDesc(e.target.value)}
                  placeholder="Brief impact note"
                  className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={achDate}
                  onChange={(e) => setAchDate(e.target.value)}
                  placeholder="Date"
                  className="w-24 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  disabled={!achTitle.trim() || !achIssuer.trim()}
                  className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-40"
                >
                  Add
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};
