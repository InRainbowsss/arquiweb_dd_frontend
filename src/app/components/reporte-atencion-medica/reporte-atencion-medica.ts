import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit, QueryList, ViewChildren, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { MenuComponent } from '../../menu/menu.component';
import { AtencionMedicaService } from '../../services/atencion-medica-service';

@Component({
  selector: 'app-reporte-atencion-medica',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, MatCardModule, BaseChartDirective, MenuComponent],
  templateUrl: './reporte-atencion-medica.html',
  styleUrls: ['./reporte-atencion-medica.css'],
})
export class ReporteAtencionMedica implements OnInit, AfterViewInit {
  private atencionService = inject(AtencionMedicaService);

  @ViewChildren(BaseChartDirective) charts!: QueryList<BaseChartDirective>;

  barTipoData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Atenciones por Tipo de Diagnóstico',
        backgroundColor: 'rgba(54, 162, 235, 0.7)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { position: 'top', labels: { font: { size: 13 } } },
      title: { display: true, text: 'Atenciones por Tipo de Diagnóstico', font: { size: 16, weight: 'bold' } },
    },
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 1 } },
    },
  };

  pieEstadoData: ChartConfiguration<'pie'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Atenciones por Estado',
        backgroundColor: ['rgba(75, 192, 192, 0.8)', 'rgba(255, 99, 132, 0.8)'],
        borderColor: ['rgba(75, 192, 192, 1)', 'rgba(255, 99, 132, 1)'],
        borderWidth: 2,
      },
    ],
  };

  pieOptions: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: true,
    aspectRatio: 1,
    plugins: {
      legend: { position: 'top', labels: { font: { size: 13 } } },
      title: { display: true, text: 'Distribución por Estado', font: { size: 16, weight: 'bold' } },
    },
  };

  barDoctorData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Atenciones por Doctor',
        backgroundColor: 'rgba(153, 102, 255, 0.7)',
        borderColor: 'rgba(153, 102, 255, 1)',
        borderWidth: 1,
      },
    ],
  };

  horizontalBarOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: true,
    indexAxis: 'y',
    plugins: {
      legend: { position: 'top', labels: { font: { size: 13 } } },
      title: { display: true, text: 'Atenciones por Doctor', font: { size: 16, weight: 'bold' } },
    },
    scales: {
      x: { beginAtZero: true, ticks: { stepSize: 1 } },
    },
  };

  ngOnInit(): void {
    this.cargarTipoDiagnostico();
    this.cargarEstado();
    this.cargarDoctor();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.updateCharts(), 500);
  }

  private updateCharts(): void {
    this.charts?.forEach((chart) => chart?.chart?.update());
  }

  private cargarTipoDiagnostico(): void {
    this.atencionService.graficoPorTipoDiagnostico().subscribe({
      next: (data) => {
        if (data?.length) {
          this.barTipoData.labels = data.map((item) => item.etiqueta);
          this.barTipoData.datasets[0].data = data.map((item) => item.cantidad);
          setTimeout(() => this.updateCharts(), 100);
        }
      },
    });
  }

  private cargarEstado(): void {
    this.atencionService.graficoPorEstado().subscribe({
      next: (data) => {
        if (data?.length) {
          this.pieEstadoData.labels = data.map((item) => item.etiqueta);
          this.pieEstadoData.datasets[0].data = data.map((item) => item.cantidad);
          setTimeout(() => this.updateCharts(), 100);
        }
      },
    });
  }

  private cargarDoctor(): void {
    this.atencionService.graficoPorDoctor().subscribe({
      next: (data) => {
        if (data?.length) {
          this.barDoctorData.labels = data.map((item) => item.etiqueta);
          this.barDoctorData.datasets[0].data = data.map((item) => item.cantidad);
          setTimeout(() => this.updateCharts(), 100);
        }
      },
    });
  }
}
