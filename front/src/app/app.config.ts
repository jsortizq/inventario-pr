import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

import { environment } from '../environments/environment';
import { routes } from './app.routes';
import { authInterceptor } from './services/auth.interceptor';
import { demoInterceptor } from './services/demo.interceptor';

const interceptors = environment.demo
  ? [demoInterceptor, authInterceptor]
  : [authInterceptor];

const routerFeatures = environment.demo
  ? [withHashLocation()]
  : [];

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withFetch(), withInterceptors(interceptors)),
    provideRouter(routes, ...routerFeatures),
    provideCharts(withDefaultRegisterables()),
  ],
};
