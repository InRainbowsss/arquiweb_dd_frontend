import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import Swal from 'sweetalert2';
import { AtencionMedica } from '../../models/atencion-medica';
import { CitaMedica } from '../../models/cita-medica';
import { Datacatalogo } from '../../models/datacatalogo';
import { AtencionMedicaService } from '../../services/atencion-medica-service';
import { UtilService } from '../../services/util-service';

interface AgregarAtencionFormControls {
  citaMedica: FormControl<number | null>;
  tipoDiagnostico: FormControl<number | null>;
  sintomas: FormControl<string>;
  diagnostico: FormControl<string>;
  tratamiento: FormControl<string>;
  peso: FormControl<number | null>;
  presionArterial: FormControl<string>;
  temperatura: FormControl<number | null>;
}

@Component({
  selector: 'app-crud-atencion-medica-agregar',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatToolbarModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatDialogModule,
  ],
  templateUrl: './crud-atencion-medica-agregar.html',
  styleUrl: './crud-atencion-medica-agregar.css',
})
export class CrudAtencionMedicaAgregar implements OnInit {
  private utilService = inject(UtilService);
  private atencionService = inject(AtencionMedicaService);
  private dialogRef = inject(MatDialogRef<CrudAtencionMedicaAgregar>);

  lstCitas = signal<CitaMedica[]>([]);
  lstTiposDiagnostico = signal<Datacatalogo[]>([]);

  forms = new FormGroup<AgregarAtencionFormControls>({
    citaMedica: new FormControl<number | null>(null, [Validators.required]),
    tipoDiagnostico: new FormControl<number | null>(null, [Validators.required]),
    sintomas: new FormControl('', { nonNullable: true }),
    diagnostico: new FormControl('', { nonNullable: true }),
    tratamiento: new FormControl('', { nonNullable: true }),
    peso: new FormControl<number | null>(null, [Validators.min(0), Validators.max(999.99)]),
    presionArterial: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(20)] }),
    temperatura: new FormControl<number | null>(null, [Validators.min(0), Validators.max(99.99)]),
  });

  ngOnInit(): void {
    this.utilService.listaCitas().subscribe({ next: (r) => this.lstCitas.set(r) });
    this.utilService.listaTipoDeDiagnostico().subscribe({ next: (r) => this.lstTiposDiagnostico.set(r) });
  }

  registrar(): void {
    if (this.forms.invalid) {
      this.forms.markAllAsTouched();
      return;
    }

    const v = this.forms.getRawValue();
    const obj: AtencionMedica = {
      citaMedica: { idCita: v.citaMedica! },
      tipoDiagnostico: { idDataCatalogo: v.tipoDiagnostico! },
      sintomas: v.sintomas.trim() || undefined,
      diagnostico: v.diagnostico.trim() || undefined,
      tratamiento: v.tratamiento.trim() || undefined,
      peso: v.peso,
      presionArterial: v.presionArterial.trim() || undefined,
      temperatura: v.temperatura,
      estado: '1',
    };

    this.atencionService.registrar(obj).subscribe({
      next: () => {
        Swal.fire('Éxito', 'Atención médica registrada correctamente', 'success');
        this.dialogRef.close(1);
      },
      error: () => Swal.fire('Error', 'No se pudo registrar la atención médica', 'error'),
    });
  }
}
