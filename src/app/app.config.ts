import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { apiSimuladaInterceptor } from './core/api/api-simulada.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    // Quitar apiSimuladaInterceptor = conectar el backend real (/api/v1) sin cambiar el resto del código.
    provideHttpClient(withInterceptors([apiSimuladaInterceptor])),
  ],
};
