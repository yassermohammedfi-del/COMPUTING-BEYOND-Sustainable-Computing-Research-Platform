import { relations } from 'drizzle-orm';
import { boolean, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const surveyResponses = pgTable('survey_responses', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  respondentRole: text('respondent_role').notNull(),
  dailyCloudHours: integer('daily_cloud_hours').notNull(),
  aiToolsFrequency: text('ai_tools_frequency').notNull(),
  connectedDevices: integer('connected_devices').notNull(),
  primaryDigitalService: text('primary_digital_service').notNull(),
  energyAwareness: integer('energy_awareness').notNull(),
  prefersEfficiencyOverSpeed: boolean('prefers_efficiency_over_speed').notNull().default(true),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const greenAudits = pgTable('green_audits', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  labName: text('lab_name').notNull(),
  deviceCategory: text('device_category').notNull(),
  deviceCount: integer('device_count').notNull(),
  avgWatts: integer('avg_watts').notNull(),
  dailyHours: integer('daily_hours').notNull(),
  annualDays: integer('annual_days').notNull(),
  tariffPerKwh: text('tariff_per_kwh').notNull(),
  reductionPct: integer('reduction_pct').notNull(),
  isMeasured: boolean('is_measured').notNull().default(false),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const greenChallenges = pgTable('green_challenges', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  participantName: text('participant_name').notNull(),
  participantRole: text('participant_role').notNull(),
  gradeOrDept: text('grade_or_dept').notNull(),
  challengeId: text('challenge_id').notNull(),
  completed: boolean('completed').notNull().default(true),
  weeklyHoursSavedEst: integer('weekly_hours_saved_est').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const digitalTwinSnapshots = pgTable('digital_twin_snapshots', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  scenarioName: text('scenario_name').notNull(),
  serverCount: integer('server_count').notNull(),
  avgServerWatts: integer('avg_server_watts').notNull(),
  cpuUtilization: integer('cpu_utilization').notNull(),
  pueTimes100: integer('pue_times_100').notNull(),
  workloadLevel: text('workload_level').notNull(),
  hardwareTier: text('hardware_tier').notNull(),
  totalFacilityKwTimes10: integer('total_facility_kw_times_10').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteCmsState = pgTable('site_cms_state', {
  id: serial('id').primaryKey(),
  configKey: text('config_key').notNull().unique(),
  configJson: text('config_json').notNull(),
  updatedByUid: text('updated_by_uid'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  surveyResponses: many(surveyResponses),
  greenAudits: many(greenAudits),
  greenChallenges: many(greenChallenges),
  digitalTwinSnapshots: many(digitalTwinSnapshots),
}));

export const surveyResponsesRelations = relations(surveyResponses, ({ one }) => ({
  author: one(users, {
    fields: [surveyResponses.userId],
    references: [users.id],
  }),
}));

export const greenAuditsRelations = relations(greenAudits, ({ one }) => ({
  author: one(users, {
    fields: [greenAudits.userId],
    references: [users.id],
  }),
}));

export const greenChallengesRelations = relations(greenChallenges, ({ one }) => ({
  author: one(users, {
    fields: [greenChallenges.userId],
    references: [users.id],
  }),
}));

export const digitalTwinSnapshotsRelations = relations(digitalTwinSnapshots, ({ one }) => ({
  author: one(users, {
    fields: [digitalTwinSnapshots.userId],
    references: [users.id],
  }),
}));

