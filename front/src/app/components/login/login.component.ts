import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { I18nService } from '../../i18n/i18n.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  auth = inject(AuthService);
  router = inject(Router);
  i18n = inject(I18nService);
  isDemo = (environment as Record<string, unknown>)['demo'] === true;

  usuario = '';
  contrasena = '';
  error = signal('');
  cargando = false;

  ingresar() {
    if (!this.usuario || !this.contrasena) return;
    this.error.set('');
    this.auth.ultimoError.set('');
    this.cargando = true;
    this.auth.login(this.usuario, this.contrasena).subscribe(success => {
      this.cargando = false;
      if (success) {
        this.router.navigate(['/dashboard']);
      } else {
        this.error.set(this.auth.ultimoError() || this.i18n.t('login.invalidCredentials'));
      }
    });
  }
}
