import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Categoria } from '../models/categoria';
import { Pais } from '../models/pais';
import { Datacatalogo } from '../models/datacatalogo';
import { CitaMedica } from '../models/cita-medica';
import { AppSettings } from '../app.settings';


@Injectable({
  providedIn: 'root',
})
export class UtilService {

  constructor(private http: HttpClient){}

  listaCategoriaProducto(): Observable<Categoria[]>{
    return this.http.get<Categoria[]>(AppSettings.API_ENDPOINT + '/util/listaCategoriaDeProducto')
  }

  listaPaises(): Observable<Pais[]>{
    return this.http.get<Pais[]>(AppSettings.API_ENDPOINT + '/util/listaPais')
  }

  listaTipoProveedor(): Observable<Datacatalogo[]>{
    return this.http.get<Datacatalogo[]>(AppSettings.API_ENDPOINT + '/util/listaTipoProveedor')
  }

  listaCitas(): Observable<CitaMedica[]>{
    return this.http.get<CitaMedica[]>(AppSettings.API_ENDPOINT + '/util/listaCitas')
  }

  listaTipoDeDiagnostico(): Observable<Datacatalogo[]>{
    return this.http.get<Datacatalogo[]>(AppSettings.API_ENDPOINT + '/util/listaTipoDeDiagnostico')
  }
}
