import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppSettings } from '../app.settings';
import { AtencionMedica, GraficoAtencion } from '../models/atencion-medica';

const baseUrl = AppSettings.API_ENDPOINT + '/atencionMedica';

@Injectable({
  providedIn: 'root',
})
export class AtencionMedicaService {
  constructor(private http: HttpClient) {}

  listar(): Observable<AtencionMedica[]> {
    return this.http.get<AtencionMedica[]>(baseUrl);
  }

  obtenerPorId(id: number): Observable<AtencionMedica> {
    return this.http.get<AtencionMedica>(`${baseUrl}/${id}`);
  }

  registrar(obj: AtencionMedica): Observable<AtencionMedica> {
    return this.http.post<AtencionMedica>(baseUrl, obj);
  }

  actualizar(obj: AtencionMedica): Observable<AtencionMedica> {
    return this.http.put<AtencionMedica>(baseUrl, obj);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${baseUrl}/${id}`);
  }

  consulta(diagnostico: string, idTipoDiagnostico: number): Observable<AtencionMedica[]> {
    const params = new HttpParams()
      .set('diagnostico', diagnostico)
      .set('idTipoDiagnostico', idTipoDiagnostico);
    return this.http.get<AtencionMedica[]>(`${baseUrl}/consulta`, { params });
  }

  graficoPorTipoDiagnostico(): Observable<GraficoAtencion[]> {
    return this.http.get<GraficoAtencion[]>(`${baseUrl}/grafico/tipoDiagnostico`);
  }

  graficoPorEstado(): Observable<GraficoAtencion[]> {
    return this.http.get<GraficoAtencion[]>(`${baseUrl}/grafico/estado`);
  }

  graficoPorDoctor(): Observable<GraficoAtencion[]> {
    return this.http.get<GraficoAtencion[]>(`${baseUrl}/grafico/doctor`);
  }
}
