import { db } from "$lib/server/db";
import { type Chore, chores, getChoreEmoji } from "$lib/server/db/schema";
import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

interface ApiResponse {
  success: boolean;
  chore?: Chore;
  error?: string;
}

export const POST: RequestHandler = async ({ request }) => {
  try {
    const { date, assignedTo, choreType } = await request.json();

    if (!date || !assignedTo || !choreType) {
      return json(
        {
          success: false,
          error: "Missing required fields",
        } satisfies ApiResponse,
        { status: 400 },
      );
    }

    const [result] = await db
      .insert(chores)
      .values({
        date: new Date(date),
        assignedTo,
        choreType,
        emoji: getChoreEmoji(choreType),
      })
      .returning();

    return json(
      {
        success: true,
        chore: { ...result, date: new Date(result.date) },
      } satisfies ApiResponse,
    );
  } catch (error) {
    return json(
      {
        success: false,
        error: `Failed to add chore: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      } satisfies ApiResponse,
      { status: 500 },
    );
  }
};
