import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit, QueryList, ViewChildren, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { MenuComponent } from '../../menu/menu.component';
import { AtencionMedicaService } from '../../services/atencion-medica-service';

const PALETTE = [
  '#0ea5e9',
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#f43f5e',
  '#8b5cf6',
  '#06b6d4',
  '#ec4899',
];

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

  totalAtenciones = 0;
  totalTipos = 0;
  totalDoctores = 0;
  porcentajeActivas = 0;

  barTipoData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Atenciones',
        backgroundColor: PALETTE,
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.62,
      },
    ],
  };

  barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        padding: 12,
        cornerRadius: 10,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#475569', font: { size: 12 } },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: '#f1f5f9' },
        ticks: { stepSize: 1, color: '#64748b', font: { size: 12 } },
      },
    },
  };

  pieEstadoData: ChartConfiguration<'doughnut'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Atenciones',
        backgroundColor: ['#10b981', '#f43f5e', '#f59e0b', '#6366f1'],
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverOffset: 8,
      },
    ],
  };

  pieOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '62%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 18,
          color: '#334155',
          font: { size: 13, weight: 500 },
        },
      },
      title: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 12,
        cornerRadius: 10,
      },
    },
  };

  barDoctorData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Atenciones',
        backgroundColor: 'rgba(99, 102, 241, 0.85)',
        hoverBackgroundColor: '#4f46e5',
        borderRadius: 8,
        borderSkipped: false,
        barPercentage: 0.62,
      },
    ],
  };

  horizontalBarOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 12,
        cornerRadius: 10,
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: '#f1f5f9' },
        ticks: { stepSize: 1, color: '#64748b', font: { size: 12 } },
      },
      y: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#334155', font: { size: 12, weight: 500 } },
      },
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
          this.totalTipos = data.length;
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
          this.totalAtenciones = data.reduce((acc, item) => acc + (Number(item.cantidad) || 0), 0);
          const activas = data
            .filter((item) => item.etiqueta?.toLowerCase().includes('activ'))
            .reduce((acc, item) => acc + (Number(item.cantidad) || 0), 0);
          this.porcentajeActivas = this.totalAtenciones > 0 ? Math.round((activas / this.totalAtenciones) * 100) : 0;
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
          this.totalDoctores = data.length;
          setTimeout(() => this.updateCharts(), 100);
        }
      },
    });
  }
}
