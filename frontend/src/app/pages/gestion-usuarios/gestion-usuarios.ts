import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  ElementRef,
  OnInit,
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
import { ConfirmationService, MessageService } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { finalize } from 'rxjs';

import {
  Cargo,
  Estado,
  Usuario,
  UsuarioCreate,
  UsuarioUpdate,
} from '../../models/usuario.model';
import { AuthService } from '../../services/auth.service';
import { UsuarioService } from '../../services/usuario.service';

const passwordPairValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const password = control.get('contrasena')?.value;
  const confirmation = control.get('confirmarContrasena')?.value;

  if (!password && !confirmation) {
    return null;
  }
  if (!password || !confirmation) {
    return { passwordConfirmationRequired: true };
  }
  return password === confirmation ? null : { passwordMismatch: true };
};

@Component({
  imports: [
    ButtonModule,
    CardModule,
    ConfirmDialogModule,
    DialogModule,
    InputTextModule,
    MessageModule,
    PasswordModule,
    ReactiveFormsModule,
    SelectModule,
    TableModule,
    TagModule,
    ToastModule,
    ToolbarModule,
    TooltipModule,
  ],
  providers: [ConfirmationService, MessageService],
  selector: 'app-gestion-usuarios',
  styleUrl: './gestion-usuarios.scss',
  templateUrl: './gestion-usuarios.html',
})
export class GestionUsuarios implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  @ViewChild('identificacionInput')
  private identificacionInput?: ElementRef<HTMLInputElement>;
  @ViewChild('nombreInput') private nombreInput?: ElementRef<HTMLInputElement>;

  readonly usuarioActual = this.authService.getUsuarioActual();
  readonly cargos: { label: Cargo; value: Cargo }[] = [
    { label: 'Doctor', value: 'Doctor' },
    { label: 'Especialista', value: 'Especialista' },
    { label: 'Administrativo', value: 'Administrativo' },
  ];
  readonly filasPorPagina = [5, 10, 20];

  readonly usuarioForm = this.formBuilder.group(
    {
      identificacion: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.pattern(/^\d{5,15}$/),
      ]),
      nombre: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.maxLength(80),
      ]),
      apellido: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.maxLength(80),
      ]),
      email: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.email,
        Validators.maxLength(120),
      ]),
      cargo: this.formBuilder.control<Cargo | null>(null, Validators.required),
      telefono: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.pattern(/^\d{7,15}$/),
      ]),
      nombre_usuario: this.formBuilder.nonNullable.control('', [
        Validators.required,
        Validators.minLength(4),
        Validators.maxLength(50),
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
    { validators: passwordPairValidator },
  );

  usuarios: Usuario[] = [];
  loadingTable = false;
  saving = false;
  dialogVisible = false;
  isEditing = false;
  selectedUsuario: Usuario | null = null;

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  get identificacionControl() {
    return this.usuarioForm.controls.identificacion;
  }

  get nombreControl() {
    return this.usuarioForm.controls.nombre;
  }

  get apellidoControl() {
    return this.usuarioForm.controls.apellido;
  }

  get emailControl() {
    return this.usuarioForm.controls.email;
  }

  get cargoControl() {
    return this.usuarioForm.controls.cargo;
  }

  get telefonoControl() {
    return this.usuarioForm.controls.telefono;
  }

  get nombreUsuarioControl() {
    return this.usuarioForm.controls.nombre_usuario;
  }

  get contrasenaControl() {
    return this.usuarioForm.controls.contrasena;
  }

  get confirmarContrasenaControl() {
    return this.usuarioForm.controls.confirmarContrasena;
  }

  cargarUsuarios(): void {
    this.loadingTable = true;
    this.usuarioService
      .listar()
      .pipe(finalize(() => (this.loadingTable = false)))
      .subscribe({
        next: (usuarios) => (this.usuarios = usuarios),
        error: (error: unknown) =>
          this.mostrarError(error, 'No se pudieron cargar los usuarios.'),
      });
  }

  cerrarSesion(): void {
    this.authService.logout();
    void this.router.navigate(['/login']);
  }

  abrirNuevoUsuario(): void {
    this.isEditing = false;
    this.selectedUsuario = null;
    this.configurarValidacionContrasena(true);
    this.identificacionControl.enable({ emitEvent: false });
    this.usuarioForm.reset({
      identificacion: '',
      nombre: '',
      apellido: '',
      email: '',
      cargo: null,
      telefono: '',
      nombre_usuario: '',
      contrasena: '',
      confirmarContrasena: '',
    });
    this.dialogVisible = true;
    this.enfocarCampo(this.identificacionInput);
  }

  abrirEdicion(usuario: Usuario): void {
    this.isEditing = true;
    this.selectedUsuario = usuario;
    this.configurarValidacionContrasena(false);
    this.usuarioForm.reset({
      identificacion: usuario.identificacion,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      cargo: usuario.cargo,
      telefono: usuario.telefono,
      nombre_usuario: usuario.nombre_usuario,
      contrasena: '',
      confirmarContrasena: '',
    });
    this.identificacionControl.disable({ emitEvent: false });
    this.dialogVisible = true;
    this.enfocarCampo(this.nombreInput);
  }

  guardarUsuario(): void {
    if (this.saving) {
      return;
    }

    if (this.usuarioForm.invalid) {
      this.usuarioForm.markAllAsTouched();
      return;
    }

    const values = this.usuarioForm.getRawValue();
    if (values.cargo === null) {
      this.cargoControl.markAsTouched();
      return;
    }

    this.saving = true;
    if (this.isEditing && this.selectedUsuario !== null) {
      const payload: UsuarioUpdate = {
        nombre: values.nombre,
        apellido: values.apellido,
        email: values.email,
        cargo: values.cargo,
        telefono: values.telefono,
        nombre_usuario: values.nombre_usuario,
      };
      if (values.contrasena) {
        payload.contrasena = values.contrasena;
      }

      this.usuarioService
        .actualizar(this.selectedUsuario.id, payload)
        .pipe(finalize(() => (this.saving = false)))
        .subscribe({
          next: (usuarioActualizado) => {
            this.usuarios = this.usuarios.map((usuario) =>
              usuario.id === usuarioActualizado.id
                ? usuarioActualizado
                : usuario,
            );
            this.dialogVisible = false;
            this.messageService.add({
              severity: 'success',
              summary: 'Usuario actualizado',
              detail: 'Los datos del usuario se actualizaron correctamente.',
            });
          },
          error: (error: unknown) =>
            this.mostrarError(error, 'No se pudo actualizar el usuario.'),
        });
      return;
    }

    const payload: UsuarioCreate = {
      identificacion: values.identificacion,
      nombre: values.nombre,
      apellido: values.apellido,
      email: values.email,
      cargo: values.cargo,
      telefono: values.telefono,
      nombre_usuario: values.nombre_usuario,
      contrasena: values.contrasena,
    };

    this.usuarioService
      .crear(payload)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (usuarioCreado) => {
          this.usuarios = [...this.usuarios, usuarioCreado];
          this.dialogVisible = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Usuario creado',
            detail: 'El usuario se creó correctamente.',
          });
        },
        error: (error: unknown) =>
          this.mostrarError(error, 'No se pudo crear el usuario.'),
      });
  }

  cambiarEstado(usuario: Usuario): void {
    const nuevoEstado: Estado =
      usuario.estado === 'Activado' ? 'Desactivado' : 'Activado';

    this.usuarioService.cambiarEstado(usuario.id, nuevoEstado).subscribe({
      next: (usuarioActualizado) => {
        this.usuarios = this.usuarios.map((actual) =>
          actual.id === usuarioActualizado.id ? usuarioActualizado : actual,
        );
        this.messageService.add({
          severity: 'success',
          summary: 'Estado actualizado',
          detail: `Usuario ${nuevoEstado.toLowerCase()} correctamente.`,
        });
      },
      error: (error: unknown) =>
        this.mostrarError(error, 'No se pudo cambiar el estado del usuario.'),
    });
  }

  confirmarEliminacion(usuario: Usuario): void {
    this.confirmationService.confirm({
      header: 'Confirmar eliminación',
      message: `¿Deseas eliminar al usuario ${usuario.nombre} ${usuario.apellido}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonProps: { severity: 'danger' },
      accept: () => this.eliminarUsuario(usuario),
    });
  }

  private eliminarUsuario(usuario: Usuario): void {
    this.usuarioService.eliminar(usuario.id).subscribe({
      next: () => {
        this.usuarios = this.usuarios.filter(
          (actual) => actual.id !== usuario.id,
        );
        this.messageService.add({
          severity: 'success',
          summary: 'Usuario eliminado',
          detail: 'El usuario se eliminó correctamente.',
        });
      },
      error: (error: unknown) =>
        this.mostrarError(error, 'No se pudo eliminar el usuario.'),
    });
  }

  private configurarValidacionContrasena(requerida: boolean): void {
    this.contrasenaControl.setValidators(
      requerida
        ? [Validators.required, Validators.minLength(8)]
        : [Validators.minLength(8)],
    );
    this.confirmarContrasenaControl.setValidators(
      requerida ? [Validators.required] : [],
    );
    this.contrasenaControl.updateValueAndValidity({ emitEvent: false });
    this.confirmarContrasenaControl.updateValueAndValidity({
      emitEvent: false,
    });
    this.usuarioForm.updateValueAndValidity({ emitEvent: false });
  }

  private enfocarCampo(campo?: ElementRef<HTMLInputElement>): void {
    setTimeout(() => campo?.nativeElement.focus({ preventScroll: true }), 0);
  }

  private mostrarError(error: unknown, fallback: string): void {
    const detail =
      error instanceof HttpErrorResponse ? this.obtenerDetalleApi(error) : null;
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: detail ?? fallback,
    });
  }

  private obtenerDetalleApi(error: HttpErrorResponse): string | null {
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
