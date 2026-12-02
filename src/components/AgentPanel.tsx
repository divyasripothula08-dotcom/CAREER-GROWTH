import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowRight,
  Brain,
  ChevronDown,
  ChevronUp,
  Loader2,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AgentSuggestedAction,
  StudentWorkspace,
  WorkspaceTab,
} from '../types.ts';

interface AgentPanelProps {
  workspace: StudentWorkspace;
  isOpen: boolean;
  onCloseMobile: () => void;
  onSendMessage: (message: string) => Promise<void>;
  onExecuteAction: (action: AgentSuggestedAction) => void;
  onDeleteMemory: (memoryId: string) => void;
  onNavigate: (tab: WorkspaceTab) => void;
  isSending: boolean;
  errorMessage: string | null;
}

const QUICK_PROMPTS = [
  'What should I prioritize this week?',
  'Explain my biggest skill gap and how to close it',
  'Which tracked role fits my projects best right now?',
];

export const AgentPanel: React.FC<AgentPanelProps> = ({
  workspace,
  isOpen,
  onCloseMobile,
  onSendMessage,
  onExecuteAction,
  onDeleteMemory,
  isSending,
  errorMessage,
}) => {
  const [input, setInput] = useState('');
  const [memoryExpanded, setMemoryExpanded] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [workspace.agentMessages.length, isSending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setInput('');
    await onSendMessage(trimmed);
  };

  return (
    <aside
      aria-label="AI Career Agent"
      className={`${
        isOpen ? 'flex' : 'hidden xl:flex'
      } fixed inset-y-0 right-0 z-40 w-full max-w-[390px] flex-col border-l border-slate-200 bg-white xl:static xl:z-auto xl:w-[380px] xl:shrink-0`}
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
        <div className="min-w-0">
          <h2 className="font-display text-sm font-semibold text-slate-900 truncate">
            Career Agent
          </h2>
          <p className="text-xs text-slate-500 truncate">
            Connected to {workspace.profile.fullName} · {workspace.agentMemory.length} memory notes
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close Career Agent"
          className="xl:hidden inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Remembered Goals & Progress Drawer */}
      <div className="border-b border-slate-200 bg-slate-50/70">
        <button
          type="button"
          onClick={() => setMemoryExpanded((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-2.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-100/70 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Brain className="h-3.5 w-3.5 text-blue-700" />
            <span>Agent Memory & Active Context</span>
          </span>
          {memoryExpanded ? (
            <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          )}
        </button>

        {memoryExpanded && (
          <div className="max-h-56 overflow-y-auto border-t border-slate-200 px-5 py-3 space-y-2.5 bg-white">
            <p className="text-xs text-slate-500">
              CareerOS remembers your goals, bandwidth, and blockers across every tool.
            </p>
            {workspace.agentMemory.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">
                No memory notes saved yet. Share a goal or constraint below.
              </p>
            ) : (
              workspace.agentMemory.map((note) => (
                <div
                  key={note.id}
                  className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2 last:border-b-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800">{note.topic}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">{note.detail}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMemory(note.id)}
                    aria-label={`Remove memory note ${note.topic}`}
                    className="shrink-0 p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Conversation History */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {workspace.agentMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[92%] rounded-lg px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 border border-slate-200 text-slate-800'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>

              {msg.role === 'assistant' && msg.reasoning && (
                <div className="mt-2.5 pt-2 border-t border-slate-200/80 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">Why this fits: </span>
                  {msg.reasoning}
                </div>
              )}

              {msg.role === 'assistant' &&
                msg.suggestedActions &&
                msg.suggestedActions.length > 0 && (
                  <div className="mt-3 flex flex-col gap-1.5">
                    {msg.suggestedActions.map((act, idx) => (
                      <button
                        key={`${msg.id}-act-${idx}`}
                        type="button"
                        onClick={() => onExecuteAction(act)}
                        className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs font-medium text-blue-700 hover:border-blue-300 hover:bg-blue-50/60 transition-colors"
                      >
                        <span className="truncate">{act.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-slate-500 py-1">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-700" />
            <span>Analyzing your profile, goals, and active applications…</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
          >
            {errorMessage}
          </div>
        )}
      </div>

      {/* Quick Prompts & Input */}
      <div className="border-t border-slate-200 bg-white px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isSending}
              onClick={() => onSendMessage(q)}
              className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 transition-colors text-left"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void handleSubmit(e);
              }
            }}
            placeholder="Ask about next steps, skill gaps, resumes, or interviews…"
            className="flex-1 resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            aria-label="Send message to Career Agent"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-40 transition-colors"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </aside>
  );
};
