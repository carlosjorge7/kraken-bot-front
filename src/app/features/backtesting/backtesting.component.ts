import { Component, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MatCardModule } from "@angular/material/card";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";
import { MatTableModule } from "@angular/material/table";
import { ApiService } from "../../core/services/api.service";

/**
 * BACKTESTING COMPONENT
 *
 * Muestra métricas y resumen del backtesting del sistema de predicciones.
 * Consume las APIs:
 * - GET /api/backtest/metrics
 * - GET /api/backtest/summary
 */
@Component({
  selector: "app-backtesting",
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatProgressBarModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
  ],
  templateUrl: "./backtesting.component.html",
  styleUrl: "./backtesting.component.scss",
})
export class BacktestingComponent implements OnInit {
  // Signals para estado
  readonly metrics = signal<any>(null);
  readonly summary = signal<any>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  constructor(private readonly apiService: ApiService) {}

  ngOnInit(): void {
    this.loadData();
  }

  /**
   * Cargar métricas y resumen de backtesting
   */
  loadData(): void {
    this.loading.set(true);
    this.error.set(null);

    // Cargar métricas
    this.apiService.getBacktestMetrics().subscribe({
      next: (data) => {
        this.metrics.set(data);
      },
      error: (err) => {
        console.error("Error al cargar métricas:", err);
        this.error.set("Error al cargar métricas de backtesting");
      },
    });

    // Cargar resumen
    this.apiService.getBacktestSummary().subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error("Error al cargar resumen:", err);
        this.error.set("Error al cargar resumen de backtesting");
        this.loading.set(false);
      },
    });
  }

  /**
   * Formatear porcentaje
   */
  formatPercent(value: number): string {
    return `${(value * 100).toFixed(2)}%`;
  }

  /**
   * Obtener clase CSS según el valor
   */
  getValueClass(value: number, threshold: number = 0.5): string {
    return value >= threshold ? "positive" : "negative";
  }
}
