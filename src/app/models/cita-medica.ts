import { Datacatalogo } from './datacatalogo';

export interface CitaUsuarioRef {
  idUsuario: number;
  nombreCompleto?: string;
  nombres?: string;
  apellidos?: string;
  dni?: string;
  correo?: string;
}

export interface CitaMedica {
  idCita: number;
  paciente?: CitaUsuarioRef;
  doctor?: CitaUsuarioRef;
  tipoCita?: Datacatalogo;
  estadoCita?: Datacatalogo;
  fechaCita?: string;
  horaCita?: string;
  motivoConsulta?: string;
  estado?: string;
}
