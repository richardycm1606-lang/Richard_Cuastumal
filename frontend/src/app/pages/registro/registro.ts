import { HttpErrorResponse } from '@angular/common/http';
import {
  AfterViewInit,
  Component,
  ElementRef,
  ViewChild,
  inject,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { finalize } from 'rxjs';

import { Cargo, UsuarioCreate } from '../../models/usuario.model';
import { AuthService } from '../../services/auth.service';

const passwordsMatchValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const password = control.get('contrasena')?.value;
  const confirmation = control.get('confirmarContrasena')?.value;

  if (!password || !confirmation) {
    return null;
  }

  return password === confirmation ? null : { passwordMismatch: true };
};

@Component({
  imports: [
    ButtonModule,
    CardModule,
    InputTextModule,
    MessageModule,
    PasswordModule,
    ReactiveFormsModule,
    SelectModule,
    ToastModule,
  ],
  providers: [MessageService],
  selector: 'app-registro',
  styleUrl: './registro.scss',
  templateUrl: './registro.html',
})
export class Registro implements AfterViewInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  @ViewChild('identificacionInput')
  private identificacionInput!: ElementRef<HTMLInputElement>;

  readonly cargos: { label: Cargo; value: Cargo }[] = [
    { label: 'Doctor', value: 'Doctor' },
    { label: 'Especialista', value: 'Especialista' },
    { label: 'Administrativo', value: 'Administrativo' },
  ];

  readonly registroForm = this.formBuilder.group(
    {
      identificacion: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.pattern(/^\d{5,15}$/),
      ]),
      nombre: this.formBuilder.nonNullable.control('', Validators.required),
      apellido: this.formBuilder.nonNullable.control('', Validators.required),
      email: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.email,
      ]),
      cargo: this.formBuilder.control<Cargo | null>(null, Validators.required),
      telefono: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.pattern(/^\d{7,15}$/),
      ]),
      nombre_usuario: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.minLength(4),
      ]),
      contrasena: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.minLength(8),
      ]),
      confirmarContrasena: this.formBuilder.nonNullable.control(
        '',
        Validators.required,
      ),
    },
    { validators: passwordsMatchValidator },
  );

  loading = false;

  ngAfterViewInit(): void {
    this.identificacionInput.nativeElement.focus({ preventScroll: true });
  }

  get identificacionControl() {
    return this.registroForm.controls.identificacion;
  }

  get nombreControl() {
    return this.registroForm.controls.nombre;
  }

  get apellidoControl() {
    return this.registroForm.controls.apellido;
  }

  get emailControl() {
    return this.registroForm.controls.email;
  }

  get cargoControl() {
    return this.registroForm.controls.cargo;
  }

  get telefonoControl() {
    return this.registroForm.controls.telefono;
  }

  get nombreUsuarioControl() {
    return this.registroForm.controls.nombre_usuario;
  }

  get contrasenaControl() {
    return this.registroForm.controls.contrasena;
  }

  get confirmarContrasenaControl() {
    return this.registroForm.controls.confirmarContrasena;
  }

  get passwordsDoNotMatch(): boolean {
    return (
      this.confirmarContrasenaControl.touched &&
      this.registroForm.hasError('passwordMismatch')
    );
  }

  onSubmit(): void {
    if (this.loading) {
      return;
    }

    if (this.registroForm.invalid) {
      this.registroForm.markAllAsTouched();
      return;
    }

    const values = this.registroForm.getRawValue();
    if (values.cargo === null) {
      this.registroForm.controls.cargo.markAsTouched();
      return;
    }

    const usuario: UsuarioCreate = {
      identificacion: values.identificacion,
      nombre: values.nombre,
      apellido: values.apellido,
      email: values.email,
      cargo: values.cargo,
      telefono: values.telefono,
      nombre_usuario: values.nombre_usuario,
      contrasena: values.contrasena,
    };

    this.loading = true;
    this.authService
      .registro(usuario)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: () => {
          this.authService.logout();
          this.messageService.add({
            severity: 'success',
            summary: 'Registro exitoso',
            detail: 'Usuario registrado correctamente, ya puedes iniciar sesión',
          });
          window.setTimeout(() => {
            void this.router.navigate(['/login']);
          }, 1500);
        },
        error: (error: unknown) => this.showRegistrationError(error),
      });
  }

  volverAlLogin(): void {
    void this.router.navigate(['/login']);
  }

  private showRegistrationError(error: unknown): void {
    if (error instanceof HttpErrorResponse && error.status === 409) {
      this.messageService.add({
        severity: 'error',
        summary: 'No se pudo registrar',
        detail:
          this.getApiDetail(error) ??
          'La identificación, el email o el nombre de usuario ya existen.',
      });
      return;
    }

    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo registrar el usuario. Inténtalo nuevamente.',
    });
  }

  private getApiDetail(error: HttpErrorResponse): string | null {
    const body: unknown = error.error;
    if (
      typeof body === 'object' &&
      body !== null &&
      'detail' in body &&
      typeof body.detail === 'string'
    ) {
      return body.detail;
    }
    return null;
  }
}
