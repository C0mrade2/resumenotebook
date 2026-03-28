//Schema table for the question.ts (technical questions)


import { pgEnum, pgTable, varchar, uuid } from "drizzle-orm/pg-core";
import { createdAt, id, updatedAt } from "../schemaHelpers";
import { create } from "domain";
import { JobInfoTable } from "./jobInfo";
import { relations } from "drizzle-orm/relations";

export const questionLevels = ["easy", "medium", "hard"] as const;
export type QuestionLevel = (typeof questionLevels)[number]
export const questionLevelEnum = pgEnum(
    "job_infos_experience_level",
    questionLevels
)


export const QuestionTable = pgTable("questions", {
    id, 
    jobInfoId: uuid().references(() => JobInfoTable.id, { onDelete: "cascade" }).notNull(),
    text: varchar().notNull(),
    difficulty: questionLevelEnum().notNull(),
    createdAt,
    updatedAt,
})


export const questionRelations = relations(QuestionTable, ({ one }) => ({
    jobInfo: one(JobInfoTable, {
        fields: [QuestionTable.jobInfoId],
        references: [JobInfoTable.id],
    }),
}))