import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { finalize } from 'rxjs';
import Swal from 'sweetalert2';
import { MenuComponent } from '../../menu/menu.component';
import { AtencionMedica } from '../../models/atencion-medica';
import { Datacatalogo } from '../../models/datacatalogo';
import { AtencionMedicaService } from '../../services/atencion-medica-service';
import { UtilService } from '../../services/util-service';

interface ConsultaAtencionFormControls {
  diagnostico: FormControl<string>;
  tipoDiagnostico: FormControl<number>;
}

@Component({
  selector: 'app-consulta-atencion-medica',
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
    MatSortModule,
    MatIconModule,
    MatProgressBarModule,
    MenuComponent,
  ],
  templateUrl: './consulta-atencion-medica.html',
  styleUrl: './consulta-atencion-medica.css',
})
export class ConsultaAtencionMedica implements OnInit, AfterViewInit {
  private atencionService = inject(AtencionMedicaService);
  private utilService = inject(UtilService);

  forms!: FormGroup<ConsultaAtencionFormControls>;
  cargando = signal(false);
  lstTiposDiagnostico = signal<Datacatalogo[]>([]);

  dataSource = new MatTableDataSource<AtencionMedica>([]);
  displayedColumns = [
    'idAtencion',
    'paciente',
    'fechaCita',
    'tipoDiagnostico',
    'diagnostico',
    'tratamiento',
    'estado',
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    this.forms = new FormGroup<ConsultaAtencionFormControls>({
      diagnostico: new FormControl('', { nonNullable: true }),
      tipoDiagnostico: new FormControl(-1, { nonNullable: true }),
    });

    this.utilService.listaTipoDeDiagnostico().subscribe({
      next: (r) => this.lstTiposDiagnostico.set(r),
    });

    this.dataSource.sortingDataAccessor = (item: AtencionMedica, column: string) => {
      switch (column) {
        case 'paciente':
          return (item.citaMedica?.paciente?.nombreCompleto ?? '').toLowerCase();
        case 'fechaCita':
          return item.citaMedica?.fechaCita ?? '';
        case 'tipoDiagnostico':
          return (item.tipoDiagnostico?.descripcion ?? '').toLowerCase();
        default:
          return ((item as unknown as Record<string, unknown>)[column] ?? '') as string | number;
      }
    };

    this.buscar();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  filtrar(): void {
    this.buscar();
  }

  limpiar(): void {
    this.forms.reset({ diagnostico: '', tipoDiagnostico: -1 });
    this.buscar();
  }

  private buscar(): void {
    const { diagnostico, tipoDiagnostico } = this.forms.getRawValue();
    this.cargando.set(true);
    this.atencionService
      .consulta(diagnostico, tipoDiagnostico)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (data) => {
          this.dataSource.data = data;
          this.paginator?.firstPage();
        },
        error: () => Swal.fire('Error', 'No se pudo consultar las atenciones médicas.', 'error'),
      });
  }
}
