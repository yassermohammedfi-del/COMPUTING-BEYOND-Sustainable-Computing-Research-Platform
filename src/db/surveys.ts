import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { surveyResponses } from './schema.ts';

export interface SurveyInput {
  respondentRole: 'student' | 'researcher' | 'engineer' | 'faculty' | 'other';
  dailyCloudHours: number;
  aiToolsFrequency: 'never' | 'weekly' | 'daily' | 'heavy';
  connectedDevices: number;
  primaryDigitalService:
    | 'ai_assistants'
    | 'video_streaming'
    | 'cloud_storage'
    | 'academic_compute'
    | 'social_mobile';
  energyAwareness: number;
  prefersEfficiencyOverSpeed: boolean;
  notes?: string;
}

export interface SurveySummary {
  totalResponses: number;
  avgDailyCloudHours: number;
  avgConnectedDevices: number;
  avgEnergyAwareness: number;
  efficiencyPreferencePct: number;
  byService: Array<{ service: string; count: number }>;
  byAiFrequency: Array<{ frequency: string; count: number }>;
}

export async function createSurveyResponse(userId: number, input: SurveyInput) {
  try {
    const [inserted] = await db
      .insert(surveyResponses)
      .values({
        userId,
        respondentRole: input.respondentRole,
        dailyCloudHours: input.dailyCloudHours,
        aiToolsFrequency: input.aiToolsFrequency,
        connectedDevices: input.connectedDevices,
        primaryDigitalService: input.primaryDigitalService,
        energyAwareness: input.energyAwareness,
        prefersEfficiencyOverSpeed: input.prefersEfficiencyOverSpeed,
        notes: input.notes?.trim() || null,
      })
      .returning();

    return inserted;
  } catch (error) {
    console.error('Database insert failed in createSurveyResponse:', error);
    throw new Error('Failed to save survey response.', { cause: error });
  }
}

export async function getUserSurveyResponses(userId: number) {
  try {
    return await db
      .select()
      .from(surveyResponses)
      .where(eq(surveyResponses.userId, userId))
      .orderBy(desc(surveyResponses.createdAt))
      .limit(25);
  } catch (error) {
    console.error('Database query failed in getUserSurveyResponses:', error);
    throw new Error('Failed to fetch user survey responses.', { cause: error });
  }
}

export async function deleteUserSurveyResponse(id: number, userId: number) {
  try {
    const deleted = await db
      .delete(surveyResponses)
      .where(and(eq(surveyResponses.id, id), eq(surveyResponses.userId, userId)))
      .returning();

    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteUserSurveyResponse:', error);
    throw new Error('Failed to delete survey response.', { cause: error });
  }
}

export async function getSurveyAggregateSummary(): Promise<SurveySummary> {
  try {
    const rows = await db
      .select({
        dailyCloudHours: surveyResponses.dailyCloudHours,
        connectedDevices: surveyResponses.connectedDevices,
        energyAwareness: surveyResponses.energyAwareness,
        prefersEfficiencyOverSpeed: surveyResponses.prefersEfficiencyOverSpeed,
        primaryDigitalService: surveyResponses.primaryDigitalService,
        aiToolsFrequency: surveyResponses.aiToolsFrequency,
      })
      .from(surveyResponses)
      .limit(500);

    const total = rows.length;
    if (total === 0) {
      return {
        totalResponses: 0,
        avgDailyCloudHours: 0,
        avgConnectedDevices: 0,
        avgEnergyAwareness: 0,
        efficiencyPreferencePct: 0,
        byService: [],
        byAiFrequency: [],
      };
    }

    let sumHours = 0;
    let sumDevices = 0;
    let sumAwareness = 0;
    let effCount = 0;
    const serviceCounts = new Map<string, number>();
    const aiCounts = new Map<string, number>();

    for (const row of rows) {
      sumHours += row.dailyCloudHours;
      sumDevices += row.connectedDevices;
      sumAwareness += row.energyAwareness;
      if (row.prefersEfficiencyOverSpeed) effCount += 1;
      serviceCounts.set(
        row.primaryDigitalService,
        (serviceCounts.get(row.primaryDigitalService) ?? 0) + 1
      );
      aiCounts.set(row.aiToolsFrequency, (aiCounts.get(row.aiToolsFrequency) ?? 0) + 1);
    }

    return {
      totalResponses: total,
      avgDailyCloudHours: Number((sumHours / total).toFixed(1)),
      avgConnectedDevices: Number((sumDevices / total).toFixed(1)),
      avgEnergyAwareness: Number((sumAwareness / total).toFixed(1)),
      efficiencyPreferencePct: Math.round((effCount / total) * 100),
      byService: Array.from(serviceCounts.entries()).map(([service, count]) => ({
        service,
        count,
      })),
      byAiFrequency: Array.from(aiCounts.entries()).map(([frequency, count]) => ({
        frequency,
        count,
      })),
    };
  } catch (error) {
    console.error('Database query failed in getSurveyAggregateSummary:', error);
    throw new Error('Failed to load survey summary.', { cause: error });
  }
}
