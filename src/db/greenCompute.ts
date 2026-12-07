import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  digitalTwinSnapshots,
  greenAudits,
  greenChallenges,
  siteCmsState,
  surveyResponses,
} from './schema.ts';
import {
  calculateGreenAudit,
  DeviceCategory,
  HardwareTier,
  WorkloadLevel,
} from '../lib/greenComputeEngine.ts';

export interface CreateGreenAuditInput {
  labName: string;
  deviceCategory: DeviceCategory;
  deviceCount: number;
  avgWatts: number;
  dailyHours: number;
  annualDays: number;
  tariffPerKwh: string;
  reductionPct: number;
  isMeasured: boolean;
  notes?: string;
}

export async function listGreenAudits() {
  try {
    return await db
      .select({
        id: greenAudits.id,
        userId: greenAudits.userId,
        labName: greenAudits.labName,
        deviceCategory: greenAudits.deviceCategory,
        deviceCount: greenAudits.deviceCount,
        avgWatts: greenAudits.avgWatts,
        dailyHours: greenAudits.dailyHours,
        annualDays: greenAudits.annualDays,
        tariffPerKwh: greenAudits.tariffPerKwh,
        reductionPct: greenAudits.reductionPct,
        isMeasured: greenAudits.isMeasured,
        notes: greenAudits.notes,
        createdAt: greenAudits.createdAt,
      })
      .from(greenAudits)
      .orderBy(desc(greenAudits.createdAt))
      .limit(200);
  } catch (error) {
    console.error('Database query failed in listGreenAudits:', error);
    throw new Error('Failed to load green compute audits.', { cause: error });
  }
}

export async function createGreenAudit(userId: number, input: CreateGreenAuditInput) {
  try {
    const [inserted] = await db
      .insert(greenAudits)
      .values({
        userId,
        labName: input.labName.trim(),
        deviceCategory: input.deviceCategory,
        deviceCount: input.deviceCount,
        avgWatts: input.avgWatts,
        dailyHours: input.dailyHours,
        annualDays: input.annualDays,
        tariffPerKwh: input.tariffPerKwh,
        reductionPct: input.reductionPct,
        isMeasured: input.isMeasured,
        notes: input.notes?.trim() || null,
      })
      .returning();

    return inserted;
  } catch (error) {
    console.error('Database insert failed in createGreenAudit:', error);
    throw new Error('Failed to save green compute audit.', { cause: error });
  }
}

export async function deleteUserGreenAudit(id: number, userId: number) {
  try {
    const deleted = await db
      .delete(greenAudits)
      .where(and(eq(greenAudits.id, id), eq(greenAudits.userId, userId)))
      .returning();

    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteUserGreenAudit:', error);
    throw new Error('Failed to delete green compute audit.', { cause: error });
  }
}

export interface CreateGreenChallengeInput {
  participantName: string;
  participantRole: 'student' | 'teacher' | 'admin';
  gradeOrDept: string;
  challengeId: string;
  weeklyHoursSavedEst: number;
}

export async function listGreenChallenges() {
  try {
    return await db
      .select({
        id: greenChallenges.id,
        userId: greenChallenges.userId,
        participantName: greenChallenges.participantName,
        participantRole: greenChallenges.participantRole,
        gradeOrDept: greenChallenges.gradeOrDept,
        challengeId: greenChallenges.challengeId,
        completed: greenChallenges.completed,
        weeklyHoursSavedEst: greenChallenges.weeklyHoursSavedEst,
        createdAt: greenChallenges.createdAt,
      })
      .from(greenChallenges)
      .orderBy(desc(greenChallenges.createdAt))
      .limit(300);
  } catch (error) {
    console.error('Database query failed in listGreenChallenges:', error);
    throw new Error('Failed to load green challenge records.', { cause: error });
  }
}

export async function createGreenChallengeEntry(userId: number, input: CreateGreenChallengeInput) {
  try {
    const [inserted] = await db
      .insert(greenChallenges)
      .values({
        userId,
        participantName: input.participantName.trim(),
        participantRole: input.participantRole,
        gradeOrDept: input.gradeOrDept.trim(),
        challengeId: input.challengeId,
        completed: true,
        weeklyHoursSavedEst: input.weeklyHoursSavedEst,
      })
      .returning();

    return inserted;
  } catch (error) {
    console.error('Database insert failed in createGreenChallengeEntry:', error);
    throw new Error('Failed to save green challenge participation.', { cause: error });
  }
}

export async function deleteUserGreenChallengeEntry(id: number, userId: number) {
  try {
    const deleted = await db
      .delete(greenChallenges)
      .where(and(eq(greenChallenges.id, id), eq(greenChallenges.userId, userId)))
      .returning();

    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteUserGreenChallengeEntry:', error);
    throw new Error('Failed to delete green challenge entry.', { cause: error });
  }
}

export interface CreateTwinSnapshotInput {
  scenarioName: string;
  serverCount: number;
  avgServerWatts: number;
  cpuUtilization: number;
  pueTimes100: number;
  workloadLevel: WorkloadLevel;
  hardwareTier: HardwareTier;
  totalFacilityKwTimes10: number;
}

export async function listTwinSnapshots() {
  try {
    return await db
      .select()
      .from(digitalTwinSnapshots)
      .orderBy(desc(digitalTwinSnapshots.createdAt))
      .limit(50);
  } catch (error) {
    console.error('Database query failed in listTwinSnapshots:', error);
    throw new Error('Failed to load digital twin snapshots.', { cause: error });
  }
}

export async function createTwinSnapshot(userId: number, input: CreateTwinSnapshotInput) {
  try {
    const [inserted] = await db
      .insert(digitalTwinSnapshots)
      .values({
        userId,
        scenarioName: input.scenarioName.trim(),
        serverCount: input.serverCount,
        avgServerWatts: input.avgServerWatts,
        cpuUtilization: input.cpuUtilization,
        pueTimes100: input.pueTimes100,
        workloadLevel: input.workloadLevel,
        hardwareTier: input.hardwareTier,
        totalFacilityKwTimes10: input.totalFacilityKwTimes10,
      })
      .returning();

    return inserted;
  } catch (error) {
    console.error('Database insert failed in createTwinSnapshot:', error);
    throw new Error('Failed to save digital twin snapshot.', { cause: error });
  }
}

export async function deleteUserTwinSnapshot(id: number, userId: number) {
  try {
    const deleted = await db
      .delete(digitalTwinSnapshots)
      .where(and(eq(digitalTwinSnapshots.id, id), eq(digitalTwinSnapshots.userId, userId)))
      .returning();

    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteUserTwinSnapshot:', error);
    throw new Error('Failed to delete digital twin snapshot.', { cause: error });
  }
}

export async function getGreenDashboardSummary() {
  try {
    const [audits, challenges, surveys, twinSnapshots] = await Promise.all([
      listGreenAudits(),
      listGreenChallenges(),
      db.select({ userId: surveyResponses.userId }).from(surveyResponses).limit(500),
      listTwinSnapshots(),
    ]);

    let totalAnnualKwh = 0;
    let totalOptimizedAnnualKwh = 0;
    let totalAnnualCost = 0;
    let totalOptimizedAnnualCost = 0;
    let totalDevices = 0;
    let measuredCount = 0;

    const enrichedAudits = audits.map((row) => {
      const tariff = Number(row.tariffPerKwh) || 0;
      const calc = calculateGreenAudit({
        deviceCount: row.deviceCount,
        avgWatts: row.avgWatts,
        dailyHours: row.dailyHours,
        annualDays: row.annualDays,
        tariffPerKwh: tariff,
        reductionPct: row.reductionPct,
      });

      totalAnnualKwh += calc.annualKwh;
      totalOptimizedAnnualKwh += calc.optimizedAnnualKwh;
      totalAnnualCost += calc.annualCost;
      totalOptimizedAnnualCost += calc.optimizedAnnualCost;
      totalDevices += row.deviceCount;
      if (row.isMeasured) measuredCount += 1;

      return {
        ...row,
        tariffNumber: tariff,
        computed: calc,
      };
    });

    const totalSavedAnnualKwh = Math.max(0, totalAnnualKwh - totalOptimizedAnnualKwh);
    const totalSavedAnnualCost = Math.max(0, totalAnnualCost - totalOptimizedAnnualCost);
    const improvementPct =
      totalAnnualKwh > 0 ? Number(((totalSavedAnnualKwh / totalAnnualKwh) * 100).toFixed(1)) : 0;

    const uniqueChallengeParticipants = new Set(challenges.map((c) => c.userId)).size;
    const uniqueSurveyParticipants = new Set(surveys.map((s) => s.userId)).size;
    const allParticipantUserIds = new Set([
      ...challenges.map((c) => c.userId),
      ...surveys.map((s) => s.userId),
    ]);

    return {
      audits: enrichedAudits,
      challenges,
      twinSnapshots,
      metrics: {
        auditCount: enrichedAudits.length,
        measuredAuditCount: measuredCount,
        totalDevices,
        totalAnnualKwh: Number(totalAnnualKwh.toFixed(2)),
        totalOptimizedAnnualKwh: Number(totalOptimizedAnnualKwh.toFixed(2)),
        totalSavedAnnualKwh: Number(totalSavedAnnualKwh.toFixed(2)),
        totalAnnualCost: Number(totalAnnualCost.toFixed(2)),
        totalSavedAnnualCost: Number(totalSavedAnnualCost.toFixed(2)),
        improvementPct,
        challengeEntryCount: challenges.length,
        uniqueChallengeParticipants,
        uniqueSurveyParticipants,
        totalInitiativeParticipants: allParticipantUserIds.size,
      },
    };
  } catch (error) {
    console.error('Database summary failed in getGreenDashboardSummary:', error);
    throw new Error('Failed to load Green Compute dashboard summary.', { cause: error });
  }
}

export async function getSiteCmsConfigFromDb(): Promise<string | null> {
  try {
    const rows = await db
      .select({ configJson: siteCmsState.configJson })
      .from(siteCmsState)
      .where(eq(siteCmsState.configKey, 'default'))
      .limit(1);

    return rows[0]?.configJson ?? null;
  } catch (error) {
    console.error('Database query failed in getSiteCmsConfigFromDb:', error);
    return null;
  }
}

export async function saveSiteCmsConfigToDb(configJson: string, updatedByUid: string) {
  try {
    const [saved] = await db
      .insert(siteCmsState)
      .values({
        configKey: 'default',
        configJson,
        updatedByUid,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteCmsState.configKey,
        set: {
          configJson,
          updatedByUid,
          updatedAt: new Date(),
        },
      })
      .returning();

    return saved;
  } catch (error) {
    console.error('Database save failed in saveSiteCmsConfigToDb:', error);
    throw new Error('Failed to save CMS configuration.', { cause: error });
  }
}
