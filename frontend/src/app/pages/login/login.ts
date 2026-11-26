import { HttpErrorResponse } from '@angular/common/http';
import {
  AfterViewInit,
  Component,
  ElementRef,
  ViewChild,
  inject,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { ToastModule } from 'primeng/toast';
import { finalize } from 'rxjs';

import { AuthService } from '../../services/auth.service';

@Component({
  imports: [
    ButtonModule,
    CardModule,
    InputTextModule,
    MessageModule,
    PasswordModule,
    ReactiveFormsModule,
    RouterLink,
    ToastModule,
  ],
  providers: [MessageService],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login implements AfterViewInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  @ViewChild('identificacionInput')
  private identificacionInput!: ElementRef<HTMLInputElement>;

  readonly loginForm = this.formBuilder.nonNullable.group({
    identificacion: [
      '',
      [
        Validators.required,
        Validators.pattern(/^\d{5,15}$/),
      ],
    ],
    contrasena: ['', Validators.required],
  });

  loading = false;

  ngAfterViewInit(): void {
    this.identificacionInput.nativeElement.focus({ preventScroll: true });
  }

  get identificacionControl() {
    return this.loginForm.controls.identificacion;
  }

  get contrasenaControl() {
    return this.loginForm.controls.contrasena;
  }

  onSubmit(): void {
    if (this.loading) {
      return;
    }

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.authService
      .login(this.loginForm.getRawValue())
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          void this.router.navigate(['/usuarios']);
        },
        error: (error: unknown) => this.showLoginError(error),
      });
  }

  private showLoginError(error: unknown): void {
    if (error instanceof HttpErrorResponse && error.status === 401) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error de acceso',
        detail:
          'Usuario o contraseña inválidos. Si no tienes cuenta, regístrate',
      });
      return;
    }

    if (error instanceof HttpErrorResponse && error.status === 403) {
      this.messageService.add({
        severity: 'error',
        summary: 'Acceso denegado',
        detail: 'Usuario desactivado',
      });
      return;
    }

    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo iniciar sesión. Inténtalo nuevamente.',
    });
  }
}
