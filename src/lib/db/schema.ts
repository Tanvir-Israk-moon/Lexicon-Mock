import { customType, double, index, int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";
import type { Answers, TestContent, WritingFeedback } from "../types";

// MariaDB stores JSON as LONGTEXT and returns strings, so parse on read.
const jsonCol = <T>(name: string) =>
  customType<{ data: T; driverData: string }>({
    dataType: () => "json",
    toDriver: (v) => JSON.stringify(v),
    fromDriver: (v) => (typeof v === "string" ? JSON.parse(v) : (v as T)),
  })(name);

const moduleEnum = (n: string) => mysqlEnum(n, ["listening", "reading", "writing"]);
const variantEnum = (n: string) => mysqlEnum(n, ["academic", "general"]);
const statusEnum = (n: string) => mysqlEnum(n, ["draft", "published"]);

export const users = mysqlTable("users", {
  id: varchar("id", { length: 24 }).primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 190 }).notNull().unique(),
  phone: varchar("phone", { length: 40 }),
  passwordHash: varchar("password_hash", { length: 100 }).notNull(),
  role: mysqlEnum("role", ["admin", "student"]).notNull().default("student"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const tests = mysqlTable(
  "tests",
  {
    id: varchar("id", { length: 24 }).primaryKey(),
    title: varchar("title", { length: 200 }).notNull(),
    module: moduleEnum("module").notNull(),
    variant: variantEnum("variant").notNull().default("academic"),
    description: text("description").notNull(),
    durationMinutes: int("duration_minutes").notNull(),
    content: jsonCol<TestContent>("content").notNull(),
    status: statusEnum("status").notNull().default("draft"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (t) => [index("tests_module_idx").on(t.module)],
);

export const mocks = mysqlTable("mocks", {
  id: varchar("id", { length: 24 }).primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  variant: variantEnum("variant").notNull().default("academic"),
  listeningTestId: varchar("listening_test_id", { length: 24 }),
  readingTestId: varchar("reading_test_id", { length: 24 }),
  writingTestId: varchar("writing_test_id", { length: 24 }),
  status: statusEnum("status").notNull().default("draft"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const attempts = mysqlTable(
  "attempts",
  {
    id: varchar("id", { length: 24 }).primaryKey(),
    userId: varchar("user_id", { length: 24 }).notNull(),
    mockId: varchar("mock_id", { length: 24 }),
    title: varchar("title", { length: 200 }).notNull(),
    mode: mysqlEnum("mode", ["full", "custom", "single"]).notNull(),
    practice: boolean("practice").notNull().default(false),
    status: mysqlEnum("status", ["in_progress", "completed"]).notNull().default("in_progress"),
    overallBand: double("overall_band"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    completedAt: timestamp("completed_at"),
  },
  (t) => [index("attempts_user_idx").on(t.userId)],
);

export const attemptSections = mysqlTable(
  "attempt_sections",
  {
    id: varchar("id", { length: 24 }).primaryKey(),
    attemptId: varchar("attempt_id", { length: 24 }).notNull(),
    position: int("position").notNull(),
    module: moduleEnum("module").notNull(),
    testId: varchar("test_id", { length: 24 }).notNull(),
    testTitle: varchar("test_title", { length: 200 }).notNull(),
    /** Copy of the test at the time of the attempt, so later CMS edits never change old results. */
    content: jsonCol<TestContent>("content").notNull(),
    durationMinutes: int("duration_minutes").notNull(),
    status: mysqlEnum("status", ["not_started", "in_progress", "submitted"]).notNull().default("not_started"),
    answers: jsonCol<Answers>("answers").notNull(),
    startedAt: timestamp("started_at"),
    submittedAt: timestamp("submitted_at"),
    correct: int("correct"),
    total: int("total"),
    band: double("band"),
    feedback: jsonCol<WritingFeedback>("feedback"),
    markedBy: varchar("marked_by", { length: 24 }),
    markedAt: timestamp("marked_at"),
  },
  (t) => [index("sections_attempt_idx").on(t.attemptId)],
);

export type User = typeof users.$inferSelect;
export type TestRow = typeof tests.$inferSelect;
export type MockRow = typeof mocks.$inferSelect;
export type AttemptRow = typeof attempts.$inferSelect;
export type SectionRow = typeof attemptSections.$inferSelect;
