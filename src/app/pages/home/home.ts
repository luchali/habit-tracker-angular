import { Component, signal, computed } from '@angular/core';
import { HabitCard } from '@components/habit-card/habit-card';
import { Habit } from '@models/habit.model';
import { HabitStatistics } from '@components/habit-statistics/habit-statistics';
import { HabitActivity } from '@components/habit-activity/habit-activity';
import { UiCard } from '@app/components/ui-card/ui-card';
import { ArchivedHabits } from '@app/components/archived-habits/archived-habits';
import { HeroSection } from '@app/components/hero-section/hero-section';
import {
  HabitModal,
  HabitFormData,
} from '@components/habit-modal/habit-modal';
import { isHabitScheduled } from '@utils/is-habit-scheduled';
import { inject } from '@angular/core';
import { HabitService } from '@app/services/habit';

@Component({
  imports: [HabitCard, HabitStatistics, HabitActivity, UiCard, ArchivedHabits, HeroSection, HabitModal],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})

export class Home {
  protected readonly habitService = inject(HabitService);
  
  protected readonly habits = this.habitService.habits;
  protected readonly activeHabits = this.habitService.activeHabits;
  protected readonly archivedHabits = this.habitService.archivedHabits;
  protected readonly maxStreak = this.habitService.maxStreak;

  protected readonly editingHabit = signal<Habit | null>(null);
  protected readonly isAddModalOpen = signal(false);

toggleHabit(id: number): void {
  const habit = this.habitService.getHabitById(id);

  if (!habit) {
    return;
  }

  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  const isCompleted = habit.completedDates.includes(today);

  if (!isHabitScheduled(habit, now) && !isCompleted) {
    const confirmed = window.confirm(
      `"${habit.title}" is not scheduled for today.\n\n` +
      'Do you want to mark it as completed anyway?'
    );

    if (!confirmed) {
      return;
    }
  }

  this.habitService.toggleHabit(id);
}

deleteHabit(id: number): void {
  const confirmed = window.confirm(
    'Are you sure you want to delete this habit? This action cannot be undone.'
  );

  if (!confirmed) {
    return;
  }

  this.habitService.deleteHabit(id);
}

archiveHabit(id: number): void {
  this.habitService.archiveHabit(id);
}

restoreHabit(id: number): void {
  this.habitService.restoreHabit(id);
}

openAddModal(): void {
  this.editingHabit.set(null);
  this.isAddModalOpen.set(true);
}

openEditHabit(id: number): void {
  const habit = this.habitService.getHabitById(id);

  if (!habit) {
    return;
  }

  this.isAddModalOpen.set(false);
  this.editingHabit.set(habit);
}

closeHabitModal(): void {
  this.isAddModalOpen.set(false);
  this.editingHabit.set(null);
}

saveHabitFromModal(data: HabitFormData): void {
const editingHabit = this.editingHabit();

  if (editingHabit) {
    this.habitService.updateHabit(editingHabit.id, data);
  } else {
    this.habitService.addHabit(data);
  }

  this.closeHabitModal();
}
}
