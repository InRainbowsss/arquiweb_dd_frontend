import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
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

interface ActualizarAtencionFormControls {
  citaMedica: FormControl<number | null>;
  tipoDiagnostico: FormControl<number | null>;
  sintomas: FormControl<string>;
  diagnostico: FormControl<string>;
  tratamiento: FormControl<string>;
  peso: FormControl<number | null>;
  presionArterial: FormControl<string>;
  temperatura: FormControl<number | null>;
  estado: FormControl<string>;
}

@Component({
  selector: 'app-crud-atencion-medica-actualizar',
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
  templateUrl: './crud-atencion-medica-actualizar.html',
  styleUrl: './crud-atencion-medica-actualizar.css',
})
export class CrudAtencionMedicaActualizar implements OnInit {
  private utilService = inject(UtilService);
  private atencionService = inject(AtencionMedicaService);
  private dialogRef = inject(MatDialogRef<CrudAtencionMedicaActualizar>);
  data = inject<AtencionMedica>(MAT_DIALOG_DATA);

  lstCitas = signal<CitaMedica[]>([]);
  lstTiposDiagnostico = signal<Datacatalogo[]>([]);

  forms = new FormGroup<ActualizarAtencionFormControls>({
    citaMedica: new FormControl<number | null>(this.data?.citaMedica?.idCita ?? null, [Validators.required]),
    tipoDiagnostico: new FormControl<number | null>(this.data?.tipoDiagnostico?.idDataCatalogo ?? null, [Validators.required]),
    sintomas: new FormControl(this.data?.sintomas ?? '', { nonNullable: true }),
    diagnostico: new FormControl(this.data?.diagnostico ?? '', { nonNullable: true }),
    tratamiento: new FormControl(this.data?.tratamiento ?? '', { nonNullable: true }),
    peso: new FormControl<number | null>(this.data?.peso ?? null, [Validators.min(0), Validators.max(999.99)]),
    presionArterial: new FormControl(this.data?.presionArterial ?? '', { nonNullable: true, validators: [Validators.maxLength(20)] }),
    temperatura: new FormControl<number | null>(this.data?.temperatura ?? null, [Validators.min(0), Validators.max(99.99)]),
    estado: new FormControl(this.data?.estado ?? '1', { nonNullable: true, validators: [Validators.required] }),
  });

  ngOnInit(): void {
    this.utilService.listaCitas().subscribe({ next: (r) => this.lstCitas.set(r) });
    this.utilService.listaTipoDeDiagnostico().subscribe({ next: (r) => this.lstTiposDiagnostico.set(r) });
  }

  actualizar(): void {
    if (this.forms.invalid) {
      this.forms.markAllAsTouched();
      return;
    }

    const v = this.forms.getRawValue();
    const obj: AtencionMedica = {
      idAtencion: this.data.idAtencion,
      citaMedica: { idCita: v.citaMedica! },
      tipoDiagnostico: { idDataCatalogo: v.tipoDiagnostico! },
      sintomas: v.sintomas.trim() || undefined,
      diagnostico: v.diagnostico.trim() || undefined,
      tratamiento: v.tratamiento.trim() || undefined,
      peso: v.peso,
      presionArterial: v.presionArterial.trim() || undefined,
      temperatura: v.temperatura,
      estado: v.estado,
    };

    this.atencionService.actualizar(obj).subscribe({
      next: () => {
        Swal.fire('Éxito', 'Atención médica actualizada correctamente', 'success');
        this.dialogRef.close(1);
      },
      error: () => Swal.fire('Error', 'No se pudo actualizar la atención médica', 'error'),
    });
  }
}
