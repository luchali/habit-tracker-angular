import { Component, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-loading',
  styleUrl: './loading.scss',
  templateUrl: './loading.html',
})
export class Loading {
  message = input('Loading...');
  fullscreen = input(false);
}
