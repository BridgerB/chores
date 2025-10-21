import { db } from "$lib/server/db";
import { type Chore, chores, getChoreEmoji } from "$lib/server/db/schema";
import { eq } from "drizzle-orm";
import type { Actions, PageServerLoad } from "./$types";

interface ActionResult {
  success: boolean;
  chore?: Chore;
  error?: string;
}

export const load: PageServerLoad = async () => {
  const allChores = await db.select().from(chores);
  return {
    chores: allChores.map((c) => ({ ...c, date: new Date(c.date) })),
  };
};

export const actions: Actions = {
  add: async ({ request }): Promise<ActionResult> => {
    const formData = await request.formData();
    const date = formData.get("date")?.toString();
    const assignedTo = formData.get("assignedTo")?.toString();
    const choreType = formData.get("choreType")?.toString();

    if (!date || !assignedTo || !choreType) {
      return { success: false, error: "Missing required fields" };
    }

    try {
      const [result] = await db
        .insert(chores)
        .values({
          date: new Date(date),
          assignedTo,
          choreType,
          emoji: getChoreEmoji(choreType),
        })
        .returning();

      return {
        success: true,
        chore: { ...result, date: new Date(result.date) },
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to add chore: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    }
  },

  delete: async ({ request }): Promise<ActionResult> => {
    const formData = await request.formData();
    const id = Number(formData.get("id"));

    if (!id) {
      return { success: false, error: "Invalid chore ID" };
    }

    try {
      await db.delete(chores).where(eq(chores.id, id));
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: `Failed to delete chore: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    }
  },
};
