import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: serial("id").primaryKey(),
  age: integer("age"),
});

export const chores = pgTable("chores", {
  id: serial("id").primaryKey(),
  date: timestamp("date").notNull(),
  assignedTo: text("assigned_to").notNull(),
  choreType: text("chore_type").notNull(),
  emoji: text("emoji").notNull(),
});

export type ChoreType =
  | "Dishes"
  | "Trash"
  | "Litter"
  | "Clean House"
  | "Groceries";

export interface Chore {
  id: number;
  date: Date;
  assignedTo: string;
  choreType: string;
  emoji: string;
}

export const CHORE_EMOJI_MAP: Record<ChoreType, string> = {
  Dishes: "🍽️",
  Trash: "🗑️",
  Litter: "🐱",
  "Clean House": "🧹",
  Groceries: "🛒",
};

export const getChoreEmoji = (choreType: string): string =>
  CHORE_EMOJI_MAP[choreType as ChoreType] ?? "❓";
