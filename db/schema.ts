import { pgTable, uuid, varchar, timestamp, boolean, text, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  role: varchar('role', { length: 50 }).notNull(), // 'lecturer' or 'student'
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Sessions table
export const sessions = pgTable('sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  lecturerId: uuid('lecturer_id').references(() => users.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  startTime: timestamp('start_time').defaultNow().notNull(),
  endTime: timestamp('end_time'),
  status: varchar('status', { length: 50 }).default('active').notNull(), // 'active', 'ended'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Student consents table
export const studentConsents = pgTable('student_consents', {
  id: uuid('id').defaultRandom().primaryKey(),
  sessionId: uuid('session_id').references(() => sessions.id).notNull(),
  studentId: uuid('student_id').references(() => users.id).notNull(),
  consented: boolean('consented').default(false).notNull(),
  consentedAt: timestamp('consented_at'),
  revokedAt: timestamp('revoked_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Session logs table
export const sessionLogs = pgTable('session_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  sessionId: uuid('session_id').references(() => sessions.id).notNull(),
  studentId: uuid('student_id').references(() => users.id),
  action: varchar('action', { length: 100 }).notNull(), // 'joined', 'left', 'consent_given', 'consent_revoked', 'session_started', 'session_ended'
  metadata: jsonb('metadata'), // Additional data about the action
  timestamp: timestamp('timestamp').defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  consents: many(studentConsents),
  logs: many(sessionLogs),
}));

export const sessionsRelations = relations(sessions, ({ one, many }) => ({
  lecturer: one(users, {
    fields: [sessions.lecturerId],
    references: [users.id],
  }),
  consents: many(studentConsents),
  logs: many(sessionLogs),
}));

export const studentConsentsRelations = relations(studentConsents, ({ one }) => ({
  session: one(sessions, {
    fields: [studentConsents.sessionId],
    references: [sessions.id],
  }),
  student: one(users, {
    fields: [studentConsents.studentId],
    references: [users.id],
  }),
}));

export const sessionLogsRelations = relations(sessionLogs, ({ one }) => ({
  session: one(sessions, {
    fields: [sessionLogs.sessionId],
    references: [sessions.id],
  }),
  student: one(users, {
    fields: [sessionLogs.studentId],
    references: [users.id],
  }),
}));

