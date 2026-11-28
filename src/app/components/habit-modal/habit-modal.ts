import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { EmojiPicker } from '@components/emoji-picker/emoji-picker';

import { Habit, HabitColor, HabitFrequency, HabitIcon } from '@models/habit.model';

export interface HabitFormData {
  title: string;
  content: string;
  frequency: HabitFrequency;
  customDays: number[];
  icon: HabitIcon;
  color: HabitColor;
}

@Component({
  imports: [EmojiPicker],
  selector: 'app-habit-modal',
  templateUrl: './habit-modal.html',
  styleUrl: './habit-modal.scss',
})
export class HabitModal implements OnInit, AfterViewInit {
  habit = input<Habit | null>(null);

  saved = output<HabitFormData>();
  closed = output<void>();

  title = signal('');
  content = signal('');

  frequency = signal<HabitFrequency>('daily');

customDays = signal<number[]>([]);

selectedIcon = signal<string>('💧');
selectedColor = signal<HabitColor>('#2861c4');

readonly weekdays = [
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 },
  { label: 'Sun', value: 0 },
];

readonly defaultIcons = ['💧', '🏋️', '📖', '🌙'];

icons = signal<string[]>(this.loadIcons());

readonly defaultColors: HabitColor[] = [
  '#2861c4',
  '#635bff',
  '#047857',
  '#dc2626',
];

colors = signal<HabitColor[]>(this.loadColors());

isEditingIcons = signal(false);
isEditingColors = signal(false);

private loadIcons(): string[] {
  try {
    const saved = localStorage.getItem('habit-icons');

    if (!saved) {
      return [...this.defaultIcons];
    }

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [...this.defaultIcons];
    }

    const icons = parsed.filter(
      (icon): icon is string =>
        typeof icon === 'string' && icon.trim().length > 0
    );

    const uniqueIcons = [...new Set(icons)].slice(0, 10);

    return uniqueIcons.length > 0
      ? uniqueIcons
      : [...this.defaultIcons];
  } catch {
    return [...this.defaultIcons];
  }
}

private saveIcons(): void {
  localStorage.setItem(
    'habit-icons',
    JSON.stringify(this.icons())
  );
}

removeIcon(emoji: string): void {
  if (this.icons().length <= 1) {
    return;
  }

  this.icons.update(icons =>
    icons.filter(icon => icon !== emoji)
  );

  if (this.selectedIcon() === emoji) {
    this.selectedIcon.set(this.icons()[0]);
  }

  this.saveIcons();
}

private loadColors(): HabitColor[] {
  try {
    const saved = localStorage.getItem('habit-colors');

    if (!saved) {
      return [...this.defaultColors];
    }

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [...this.defaultColors];
    }

    const validColors = parsed.filter(
      (color): color is string =>
        typeof color === 'string' &&
        /^#[0-9a-fA-F]{6}$/.test(color)
    );

    return [...new Set(
      validColors.map(color => color.toLowerCase())
    )].slice(0, 10);
  } catch {
    return [...this.defaultColors];
  }
}

private saveColors(): void {
  localStorage.setItem(
    'habit-colors',
    JSON.stringify(this.colors())
  );
}

addColor(color: string): void {
  const normalizedColor = color.toLowerCase();

  if (!/^#[0-9a-f]{6}$/.test(normalizedColor)) {
    return;
  }

  if (this.colors().includes(normalizedColor)) {
    this.selectedColor.set(normalizedColor);
    return;
  }

  if (this.colors().length >= 10) {
    return;
  }

  this.colors.update(colors => [
    ...colors,
    normalizedColor,
  ]);

  this.selectedColor.set(normalizedColor);
  this.saveColors();
}

removeColor(color: string): void {
  if (this.colors().length <= 1) {
    return;
  }

  this.colors.update(colors =>
    colors.filter(item => item !== color)
  );

  if (this.selectedColor() === color) {
    this.selectedColor.set(this.colors()[0]);
  }

  this.saveColors();
}

onColorChange(event: Event): void {
  const input = event.target as HTMLInputElement;

  this.addColor(input.value);
}

showEmojiPicker = signal(false);

openEmojiPicker(): void {
  this.showEmojiPicker.set(true);
}

closeEmojiPicker(): void {
  this.showEmojiPicker.set(false);
}

onEmojiSelected(emoji: string): void {
  if (!emoji) {
    return;
  }

  if (this.icons().includes(emoji)) {
    this.selectedIcon.set(emoji);
    this.closeEmojiPicker();
    return;
  }

  if (this.icons().length >= 10) {
    this.closeEmojiPicker();
    return;
  }

  this.icons.update(icons => [...icons, emoji]);

  this.selectedIcon.set(emoji);
  this.saveIcons();

  this.closeEmojiPicker();
}

  isEditing = computed(() => this.habit() !== null);

  dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  ngOnInit(): void {
    const habit = this.habit();

    this.title.set(habit?.title ?? '');
    this.content.set(habit?.content ?? '');

    this.frequency.set(habit?.frequency ?? 'daily');
    this.customDays.set([...(habit?.customDays ?? [])]);

    this.selectedIcon.set(habit?.icon ?? 'droplets');
    this.selectedColor.set(habit?.color ?? '#2861c4');
  }

  ngAfterViewInit(): void {
    this.dialog().nativeElement.showModal();
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  onClosed(): void {
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    const dialog = this.dialog().nativeElement;

    if (event.target !== dialog) {
      return;
    }

    const rect = dialog.getBoundingClientRect();

    const clickedInside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!clickedInside) {
      this.close();
    }
  }

  toggleCustomDay(day: number): void {
  this.customDays.update(days =>
    days.includes(day)
      ? days.filter(item => item !== day)
      : [...days, day]
  );
}

  submit(event: SubmitEvent): void {
  event.preventDefault();

  const title = this.title().trim();
  const content = this.content().trim();

  if (!title) {
    return;
  }

  if (
    this.frequency() === 'custom' &&
    this.customDays().length === 0
  ) {
    return;
  }

  this.saved.emit({
    title,
    content,
    frequency: this.frequency(),
    customDays:
      this.frequency() === 'custom'
        ? this.customDays()
        : [],
    icon: this.selectedIcon(),
    color: this.selectedColor(),
  });
}
}