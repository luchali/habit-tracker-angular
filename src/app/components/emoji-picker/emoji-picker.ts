import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  output,
} from '@angular/core';

import 'emoji-picker-element';

@Component({
  selector: 'app-emoji-picker',
  templateUrl: './emoji-picker.html',
  styleUrl: './emoji-picker.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class EmojiPicker {
  emojiSelected = output<string>();
  closed = output<void>();

  onEmojiClick(event: Event): void {
    const emojiEvent = event as CustomEvent<{
      unicode: string;
    }>;

    const emoji = emojiEvent.detail.unicode;

    if (emoji) {
      this.emojiSelected.emit(emoji);
    }
  }
}