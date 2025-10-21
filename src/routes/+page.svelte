<script lang="ts">
import Calendar from "$lib/components/calendar.svelte";
import type { PageData } from "./$types";

interface Chore {
  id: number;
  date: Date;
  assignedTo: string;
  choreType: string;
  emoji: string;
}

interface Props {
  data: PageData;
}

let { data }: Props = $props();

let chores = $state<Chore[]>(data.chores || []);

const handleAddChore = async (date: Date, assignedTo: string, choreType: string): Promise<void> => {
  const response = await fetch("/api/chores", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      date: date.toISOString(),
      assignedTo,
      choreType,
    }),
  });

  if (response.ok) {
    const result = await response.json();
    if (result.success && result.chore) {
      chores = [...chores, { ...result.chore, date: new Date(result.chore.date) }];
    }
  }
};
</script>

<h1>Chores Calendar</h1>
<Calendar chores={chores} onAddChore={handleAddChore} />
