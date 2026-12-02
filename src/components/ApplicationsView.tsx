import React, { useState } from 'react';
import { CheckCircle2, Circle, Plus, Search, Trash2 } from 'lucide-react';
import type { ApplicationItem, ApplicationStatus } from '../types.ts';

interface ApplicationsViewProps {
  applications: ApplicationItem[];
  onAddApplication: (app: Omit<ApplicationItem, 'id'>) => void;
  onUpdateApplication: (next: ApplicationItem) => void;
  onDeleteApplication: (id: string) => void;
  onTailorResumeForApp: (app: ApplicationItem) => void;
  onPracticeInterviewForApp: (app: ApplicationItem) => void;
}

const STATUSES: Array<'All' | ApplicationStatus> = [
  'All',
  'Saved',
  'Tailoring',
  'Applied',
  'Interviewing',
  'Offer',
];

export const ApplicationsView: React.FC<ApplicationsViewProps> = ({
  applications,
  onAddApplication,
  onUpdateApplication,
  onDeleteApplication,
  onTailorResumeForApp,
  onPracticeInterviewForApp,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(applications[0]?.id || '');
  const [showAddForm, setShowAddForm] = useState(false);

  const [roleTitle, setRoleTitle] = useState('');
  const [company, setCompany] = useState('');
  const [type, setType] = useState<ApplicationItem['type']>('Internship');
  const [location, setLocation] = useState('');
  const [deadline, setDeadline] = useState('');
  const [matchNotes, setMatchNotes] = useState('');
  const [newTaskLabel, setNewTaskLabel] = useState('');

  const filtered = applications.filter((app) => {
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      app.roleTitle.toLowerCase().includes(q) ||
      app.company.toLowerCase().includes(q) ||
      app.location.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const selectedApp =
    applications.find((a) => a.id === selectedId) || filtered[0] || null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleTitle.trim() || !company.trim()) return;
    onAddApplication({
      roleTitle: roleTitle.trim(),
      company: company.trim(),
      type,
      location: location.trim() || 'Remote / Hybrid',
      status: 'Saved',
      deadline: deadline.trim() || undefined,
      matchNotes: matchNotes.trim() || 'Added manually to hiring pipeline.',
      checklist: [
        { id: `ck-${Date.now()}-1`, label: 'Tailor resume and cover note', done: false },
        { id: `ck-${Date.now()}-2`, label: 'Submit application', done: false },
        { id: `ck-${Date.now()}-3`, label: 'Complete 1 mock interview round', done: false },
      ],
    });
    setRoleTitle('');
    setCompany('');
    setLocation('');
    setDeadline('');
    setMatchNotes('');
    setShowAddForm(false);
  };

  const handleToggleChecklist = (app: ApplicationItem, itemId: string) => {
    onUpdateApplication({
      ...app,
      checklist: app.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)),
    });
  };

  const handleAddChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !newTaskLabel.trim()) return;
    onUpdateApplication({
      ...selectedApp,
      checklist: [
        ...selectedApp.checklist,
        { id: `ck-${Date.now().toString(36)}`, label: newTaskLabel.trim(), done: false },
      ],
    });
    setNewTaskLabel('');
  };

  const statusColorClass = (status: ApplicationStatus): string => {
    switch (status) {
      case 'Offer':
      case 'Interviewing':
        return 'text-emerald-700 font-semibold';
      case 'Applied':
        return 'text-blue-700 font-medium';
      case 'Tailoring':
        return 'text-amber-700 font-medium';
      default:
        return 'text-slate-600 font-medium';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Application Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track internships and entry-level roles from Saved to Offer, with tailored resumes and interview prep linked per role.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{showAddForm ? 'Close Form' : 'Add Application'}</span>
        </button>
      </div>

      {/* Add Application Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-lg border border-slate-200 bg-white p-5 space-y-3"
        >
          <h2 className="text-sm font-semibold text-slate-900">Track a New Opportunity</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company (e.g. Stripe)"
              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
            />
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="Role title"
              className="lg:col-span-2 rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ApplicationItem['type'])}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800"
            >
              <option value="Internship">Internship</option>
              <option value="Entry-Level">Entry-Level</option>
              <option value="Fellowship">Fellowship</option>
            </select>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              aria-label="Application deadline"
              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (e.g. San Francisco / Remote)"
              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
            />
            <input
              type="text"
              value={matchNotes}
              onChange={(e) => setMatchNotes(e.target.value)}
              placeholder="Key fit notes or referral context"
              className="sm:col-span-2 rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!company.trim() || !roleTitle.trim()}
              className="rounded-md bg-blue-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-40"
            >
              Save Application
            </button>
          </div>
        </form>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === st
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by company, role, location…"
            className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Table + Detail Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 rounded-lg border border-slate-200 bg-white overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-700">No applications match this filter</p>
              <p className="mt-1 text-xs text-slate-500">
                Add a role above or track an opportunity from Explore.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-500 font-medium">
                    <th className="px-4 py-3">Company & Role</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Deadline</th>
                    <th className="px-4 py-3 text-right">Checklist</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((app) => {
                    const done = app.checklist.filter((c) => c.done).length;
                    const isSelected = selectedApp?.id === app.id;
                    return (
                      <tr
                        key={app.id}
                        onClick={() => setSelectedId(app.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">{app.company}</div>
                          <div className="text-slate-600">{app.roleTitle}</div>
                        </td>
                        <td className="px-3 py-3">
                          <span className={statusColorClass(app.status)}>{app.status}</span>
                        </td>
                        <td className="px-3 py-3 text-slate-500 tabular-nums whitespace-nowrap">
                          {app.deadline || 'Rolling'}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-600 tabular-nums whitespace-nowrap">
                          {done}/{app.checklist.length}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Selected Application Detail */}
        <div className="lg:col-span-5 rounded-lg border border-slate-200 bg-white p-5 space-y-5">
          {!selectedApp ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Select an application row to manage its status, checklist, and tailored materials.
            </p>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500">
                    {selectedApp.type} · {selectedApp.location}
                  </div>
                  <h2 className="mt-0.5 font-display text-lg font-semibold text-slate-900">
                    {selectedApp.company}
                  </h2>
                  <div className="text-sm text-slate-700">{selectedApp.roleTitle}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteApplication(selectedApp.id)}
                  aria-label={`Delete application for ${selectedApp.company}`}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Pipeline Stage
                  </label>
                  <select
                    value={selectedApp.status}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...selectedApp,
                        status: e.target.value as ApplicationStatus,
                      })
                    }
                    className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                  >
                    {STATUSES.filter((s) => s !== 'All').map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                    <option value="Archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={selectedApp.deadline || ''}
                    onChange={(e) =>
                      onUpdateApplication({
                        ...selectedApp,
                        deadline: e.target.value || undefined,
                      })
                    }
                    className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Strategy & Fit Notes
                </label>
                <textarea
                  rows={2}
                  value={selectedApp.matchNotes}
                  onChange={(e) =>
                    onUpdateApplication({ ...selectedApp, matchNotes: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4">
                <div className="text-xs font-semibold text-slate-800">Role Checklist</div>
                {selectedApp.checklist.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToggleChecklist(selectedApp, item.id)}
                    className="flex w-full items-center gap-2.5 text-left py-1 text-xs"
                  >
                    {item.done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span className={item.done ? 'line-through text-slate-400' : 'text-slate-700'}>
                      {item.label}
                    </span>
                  </button>
                ))}
                <form onSubmit={handleAddChecklistItem} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newTaskLabel}
                    onChange={(e) => setNewTaskLabel(e.target.value)}
                    placeholder="Add checklist item…"
                    className="flex-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={!newTaskLabel.trim()}
                    className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Add
                  </button>
                </form>
              </div>

              <div className="flex items-center gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => onTailorResumeForApp(selectedApp)}
                  className="flex-1 rounded-md bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap"
                >
                  Tailor Resume
                </button>
                <button
                  type="button"
                  onClick={() => onPracticeInterviewForApp(selectedApp)}
                  className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                >
                  Practice Interview
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
