import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import type { Request, Response } from 'express';
import type { CareerOSState, StudentWorkspace } from './src/types.ts';
import {
  readCareerOSState,
  writeCareerOSState,
  resetCareerOSState,
} from './server/storage.ts';
import {
  runAgentChat,
  generateRecommendations,
  tailorResumeWithAI,
  runMockInterviewTurn,
} from './server/gemini.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'CareerOS' });
  });

  app.get('/api/state', async (_req: Request, res: Response) => {
    try {
      const state = await readCareerOSState();
      res.json(state);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load CareerOS state';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/state', async (req: Request, res: Response) => {
    try {
      const nextState = req.body as CareerOSState;
      if (!nextState || typeof nextState !== 'object' || !nextState.activeStudentId) {
        res.status(400).json({ error: 'Invalid CareerOS state payload' });
        return;
      }
      const saved = await writeCareerOSState(nextState);
      res.json(saved);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save CareerOS state';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/state/reset', async (_req: Request, res: Response) => {
    try {
      const reset = await resetCareerOSState();
      res.json(reset);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reset CareerOS state';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/agent/chat', async (req: Request, res: Response) => {
    try {
      const { workspace, message } = req.body as {
        workspace?: StudentWorkspace;
        message?: string;
      };
      if (!workspace || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Workspace context and message are required.' });
        return;
      }
      const result = await runAgentChat(workspace, message.trim());
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'AI Career Agent request failed';
      res.status(502).json({ error: message });
    }
  });

  app.post('/api/agent/recommend', async (req: Request, res: Response) => {
    try {
      const { workspace } = req.body as { workspace?: StudentWorkspace };
      if (!workspace) {
        res.status(400).json({ error: 'Workspace context is required.' });
        return;
      }
      const result = await generateRecommendations(workspace);
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate recommendations';
      res.status(502).json({ error: message });
    }
  });

  app.post('/api/agent/tailor-resume', async (req: Request, res: Response) => {
    try {
      const { workspace, targetRole, targetCompany, jobDescription } = req.body as {
        workspace?: StudentWorkspace;
        targetRole?: string;
        targetCompany?: string;
        jobDescription?: string;
      };
      if (!workspace || !targetRole?.trim()) {
        res.status(400).json({ error: 'Workspace context and targetRole are required.' });
        return;
      }
      const result = await tailorResumeWithAI(
        workspace,
        targetRole.trim(),
        (targetCompany || 'Target Company').trim(),
        (jobDescription || '').trim()
      );
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to tailor resume';
      res.status(502).json({ error: message });
    }
  });

  app.post('/api/agent/interview', async (req: Request, res: Response) => {
    try {
      const { workspace, targetRole, company, interviewType, turns, candidateAnswer } = req.body as {
        workspace?: StudentWorkspace;
        targetRole?: string;
        company?: string;
        interviewType?: string;
        turns?: Array<{ role: string; content: string }>;
        candidateAnswer?: string;
      };
      if (!workspace || !targetRole?.trim()) {
        res.status(400).json({ error: 'Workspace context and targetRole are required.' });
        return;
      }
      const result = await runMockInterviewTurn({
        workspace,
        targetRole: targetRole.trim(),
        company: (company || 'Target Company').trim(),
        interviewType: (interviewType || 'Behavioral').trim(),
        turns: Array.isArray(turns) ? turns : [],
        candidateAnswer: candidateAnswer?.trim(),
      });
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Mock interview request failed';
      res.status(502).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
