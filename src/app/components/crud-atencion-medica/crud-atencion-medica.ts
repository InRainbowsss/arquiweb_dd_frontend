import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { finalize } from 'rxjs';
import Swal from 'sweetalert2';
import { MenuComponent } from '../../menu/menu.component';
import { AtencionMedica } from '../../models/atencion-medica';
import { Datacatalogo } from '../../models/datacatalogo';
import { AtencionMedicaService } from '../../services/atencion-medica-service';
import { UtilService } from '../../services/util-service';
import { CrudAtencionMedicaActualizar } from '../crud-atencion-medica-actualizar/crud-atencion-medica-actualizar';
import { CrudAtencionMedicaAgregar } from '../crud-atencion-medica-agregar/crud-atencion-medica-agregar';

interface FiltroAtencionFormControls {
  texto: FormControl<string>;
  tipoDiagnostico: FormControl<number>;
  estado: FormControl<string>;
}

@Component({
  selector: 'app-crud-atencion-medica',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatToolbarModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
    MatPaginatorModule,
    MatIconModule,
    MatSlideToggleModule,
    MatProgressBarModule,
    MatDialogModule,
    MenuComponent,
  ],
  templateUrl: './crud-atencion-medica.html',
  styleUrl: './crud-atencion-medica.css',
})
export class CrudAtencionMedica implements OnInit, AfterViewInit {
  private atencionService = inject(AtencionMedicaService);
  private utilService = inject(UtilService);
  private dialog = inject(MatDialog);

  forms!: FormGroup<FiltroAtencionFormControls>;
  cargando = signal(false);

  lstTiposDiagnostico = signal<Datacatalogo[]>([]);
  private allAtenciones: AtencionMedica[] = [];

  dataSource = new MatTableDataSource<AtencionMedica>([]);
  displayedColumns = [
    'idAtencion',
    'cita',
    'tipoDiagnostico',
    'sintomas',
    'diagnostico',
    'signosVitales',
    'estado',
    'acciones',
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit(): void {
    this.forms = new FormGroup<FiltroAtencionFormControls>({
      texto: new FormControl('', { nonNullable: true }),
      tipoDiagnostico: new FormControl(-1, { nonNullable: true }),
      estado: new FormControl('-1', { nonNullable: true }),
    });

    this.utilService.listaTipoDeDiagnostico().subscribe({
      next: (r) => this.lstTiposDiagnostico.set(r),
    });

    this.cargarAtenciones();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  cargarAtenciones(): void {
    this.cargando.set(true);
    this.atencionService
      .listar()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (data) => {
          this.allAtenciones = data;
          this.aplicarFiltro();
        },
        error: () => Swal.fire('Error', 'No se pudo listar las atenciones médicas.', 'error'),
      });
  }

  aplicarFiltro(): void {
    const { texto, tipoDiagnostico, estado } = this.forms.getRawValue();
    const q = texto.trim().toLowerCase();

    const filtrados = this.allAtenciones.filter((item) => {
      const coincideTexto =
        !q ||
        (item.diagnostico ?? '').toLowerCase().includes(q) ||
        (item.sintomas ?? '').toLowerCase().includes(q) ||
        (item.tratamiento ?? '').toLowerCase().includes(q) ||
        (item.citaMedica?.paciente?.nombreCompleto ?? '').toLowerCase().includes(q);

      const coincideTipo =
        tipoDiagnostico === -1 || item.tipoDiagnostico?.idDataCatalogo === tipoDiagnostico;

      const coincideEstado = estado === '-1' || item.estado === estado;

      return coincideTexto && coincideTipo && coincideEstado;
    });

    this.dataSource.data = filtrados;
    this.paginator?.firstPage();
  }

  limpiarFiltro(): void {
    this.forms.reset({ texto: '', tipoDiagnostico: -1, estado: '-1' });
    this.aplicarFiltro();
  }

  eliminar(obj: AtencionMedica): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Luego de eliminar no se podrá revertir',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, ¡elimina!',
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.atencionService.eliminar(obj.idAtencion ?? 0).subscribe({
        next: () => {
          this.cargarAtenciones();
          Swal.fire('Eliminación', 'Atención médica eliminada correctamente', 'success');
        },
        error: () => Swal.fire('Error', 'No se pudo eliminar la atención médica', 'error'),
      });
    });
  }

  updateEstado(obj: AtencionMedica): void {
    const copia: AtencionMedica = {
      idAtencion: obj.idAtencion,
      citaMedica: { idCita: obj.citaMedica.idCita },
      tipoDiagnostico: { idDataCatalogo: obj.tipoDiagnostico.idDataCatalogo },
      sintomas: obj.sintomas,
      diagnostico: obj.diagnostico,
      tratamiento: obj.tratamiento,
      peso: obj.peso,
      presionArterial: obj.presionArterial,
      temperatura: obj.temperatura,
      estado: obj.estado === '1' ? '0' : '1',
    };

    this.atencionService.actualizar(copia).subscribe({
      next: () => this.cargarAtenciones(),
      error: () => {
        Swal.fire('Error', 'No se pudo cambiar el estado', 'error');
        this.cargarAtenciones();
      },
    });
  }

  openDialogRegistrar(): void {
    this.dialog
      .open(CrudAtencionMedicaAgregar, { width: '760px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((result) => {
        if (result === 1) this.cargarAtenciones();
      });
  }

  openDialogActualizar(obj: AtencionMedica): void {
    this.dialog
      .open(CrudAtencionMedicaActualizar, { width: '760px', maxWidth: '95vw', data: obj })
      .afterClosed()
      .subscribe((result) => {
        if (result === 1) this.cargarAtenciones();
      });
  }
}
