export type HabitFrequency = 'daily' | 'weekdays' | 'custom';

export type HabitIcon = string;

export type HabitColor = string;

export interface Habit {
    id: number;
    title: string;
    content: string;
    createdAt: Date;
    completedToday: boolean;
    completedDates: string[];
    archived?: boolean;
    archivedAt?: string;

    frequency?: HabitFrequency;
    customDays?: number[];
    icon?: HabitIcon;
    color?: HabitColor;
}
