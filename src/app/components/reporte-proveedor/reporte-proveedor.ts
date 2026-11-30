import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, HostListener, OnInit, QueryList, ViewChildren } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { MenuComponent } from '../../menu/menu.component';
import { ProveedorService } from '../../services/proveedor-service';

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
  selector: 'app-reporte-proveedor',
  standalone: true,
  imports: [CommonModule, MatToolbarModule, BaseChartDirective, MenuComponent, MatCardModule],
  templateUrl: './reporte-proveedor.html',
  styleUrls: ['./reporte-proveedor.css'],
})
export class ReporteProveedor implements OnInit, AfterViewInit {
  @ViewChildren(BaseChartDirective) charts!: QueryList<BaseChartDirective>;

  hasPaisData = false;
  hasEstadoData = false;
  hasMesData = false;
  hasTipoData = false;

  totalProveedores = 0;
  porcentajeActivos = 0;
  totalPaises = 0;
  totalTipos = 0;

  constructor(private service: ProveedorService) {}

  ngOnInit(): void {
    this.cargarPais();
    this.cargarEstado();
    this.cargarMes();
    this.cargarTipo();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.updateCharts(), 500);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.updateCharts();
  }

  updateCharts(): void {
    this.charts?.forEach((chart) => chart?.chart?.update());
  }

  // GRÁFICO 1: BARRAS - PROVEEDORES POR PAÍS
  barPaisData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Proveedores',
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

  // GRÁFICO 2: DOUGHNUT - PROVEEDORES POR ESTADO
  pieEstadoData: ChartConfiguration<'doughnut'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Proveedores',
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

  // GRÁFICO 3: LINE - PROVEEDORES POR MES
  lineMesData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Registros por Mes',
        backgroundColor: 'rgba(14, 165, 233, 0.14)',
        borderColor: '#0ea5e9',
        borderWidth: 3,
        pointBackgroundColor: '#0ea5e9',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        fill: true,
        tension: 0.38,
      },
    ],
  };

  lineOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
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

  // GRÁFICO 4: BARRA HORIZONTAL - PROVEEDORES POR TIPO
  barTipoData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Proveedores',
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

  cargarPais(): void {
    this.service.cantidadPorPais().subscribe({
      next: (data) => {
        if (data?.length) {
          this.barPaisData.labels = data.map((item) => item.pais);
          this.barPaisData.datasets[0].data = data.map((item) => item.cantidad);
          this.totalPaises = data.length;
          this.hasPaisData = true;
        }
        setTimeout(() => this.updateCharts(), 100);
      },
      error: (error) => console.error('Error al cargar datos por país:', error),
    });
  }

  cargarEstado(): void {
    this.service.cantidadPorEstado().subscribe({
      next: (data) => {
        if (data?.length) {
          this.pieEstadoData.labels = data.map((item) => item.estado);
          this.pieEstadoData.datasets[0].data = data.map((item) => item.cantidad);
          this.totalProveedores = data.reduce((acc, item) => acc + (Number(item.cantidad) || 0), 0);
          const activos = data
            .filter((item) => item.estado?.toLowerCase().includes('activ'))
            .reduce((acc, item) => acc + (Number(item.cantidad) || 0), 0);
          this.porcentajeActivos = this.totalProveedores > 0 ? Math.round((activos / this.totalProveedores) * 100) : 0;
          this.hasEstadoData = true;
        }
        setTimeout(() => this.updateCharts(), 100);
      },
      error: (error) => console.error('Error al cargar datos por estado:', error),
    });
  }

  cargarMes(): void {
    this.service.cantidadPorMes().subscribe({
      next: (data) => {
        if (data?.length) {
          this.lineMesData.labels = data.map((item) => item.mes);
          this.lineMesData.datasets[0].data = data.map((item) => item.cantidad);
          this.hasMesData = true;
        }
        setTimeout(() => this.updateCharts(), 100);
      },
      error: (error) => console.error('Error al cargar datos por mes:', error),
    });
  }

  cargarTipo(): void {
    this.service.cantidadPorTipo().subscribe({
      next: (data) => {
        if (data?.length) {
          this.barTipoData.labels = data.map((item) => item.tipo);
          this.barTipoData.datasets[0].data = data.map((item) => item.cantidad);
          this.totalTipos = data.length;
          this.hasTipoData = true;
        }
        setTimeout(() => this.updateCharts(), 100);
      },
      error: (error) => console.error('Error al cargar datos por tipo:', error),
    });
  }
}
