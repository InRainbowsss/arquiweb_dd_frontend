import { CitaMedica } from './cita-medica';
import { Datacatalogo } from './datacatalogo';

export interface AtencionMedica {
  idAtencion?: number;
  citaMedica: Pick<CitaMedica, 'idCita'> & Partial<CitaMedica>;
  tipoDiagnostico: Pick<Datacatalogo, 'idDataCatalogo'> & Partial<Datacatalogo>;
  sintomas?: string;
  diagnostico?: string;
  tratamiento?: string;
  peso?: number | null;
  presionArterial?: string;
  temperatura?: number | null;
  estado?: string;
}

export interface GraficoAtencion {
  etiqueta: string;
  cantidad: number;
}
