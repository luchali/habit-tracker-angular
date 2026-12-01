import { Component, inject } from '@angular/core';
import { Loading } from '@components/loading/loading';
import { LoadingService } from './services/loading';
import { Header } from '@app/header/header';
import { Footer } from '@app/footer/footer';
import { Home } from '@pages/home/home';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationSkipped, NavigationStart, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  imports: [Header, Footer, Home, RouterOutlet, Loading],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
readonly loading = inject(LoadingService);

private readonly router = inject(Router);

constructor() {
  this.router.events
    .pipe(takeUntilDestroyed())
    .subscribe(event => {
      if (event instanceof NavigationStart) {
        this.loading.start();
      }

      if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError ||
        event instanceof NavigationSkipped
      ) {
        this.loading.stop();
      }
    });
}
}
