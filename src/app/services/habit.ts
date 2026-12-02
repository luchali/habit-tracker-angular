import { Injectable, computed, signal } from '@angular/core';

import {
  Habit,
  HabitColor,
  HabitFrequency,
  HabitIcon,
} from '@models/habit.model';

import { calculateScheduledStreak } from '@utils/calculate-scheduled-streak';

export interface HabitData {
  title: string;
  content: string;
  frequency: HabitFrequency;
  customDays: number[];
  icon: HabitIcon;
  color: HabitColor;
}

const legacyIcons: Record<string, string> = {
  droplets: '💧',
  dumbbell: '🏋️',
  'book-open': '📖',
  moon: '🌙',
};

@Injectable({
  providedIn: 'root',
})
export class HabitService {
  private readonly storageKey = 'habits';

  private readonly _habits = signal<Habit[]>(this.loadHabits());

  readonly habits = this._habits.asReadonly();

  readonly activeHabits = computed(() =>
    this.habits().filter(habit => !habit.archived)
  );

  readonly archivedHabits = computed(() =>
    this.habits().filter(habit => habit.archived === true)
  );

  readonly maxStreak = computed(() => {
    const habits = this.activeHabits();

    if (habits.length === 0) {
      return 0;
    }

    return Math.max(
      ...habits.map(habit => calculateScheduledStreak(habit))
    );
  });

  private saveHabits(habits: Habit[]): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(habits)
    );
  }

  private loadHabits(): Habit[] {
    try {
      const saved = localStorage.getItem(this.storageKey);

      if (!saved) {
        return [];
      }

      const parsed: unknown = JSON.parse(saved);

      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.map((habit: Habit) => ({
        ...habit,
        createdAt: new Date(habit.createdAt),
        completedDates: habit.completedDates ?? [],
        frequency: habit.frequency ?? 'daily',
        customDays: habit.customDays ?? [],
        icon: legacyIcons[habit.icon ?? ''] ?? habit.icon ?? '💧',
        color: habit.color ?? '#2861c4',
      }));
    } catch {
      return [];
    }
  }

  private updateHabits(
    updater: (habits: Habit[]) => Habit[]
  ): void {
    const updated = updater(this._habits());

    this.saveHabits(updated);
    this._habits.set(updated);
  }

  getHabitById(id: number): Habit | undefined {
    return this.habits().find(habit => habit.id === id);
  }

  addHabit(data: HabitData): void {
    const newHabit: Habit = {
      id: Date.now(),
      title: data.title,
      content: data.content,
      createdAt: new Date(),
      completedToday: false,
      completedDates: [],
      frequency: data.frequency,
      customDays: [...data.customDays],
      icon: data.icon,
      color: data.color,
    };

    this.updateHabits(habits => [...habits, newHabit]);
  }

  updateHabit(id: number, data: HabitData): void {
    this.updateHabits(habits =>
      habits.map(habit =>
        habit.id === id
          ? {
              ...habit,
              title: data.title,
              content: data.content,
              frequency: data.frequency,
              customDays: [...data.customDays],
              icon: data.icon,
              color: data.color,
            }
          : habit
      )
    );
  }

  deleteHabit(id: number): void {
    this.updateHabits(habits =>
      habits.filter(habit => habit.id !== id)
    );
  }

  archiveHabit(id: number): void {
    this.updateHabits(habits =>
      habits.map(habit =>
        habit.id === id
          ? {
              ...habit,
              archived: true,
              archivedAt: new Date().toISOString(),
            }
          : habit
      )
    );
  }

  restoreHabit(id: number): void {
    this.updateHabits(habits =>
      habits.map(habit =>
        habit.id === id
          ? {
              ...habit,
              archived: false,
              archivedAt: undefined,
            }
          : habit
      )
    );
  }

  toggleHabit(id: number): void {
  const habit = this.getHabitById(id);

  if (!habit || habit.archived) {
    return;
  }

  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  this.updateHabits(habits =>
    habits.map(item => {
      if (item.id !== id) {
        return item;
      }

      const completed = item.completedDates.includes(today);

      return {
        ...item,
        completedDates: completed
          ? item.completedDates.filter(date => date !== today)
          : [...item.completedDates, today],
      };
    })
  );
}
}