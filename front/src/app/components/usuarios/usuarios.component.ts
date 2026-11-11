import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UsuariosService, Usuario, UsuarioCrear } from '../../services/usuarios.service';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-usuarios',
  imports: [FormsModule],
  templateUrl: './usuarios.component.html',
})
export class UsuariosComponent {
  srv = inject(UsuariosService);
  i18n = inject(I18nService);

  modalAbierto = false;
  editandoId: number | null = null;
  confirmarEliminar: number | null = null;
  busqueda = '';

  errorMsg = '';
  successMsg = '';

  form: UsuarioCrear = {
    nombre: '',
    cedula: '',
    usuario: '',
    contrasena: '',
    role: 'usuario',
  };

  get usuariosFiltrados(): Usuario[] {
    const b = this.busqueda.toLowerCase();
    return this.srv.usuarios().filter(u =>
      !b || u.nombre.toLowerCase().includes(b) || u.cedula.includes(b) || u.usuario.toLowerCase().includes(b)
    );
  }

  constructor() {
    this.srv.cargarUsuarios().subscribe({
      error: (e) => this.errorMsg = e.error?.message || 'Error al cargar usuarios',
    });
  }

  abrirModal(usuario?: Usuario) {
    this.errorMsg = '';
    this.successMsg = '';
    if (usuario) {
      this.editandoId = usuario.id;
      this.form = {
        nombre: usuario.nombre,
        cedula: usuario.cedula,
        usuario: usuario.usuario,
        contrasena: '',
        role: usuario.role,
      };
    } else {
      this.editandoId = null;
      this.form = { nombre: '', cedula: '', usuario: '', contrasena: '', role: 'usuario' };
    }
    this.modalAbierto = true;
  }

  cerrarModal() {
    this.modalAbierto = false;
    this.editandoId = null;
    this.errorMsg = '';
    this.successMsg = '';
  }

  guardar() {
    this.errorMsg = '';
    if (!this.form.nombre || !this.form.cedula || !this.form.usuario) {
      this.errorMsg = 'Nombre, cédula y usuario son obligatorios';
      return;
    }
    if (this.editandoId === null && !this.form.contrasena) {
      this.errorMsg = 'La contraseña es obligatoria al crear un usuario';
      return;
    }
    if (this.form.contrasena && this.form.contrasena.length < 6) {
      this.errorMsg = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    if (this.editandoId !== null) {
      const data: Partial<UsuarioCrear> = {
        nombre: this.form.nombre,
        cedula: this.form.cedula,
        usuario: this.form.usuario,
        role: this.form.role,
      };
      if (this.form.contrasena) data.contrasena = this.form.contrasena;
      this.srv.actualizarUsuario(this.editandoId, data).subscribe({
        next: () => this.cerrarModal(),
        error: (e) => this.errorMsg = e.error?.message || 'Error al actualizar usuario',
      });
    } else {
      this.srv.crearUsuario(this.form).subscribe({
        next: () => this.cerrarModal(),
        error: (e) => this.errorMsg = e.error?.message || 'Error al crear usuario',
      });
    }
  }

  confirmarEliminarUsuario(id: number) {
    this.confirmarEliminar = id;
  }

  ejecutarEliminar() {
    if (this.confirmarEliminar !== null) {
      this.srv.eliminarUsuario(this.confirmarEliminar).subscribe({
        next: () => this.confirmarEliminar = null,
        error: (e) => {
          this.errorMsg = e.error?.message || 'Error al eliminar usuario';
          this.confirmarEliminar = null;
        },
      });
    }
  }

  cancelarEliminar() {
    this.confirmarEliminar = null;
  }
}
