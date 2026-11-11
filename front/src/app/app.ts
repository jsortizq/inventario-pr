import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { ThemeService } from './services/theme.service';
import { AuthService } from './services/auth.service';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SidebarComponent],
  templateUrl: './app.html',
})
export class App {
  theme = inject(ThemeService);
  auth = inject(AuthService);
  menuAbierto = signal(false);
  isDemo = (environment as Record<string, unknown>)['demo'] === true;
}
