<script lang="ts">
  import { onMount } from "svelte";
  import config from "../../../config.json";

  interface Chore {
    id: number;
    date: Date;
    assignedTo: string;
    choreType: string;
    emoji: string;
  }

  interface Day {
    date: Date;
    dayNumber: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    chores: Chore[];
  }

  interface Props {
    chores: Chore[];
    onAddChore: (
      date: Date,
      assignedTo: string,
      choreType: string,
    ) => Promise<void>;
  }

  let { chores = [], onAddChore }: Props = $props();

  let currentDate = $state(new Date(2025, 9, 1));
  let monthYear = $state("");
  let days = $state<Day[]>([]);
  let showModal = $state(false);
  let selectedDate = $state<Date | null>(null);
  let assignedTo = $state(config.assignees[0]);
  let choreType = $state(config.choreTypes[0].name);

  const formatDateToISO = (date: Date): string =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  const isSameDay = (date1: Date, date2: Date): boolean =>
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate();

  const filterChoresByDate = (chores: Chore[], targetDate: Date): Chore[] =>
    chores.filter((chore) => isSameDay(chore.date, targetDate));

  const isToday = (date: Date): boolean => isSameDay(date, new Date());

  const createDayRecord = (
    date: Date,
    dayNumber: number,
    isCurrentMonth: boolean,
    chores: Chore[],
  ): Day => ({
    date,
    dayNumber,
    isCurrentMonth,
    isToday: isToday(date),
    chores: filterChoresByDate(chores, date),
  });

  const getPrevMonthDays = (
    year: number,
    month: number,
    startDay: number,
    chores: Chore[],
  ): Day[] => {
    const prevLastDay = new Date(year, month, 0).getDate();
    return Array.from({ length: startDay }, (_, i) => {
      const dayNumber = prevLastDay - startDay + i + 1;
      const date = new Date(year, month - 1, dayNumber);
      return createDayRecord(date, dayNumber, false, chores);
    });
  };

  const getMonthDays = (
    year: number,
    month: number,
    daysInMonth: number,
    chores: Chore[],
  ): Day[] =>
    Array.from({ length: daysInMonth }, (_, i) => {
      const dayNumber = i + 1;
      const date = new Date(year, month, dayNumber);
      return createDayRecord(date, dayNumber, true, chores);
    });

  const getNextMonthDays = (
    year: number,
    month: number,
    daysNeeded: number,
    chores: Chore[],
  ): Day[] =>
    Array.from({ length: daysNeeded }, (_, i) => {
      const dayNumber = i + 1;
      const date = new Date(year, month + 1, dayNumber);
      return createDayRecord(date, dayNumber, false, chores);
    });

  const generateCalendarDays = (currentDate: Date, chores: Chore[]): Day[] => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    const totalCells = 42;
    const cellsCreated = startDay + daysInMonth;
    const daysNeeded = totalCells - cellsCreated;

    return [
      ...getPrevMonthDays(year, month, startDay, chores),
      ...getMonthDays(year, month, daysInMonth, chores),
      ...getNextMonthDays(year, month, daysNeeded, chores),
    ];
  };

  const formatMonthYear = (date: Date): string =>
    date.toLocaleString("default", { month: "long", year: "numeric" });

  const updateCalendar = () => {
    monthYear = formatMonthYear(currentDate);
    days = generateCalendarDays(currentDate, chores);
  };

  const navigateMonth = (offset: number) => {
    currentDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + offset,
      1,
    );
    updateCalendar();
  };

  const openModal = (date: Date) => {
    selectedDate = date;
    showModal = true;
  };

  const closeModal = () => {
    showModal = false;
    selectedDate = null;
  };

  const handleAddChore = async () => {
    if (!selectedDate) return;

    await onAddChore(selectedDate, assignedTo, choreType);
    closeModal();
  };

  const handleKeyDown = (event: KeyboardEvent, date: Date) => {
    if (event.key === "Enter" || event.key === " ") {
      openModal(date);
    }
  };

  const handleOverlayClick = (event: MouseEvent) => {
    if (event.target === event.currentTarget) {
      closeModal();
    }
  };

  const handleOverlayKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      closeModal();
    }
  };

  onMount(() => {
    updateCalendar();
  });

  $effect(() => {
    updateCalendar();
  });
</script>

<div class="calendar-container">
  <div class="calendar">
    <div class="calendar-header">
      <button class="nav-btn" onclick={() => navigateMonth(-1)}>❮</button>
      <h2>{monthYear}</h2>
      <button class="nav-btn" onclick={() => navigateMonth(1)}>❯</button>
    </div>
    <div class="weekdays">
      <div class="weekday">Sun</div>
      <div class="weekday">Mon</div>
      <div class="weekday">Tue</div>
      <div class="weekday">Wed</div>
      <div class="weekday">Thu</div>
      <div class="weekday">Fri</div>
      <div class="weekday">Sat</div>
    </div>
    <div class="days">
      {#each days as day}
        <div
          class="day {day.isCurrentMonth ? '' : 'other-month'} {day.isToday
            ? 'today'
            : ''}"
          role="button"
          tabindex="0"
          onclick={() => openModal(day.date)}
          onkeydown={(e) => handleKeyDown(e, day.date)}
        >
          <div class="day-number">{day.dayNumber}</div>
          <div class="day-chores">
            {#each day.chores as chore (chore.id)}
              <div
                class="chore-emoji"
                title={`${chore.assignedTo}: ${chore.choreType}`}
              >
                {chore.emoji}
              </div>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  </div>
</div>

{#if showModal}
  <div
    class="modal-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="modal-title"
    tabindex="-1"
    onclick={handleOverlayClick}
    onkeydown={handleOverlayKeyDown}
  >
    <div class="modal-content" role="document">
      <h3 id="modal-title">
        Add Chore for {selectedDate ? selectedDate.toLocaleDateString() : ""}
      </h3>

      <div class="form-group">
        <label for="assigned-to">Who?</label>
        <select id="assigned-to" bind:value={assignedTo}>
          {#each config.assignees as person}
            <option value={person}>{person}</option>
          {/each}
        </select>
      </div>

      <div class="form-group">
        <label for="chore-type">Which chore?</label>
        <select id="chore-type" bind:value={choreType}>
          {#each config.choreTypes as chore}
            <option value={chore.name}>{chore.emoji} {chore.name}</option>
          {/each}
        </select>
      </div>

      <div class="modal-actions">
        <button class="btn btn-primary" onclick={handleAddChore}
          >Add Chore</button
        >
        <button class="btn btn-secondary" type="button" onclick={closeModal}
          >Cancel</button
        >
      </div>
    </div>
  </div>
{/if}

<style>
  .calendar-container {
    display: flex;
    justify-content: center;
    margin: 20px;
  }

  .calendar {
    width: 100%;
    max-width: 800px;
    background: white;
    border-radius: 10px;
    box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
    overflow: hidden;
  }

  .calendar-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px;
    background: #4f46e5;
    color: white;
  }

  .calendar-header h2 {
    margin: 0;
    font-size: 1.5rem;
  }

  .nav-btn {
    background: rgba(255, 255, 255, 0.2);
    border: none;
    color: white;
    font-size: 1.5rem;
    padding: 5px 15px;
    cursor: pointer;
    border-radius: 5px;
    transition: background 0.3s;
  }

  .nav-btn:hover {
    background: rgba(255, 255, 255, 0.3);
  }

  .weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    background: #f3f4f6;
  }

  .weekday {
    padding: 15px;
    text-align: center;
    font-weight: bold;
    color: #374151;
  }

  .days {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 1px;
    background: #e5e7eb;
  }

  .day {
    background: white;
    min-height: 100px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    cursor: pointer;
  }

  .day-number {
    align-self: flex-start;
    font-weight: bold;
    color: #374151;
  }

  .day-chores {
    margin-top: 5px;
    flex-grow: 1;
    overflow-y: auto;
    display: flex;
    flex-wrap: wrap;
    gap: 3px;
  }

  .chore-emoji {
    font-size: 1rem;
    line-height: 1;
  }

  .day.other-month {
    background: #f9fafb;
    color: #9ca3af;
  }

  .day.today {
    background: #fef3c7;
  }

  .day.today .day-number {
    color: #d97706;
    font-weight: bold;
  }

  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  }

  .modal-content {
    background: white;
    padding: 20px;
    border-radius: 8px;
    width: 90%;
    max-width: 400px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  }

  .form-group {
    margin-bottom: 15px;
  }

  .form-group label {
    display: block;
    margin-bottom: 5px;
    font-weight: bold;
  }

  .form-group select {
    width: 100%;
    padding: 8px;
    border: 1px solid #d1d5db;
    border-radius: 4px;
    font-size: 1rem;
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 20px;
  }

  .btn {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
  }

  .btn-primary {
    background-color: #4f46e5;
    color: white;
  }

  .btn-primary:hover {
    background-color: #4338ca;
  }

  .btn-secondary {
    background-color: #6b7280;
    color: white;
  }

  .btn-secondary:hover {
    background-color: #4b5563;
  }
</style>
