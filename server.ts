import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import { getOrCreateUser } from './src/db/users.ts';
import {
  createSurveyResponse,
  deleteUserSurveyResponse,
  getSurveyAggregateSummary,
  getUserSurveyResponses,
  SurveyInput,
} from './src/db/surveys.ts';
import {
  createGreenAudit,
  CreateGreenAuditInput,
  createGreenChallengeEntry,
  CreateGreenChallengeInput,
  createTwinSnapshot,
  CreateTwinSnapshotInput,
  deleteUserGreenAudit,
  deleteUserGreenChallengeEntry,
  deleteUserTwinSnapshot,
  getGreenDashboardSummary,
  getSiteCmsConfigFromDb,
  saveSiteCmsConfigToDb,
} from './src/db/greenCompute.ts';
import { DeviceCategory, GREEN_CHALLENGE_CATALOG, HardwareTier, WorkloadLevel } from './src/lib/greenComputeEngine.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_ROLES = new Set(['student', 'researcher', 'engineer', 'faculty', 'other']);
const ALLOWED_AI_FREQ = new Set(['never', 'weekly', 'daily', 'heavy']);
const ALLOWED_SERVICES = new Set([
  'ai_assistants',
  'video_streaming',
  'cloud_storage',
  'academic_compute',
  'social_mobile',
]);

function validateSurveyInput(body: unknown): { valid: true; data: SurveyInput } | { valid: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request payload.' };
  }
  const b = body as Record<string, unknown>;

  if (typeof b.respondentRole !== 'string' || !ALLOWED_ROLES.has(b.respondentRole)) {
    return { valid: false, error: 'Invalid respondent role.' };
  }
  if (
    typeof b.dailyCloudHours !== 'number' ||
    !Number.isInteger(b.dailyCloudHours) ||
    b.dailyCloudHours < 1 ||
    b.dailyCloudHours > 24
  ) {
    return { valid: false, error: 'Daily cloud hours must be an integer between 1 and 24.' };
  }
  if (typeof b.aiToolsFrequency !== 'string' || !ALLOWED_AI_FREQ.has(b.aiToolsFrequency)) {
    return { valid: false, error: 'Invalid AI tools usage frequency.' };
  }
  if (
    typeof b.connectedDevices !== 'number' ||
    !Number.isInteger(b.connectedDevices) ||
    b.connectedDevices < 1 ||
    b.connectedDevices > 25
  ) {
    return { valid: false, error: 'Connected devices must be an integer between 1 and 25.' };
  }
  if (typeof b.primaryDigitalService !== 'string' || !ALLOWED_SERVICES.has(b.primaryDigitalService)) {
    return { valid: false, error: 'Invalid primary digital service.' };
  }
  if (
    typeof b.energyAwareness !== 'number' ||
    !Number.isInteger(b.energyAwareness) ||
    b.energyAwareness < 1 ||
    b.energyAwareness > 5
  ) {
    return { valid: false, error: 'Energy awareness rating must be an integer between 1 and 5.' };
  }
  if (typeof b.prefersEfficiencyOverSpeed !== 'boolean') {
    return { valid: false, error: 'Efficiency preference must be a boolean.' };
  }

  let notes: string | undefined;
  if (b.notes !== undefined && b.notes !== null) {
    if (typeof b.notes !== 'string' || b.notes.length > 500) {
      return { valid: false, error: 'Notes must be a string up to 500 characters.' };
    }
    notes = b.notes;
  }

  return {
    valid: true,
    data: {
      respondentRole: b.respondentRole as SurveyInput['respondentRole'],
      dailyCloudHours: b.dailyCloudHours,
      aiToolsFrequency: b.aiToolsFrequency as SurveyInput['aiToolsFrequency'],
      connectedDevices: b.connectedDevices,
      primaryDigitalService: b.primaryDigitalService as SurveyInput['primaryDigitalService'],
      energyAwareness: b.energyAwareness,
      prefersEfficiencyOverSpeed: b.prefersEfficiencyOverSpeed,
      notes,
    },
  };
}

const ALLOWED_DEVICE_CATS = new Set<DeviceCategory>(['desktop', 'monitor', 'server', 'laptop']);
const ALLOWED_CHALLENGE_PARTICIPANT_ROLES = new Set(['student', 'teacher', 'admin']);
const ALLOWED_CHALLENGE_IDS = new Set(GREEN_CHALLENGE_CATALOG.map((c) => c.id));
const ALLOWED_WORKLOADS = new Set<WorkloadLevel>(['light', 'balanced', 'ai_heavy']);
const ALLOWED_TIERS = new Set<HardwareTier>(['legacy', 'standard', 'modern']);

function isSafeImageSrc(val: unknown): boolean {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/')) return true;
  if (/^https:\/\/[^\s<>"']+$/i.test(trimmed)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return true;
  return false;
}

function isAllowedAdminEmail(email: string | undefined): boolean {
  if (!email) return false;
  const configured = (process.env.ADMIN_EMAILS || 'yassermohammedfi@gmail.com')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return configured.includes(email.trim().toLowerCase());
}

function validateGreenAuditInput(
  body: unknown
): { valid: true; data: CreateGreenAuditInput } | { valid: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request payload.' };
  }
  const b = body as Record<string, unknown>;
  if (typeof b.labName !== 'string' || b.labName.trim().length < 2 || b.labName.trim().length > 100) {
    return { valid: false, error: 'Lab/location name must be 2–100 characters.' };
  }
  if (typeof b.deviceCategory !== 'string' || !ALLOWED_DEVICE_CATS.has(b.deviceCategory as DeviceCategory)) {
    return { valid: false, error: 'Invalid device category.' };
  }
  if (typeof b.deviceCount !== 'number' || !Number.isInteger(b.deviceCount) || b.deviceCount < 1 || b.deviceCount > 5000) {
    return { valid: false, error: 'Device count must be between 1 and 5000.' };
  }
  if (typeof b.avgWatts !== 'number' || !Number.isInteger(b.avgWatts) || b.avgWatts < 5 || b.avgWatts > 5000) {
    return { valid: false, error: 'Average wattage must be between 5 and 5000 W.' };
  }
  if (typeof b.dailyHours !== 'number' || !Number.isInteger(b.dailyHours) || b.dailyHours < 1 || b.dailyHours > 24) {
    return { valid: false, error: 'Daily operating hours must be between 1 and 24.' };
  }
  if (typeof b.annualDays !== 'number' || !Number.isInteger(b.annualDays) || b.annualDays < 1 || b.annualDays > 365) {
    return { valid: false, error: 'Annual operating days must be between 1 and 365.' };
  }
  const tariffNum = Number(b.tariffPerKwh);
  if (!Number.isFinite(tariffNum) || tariffNum < 0 || tariffNum > 100) {
    return { valid: false, error: 'Electricity tariff must be between 0 and 100 per kWh.' };
  }
  if (typeof b.reductionPct !== 'number' || !Number.isInteger(b.reductionPct) || b.reductionPct < 0 || b.reductionPct > 85) {
    return { valid: false, error: 'Target energy reduction must be between 0% and 85%.' };
  }
  if (typeof b.isMeasured !== 'boolean') {
    return { valid: false, error: 'Measurement flag must be a boolean.' };
  }
  let notes: string | undefined;
  if (b.notes !== undefined && b.notes !== null) {
    if (typeof b.notes !== 'string' || b.notes.length > 400) {
      return { valid: false, error: 'Notes cannot exceed 400 characters.' };
    }
    notes = b.notes;
  }

  return {
    valid: true,
    data: {
      labName: b.labName.trim(),
      deviceCategory: b.deviceCategory as DeviceCategory,
      deviceCount: b.deviceCount,
      avgWatts: b.avgWatts,
      dailyHours: b.dailyHours,
      annualDays: b.annualDays,
      tariffPerKwh: tariffNum.toFixed(2),
      reductionPct: b.reductionPct,
      isMeasured: b.isMeasured,
      notes,
    },
  };
}

function validateChallengeInput(
  body: unknown
): { valid: true; data: CreateGreenChallengeInput } | { valid: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request payload.' };
  }
  const b = body as Record<string, unknown>;
  if (typeof b.participantName !== 'string' || b.participantName.trim().length < 2 || b.participantName.trim().length > 80) {
    return { valid: false, error: 'Participant name must be 2–80 characters.' };
  }
  if (typeof b.participantRole !== 'string' || !ALLOWED_CHALLENGE_PARTICIPANT_ROLES.has(b.participantRole)) {
    return { valid: false, error: 'Invalid participant role.' };
  }
  if (typeof b.gradeOrDept !== 'string' || b.gradeOrDept.trim().length < 2 || b.gradeOrDept.trim().length > 60) {
    return { valid: false, error: 'Class/department must be 2–60 characters.' };
  }
  if (typeof b.challengeId !== 'string' || !ALLOWED_CHALLENGE_IDS.has(b.challengeId)) {
    return { valid: false, error: 'Invalid challenge identifier.' };
  }
  const matched = GREEN_CHALLENGE_CATALOG.find((c) => c.id === b.challengeId)!;

  return {
    valid: true,
    data: {
      participantName: b.participantName.trim(),
      participantRole: b.participantRole as CreateGreenChallengeInput['participantRole'],
      gradeOrDept: b.gradeOrDept.trim(),
      challengeId: b.challengeId,
      weeklyHoursSavedEst: matched.weeklyHoursSavedEst,
    },
  };
}

function validateTwinSnapshotInput(
  body: unknown
): { valid: true; data: CreateTwinSnapshotInput } | { valid: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request payload.' };
  }
  const b = body as Record<string, unknown>;
  if (typeof b.scenarioName !== 'string' || b.scenarioName.trim().length < 2 || b.scenarioName.trim().length > 80) {
    return { valid: false, error: 'Scenario name must be 2–80 characters.' };
  }
  if (typeof b.serverCount !== 'number' || !Number.isInteger(b.serverCount) || b.serverCount < 1 || b.serverCount > 2000) {
    return { valid: false, error: 'Server count must be 1–2000.' };
  }
  if (typeof b.avgServerWatts !== 'number' || !Number.isInteger(b.avgServerWatts) || b.avgServerWatts < 50 || b.avgServerWatts > 2000) {
    return { valid: false, error: 'Average server wattage must be 50–2000 W.' };
  }
  if (typeof b.cpuUtilization !== 'number' || !Number.isInteger(b.cpuUtilization) || b.cpuUtilization < 0 || b.cpuUtilization > 100) {
    return { valid: false, error: 'CPU utilization must be 0–100%.' };
  }
  if (typeof b.pueTimes100 !== 'number' || !Number.isInteger(b.pueTimes100) || b.pueTimes100 < 105 || b.pueTimes100 > 250) {
    return { valid: false, error: 'PUE must be between 1.05 and 2.50.' };
  }
  if (typeof b.workloadLevel !== 'string' || !ALLOWED_WORKLOADS.has(b.workloadLevel as WorkloadLevel)) {
    return { valid: false, error: 'Invalid workload level.' };
  }
  if (typeof b.hardwareTier !== 'string' || !ALLOWED_TIERS.has(b.hardwareTier as HardwareTier)) {
    return { valid: false, error: 'Invalid hardware tier.' };
  }
  if (
    typeof b.totalFacilityKwTimes10 !== 'number' ||
    !Number.isInteger(b.totalFacilityKwTimes10) ||
    b.totalFacilityKwTimes10 < 0 ||
    b.totalFacilityKwTimes10 > 10000000
  ) {
    return { valid: false, error: 'Invalid calculated facility power.' };
  }

  return {
    valid: true,
    data: {
      scenarioName: b.scenarioName.trim(),
      serverCount: b.serverCount,
      avgServerWatts: b.avgServerWatts,
      cpuUtilization: b.cpuUtilization,
      pueTimes100: b.pueTimes100,
      workloadLevel: b.workloadLevel as WorkloadLevel,
      hardwareTier: b.hardwareTier as HardwareTier,
      totalFacilityKwTimes10: b.totalFacilityKwTimes10,
    },
  };
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = 3000;

  // Dedicated route for CMS updates that may include compressed image DataURLs
  app.put('/api/cms', express.json({ limit: '1.5mb' }), requireAuth, async (req: AuthRequest, res) => {
    if (!req.user?.email || req.user.email_verified === false || !isAllowedAdminEmail(req.user.email)) {
      return res.status(403).json({ error: 'Forbidden: Only authorized project administrators can publish CMS changes.' });
    }
    const body = req.body as { config?: unknown };
    if (!body || !body.config || typeof body.config !== 'object') {
      return res.status(400).json({ error: 'Invalid CMS payload.' });
    }
    const cfg = body.config as Record<string, unknown>;
    if (cfg.imageOverrides && typeof cfg.imageOverrides === 'object') {
      for (const val of Object.values(cfg.imageOverrides as Record<string, unknown>)) {
        if (!isSafeImageSrc(val)) {
          return res.status(400).json({ error: 'Unsafe or invalid image URL in imageOverrides.' });
        }
      }
    }
    if (Array.isArray(cfg.customSections)) {
      if (cfg.customSections.length > 20) {
        return res.status(400).json({ error: 'Maximum of 20 custom sections allowed.' });
      }
      for (const sec of cfg.customSections) {
        if (sec && typeof sec === 'object' && 'imageUrl' in sec && (sec as { imageUrl?: unknown }).imageUrl) {
          if (!isSafeImageSrc((sec as { imageUrl?: unknown }).imageUrl)) {
            return res.status(400).json({ error: 'Unsafe image URL in custom section.' });
          }
        }
      }
    }

    try {
      await saveSiteCmsConfigToDb(JSON.stringify(cfg), req.user.uid);
      res.json({ ok: true });
    } catch (error) {
      console.error('Failed to persist CMS config:', error);
      res.status(500).json({ error: 'Failed to save CMS settings to Cloud SQL.' });
    }
  });

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/cms', async (_req, res) => {
    try {
      const raw = await getSiteCmsConfigFromDb();
      res.json({ config: raw ? JSON.parse(raw) : null });
    } catch (error) {
      console.error('Failed to load CMS config:', error);
      res.status(500).json({ error: 'Failed to load CMS configuration.' });
    }
  });

  app.get('/api/cms/role', requireAuth, (req: AuthRequest, res) => {
    const email = req.user?.email || '';
    const isAdmin = Boolean(email && req.user?.email_verified !== false && isAllowedAdminEmail(email));
    res.json({ isAdmin, email });
  });

  app.get('/api/survey/summary', async (_req, res) => {
    try {
      const summary = await getSurveyAggregateSummary();
      res.json(summary);
    } catch (error) {
      console.error('Failed to get survey summary:', error);
      res.status(500).json({ error: 'Unable to load survey statistics right now.' });
    }
  });

  app.get('/api/survey/mine', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email || '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : null;
      const user = await getOrCreateUser(uid, email, name);
      const responses = await getUserSurveyResponses(user.id);
      res.json({ responses });
    } catch (error) {
      console.error('Failed to fetch user survey responses:', error);
      res.status(500).json({ error: 'Failed to retrieve your survey submissions.' });
    }
  });

  app.post('/api/survey', requireAuth, async (req: AuthRequest, res) => {
    const parsed = validateSurveyInput(req.body);
    if (parsed.valid === false) {
      return res.status(400).json({ error: parsed.error });
    }

    try {
      const uid = req.user!.uid;
      const email = req.user!.email || '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : null;
      const user = await getOrCreateUser(uid, email, name);
      const created = await createSurveyResponse(user.id, parsed.data);
      const summary = await getSurveyAggregateSummary();
      res.status(201).json({ response: created, summary });
    } catch (error) {
      console.error('Failed to submit survey:', error);
      res.status(500).json({ error: 'Failed to save your survey response.' });
    }
  });

  app.delete('/api/survey/:id', requireAuth, async (req: AuthRequest, res) => {
    const rawId = Number(req.params.id);
    if (!Number.isInteger(rawId) || rawId <= 0) {
      return res.status(400).json({ error: 'Invalid response ID.' });
    }

    try {
      const uid = req.user!.uid;
      const email = req.user!.email || '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : null;
      const user = await getOrCreateUser(uid, email, name);
      const deleted = await deleteUserSurveyResponse(rawId, user.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Response not found or access denied.' });
      }
      const summary = await getSurveyAggregateSummary();
      res.json({ deletedId: deleted.id, summary });
    } catch (error) {
      console.error('Failed to delete survey response:', error);
      res.status(500).json({ error: 'Failed to delete response.' });
    }
  });

  // GREEN COMPUTE INITIATIVE & DIGITAL TWIN ROUTES
  app.get('/api/green/summary', async (_req, res) => {
    try {
      const summary = await getGreenDashboardSummary();
      res.json(summary);
    } catch (error) {
      console.error('Failed to load green compute summary:', error);
      res.status(500).json({ error: 'Unable to load Green Compute data right now.' });
    }
  });

  app.post('/api/green/audits', requireAuth, async (req: AuthRequest, res) => {
    const parsed = validateGreenAuditInput(req.body);
    if (parsed.valid === false) {
      return res.status(400).json({ error: parsed.error });
    }
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || '',
        typeof req.user!.name === 'string' ? req.user!.name : null
      );
      const created = await createGreenAudit(user.id, parsed.data);
      const summary = await getGreenDashboardSummary();
      res.status(201).json({ audit: created, summary });
    } catch (error) {
      console.error('Failed to create green audit:', error);
      res.status(500).json({ error: 'Failed to save audit calculation.' });
    }
  });

  app.delete('/api/green/audits/:id', requireAuth, async (req: AuthRequest, res) => {
    const rawId = Number(req.params.id);
    if (!Number.isInteger(rawId) || rawId <= 0) {
      return res.status(400).json({ error: 'Invalid audit ID.' });
    }
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || '',
        typeof req.user!.name === 'string' ? req.user!.name : null
      );
      const deleted = await deleteUserGreenAudit(rawId, user.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Audit not found or access denied.' });
      }
      const summary = await getGreenDashboardSummary();
      res.json({ deletedId: deleted.id, summary });
    } catch (error) {
      console.error('Failed to delete green audit:', error);
      res.status(500).json({ error: 'Failed to delete audit.' });
    }
  });

  app.post('/api/green/challenges', requireAuth, async (req: AuthRequest, res) => {
    const parsed = validateChallengeInput(req.body);
    if (parsed.valid === false) {
      return res.status(400).json({ error: parsed.error });
    }
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || '',
        typeof req.user!.name === 'string' ? req.user!.name : null
      );
      const created = await createGreenChallengeEntry(user.id, parsed.data);
      const summary = await getGreenDashboardSummary();
      res.status(201).json({ challenge: created, summary });
    } catch (error) {
      console.error('Failed to create challenge entry:', error);
      res.status(500).json({ error: 'Failed to save challenge entry.' });
    }
  });

  app.delete('/api/green/challenges/:id', requireAuth, async (req: AuthRequest, res) => {
    const rawId = Number(req.params.id);
    if (!Number.isInteger(rawId) || rawId <= 0) {
      return res.status(400).json({ error: 'Invalid challenge ID.' });
    }
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || '',
        typeof req.user!.name === 'string' ? req.user!.name : null
      );
      const deleted = await deleteUserGreenChallengeEntry(rawId, user.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Challenge entry not found or access denied.' });
      }
      const summary = await getGreenDashboardSummary();
      res.json({ deletedId: deleted.id, summary });
    } catch (error) {
      console.error('Failed to delete challenge entry:', error);
      res.status(500).json({ error: 'Failed to delete challenge entry.' });
    }
  });

  app.post('/api/green/twin-snapshots', requireAuth, async (req: AuthRequest, res) => {
    const parsed = validateTwinSnapshotInput(req.body);
    if (parsed.valid === false) {
      return res.status(400).json({ error: parsed.error });
    }
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || '',
        typeof req.user!.name === 'string' ? req.user!.name : null
      );
      const created = await createTwinSnapshot(user.id, parsed.data);
      const summary = await getGreenDashboardSummary();
      res.status(201).json({ snapshot: created, summary });
    } catch (error) {
      console.error('Failed to create twin snapshot:', error);
      res.status(500).json({ error: 'Failed to save Digital Twin snapshot.' });
    }
  });

  app.delete('/api/green/twin-snapshots/:id', requireAuth, async (req: AuthRequest, res) => {
    const rawId = Number(req.params.id);
    if (!Number.isInteger(rawId) || rawId <= 0) {
      return res.status(400).json({ error: 'Invalid snapshot ID.' });
    }
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email || '',
        typeof req.user!.name === 'string' ? req.user!.name : null
      );
      const deleted = await deleteUserTwinSnapshot(rawId, user.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Snapshot not found or access denied.' });
      }
      const summary = await getGreenDashboardSummary();
      res.json({ deletedId: deleted.id, summary });
    } catch (error) {
      console.error('Failed to delete twin snapshot:', error);
      res.status(500).json({ error: 'Failed to delete snapshot.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      plugins: disableHmr
        ? [
            {
              name: 'disable-hmr-client-ws',
              enforce: 'post',
              transform(code, id) {
                const cleanId = id.split('?')[0].replace(/\\/g, '/');
                if (cleanId.endsWith('/vite/dist/client/client.mjs')) {
                  return code
                    .replace('transport.connect(createHMRHandler(handleMessage));', '')
                    .replace('ws.send(JSON.stringify(data));', 'if (ws && ws.readyState === 1) ws.send(JSON.stringify(data));');
                }
                return null;
              },
            },
          ]
        : [],
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: disableHmr ? false : { server: httpServer },
        watch: disableHmr ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
