import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import {
  provideLucideIcons,
  LucideClipboardList,
  LucideCalendarCheck2,
  LucideFlame,
  LucideGoal,
  LucideSquareCheck,
  LucideArchive
} from '@lucide/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideLucideIcons(
      LucideClipboardList,
      LucideCalendarCheck2,
      LucideFlame,
      LucideGoal,
      LucideSquareCheck, 
      LucideArchive
    ),
  ]
};
