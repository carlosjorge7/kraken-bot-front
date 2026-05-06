import { Component, OnInit, OnDestroy, signal, computed } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterLink } from "@angular/router";
import { MatCardModule } from "@angular/material/card";
import { MatChipsModule } from "@angular/material/chips";
import { MatIconModule } from "@angular/material/icon";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatButtonModule } from "@angular/material/button";
import { interval, Subscription } from "rxjs";
import { switchMap, startWith } from "rxjs/operators";
import { ApiService } from "../../core/services/api.service";
import {
  Prediction,
  Direction,
  Quality,
} from "../../core/models/prediction.model";

/**
 * DASHBOARD COMPONENT
 *
 * Panel principal que muestra cards por símbolo con:
 * - Precio actual
 * - RSI y estado
 * - Dirección predicha
 * - Confidence y Quality
 * - Horizon y timestamp
 *
 * Auto-refresh cada 30 segundos.
 */
@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatProgressBarModule,
    MatButtonModule,
  ],
  templateUrl: "./dashboard.component.html",
  styleUrl: "./dashboard.component.scss",
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Signals para estado reactivo
  readonly predictions = signal<Prediction[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly lastUpdate = signal<Date | null>(null);

  // Computed: predictions agrupadas por símbolo
  readonly predictionsBySymbol = computed(() => {
    const preds = this.predictions();
    const grouped = new Map<string, Prediction>();

    // Filtrar solo predicciones con datos válidos
    const validPreds = preds.filter(
      (p) => p.symbol && p.confidence !== undefined
    );

    validPreds.forEach((p) => {
      if (
        !grouped.has(p.symbol) ||
        p.confidence > (grouped.get(p.symbol)?.confidence ?? 0)
      ) {
        grouped.set(p.symbol, p);
      }
    });

    return Array.from(grouped.values());
  });

  private refreshSubscription?: Subscription;

  constructor(private readonly apiService: ApiService) {}

  ngOnInit(): void {
    this.loadPredictions();
    this.startAutoRefresh();
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }

  /**
   * Cargar predicciones desde la API
   */
  loadPredictions(): void {
    this.loading.set(true);
    this.error.set(null);

    this.apiService.getPredictions().subscribe({
      next: (response) => {
        this.predictions.set(response.predictions);
        this.lastUpdate.set(new Date());
        this.loading.set(false);
      },
      error: (err) => {
        console.error("Error al cargar predicciones:", err);
        this.error.set("Error al cargar datos del servidor");
        this.loading.set(false);
      },
    });
  }

  /**
   * Auto-refresh cada 30 segundos
   */
  private startAutoRefresh(): void {
    this.refreshSubscription = interval(30000)
      .pipe(
        startWith(0),
        switchMap(() => this.apiService.getPredictions())
      )
      .subscribe({
        next: (response) => {
          this.predictions.set(response.predictions);
          this.lastUpdate.set(new Date());
        },
        error: (err) => {
          console.error("Error en auto-refresh:", err);
        },
      });
  }

  /**
   * Obtener clase CSS según la dirección
   */
  getDirectionClass(direction?: Direction): string {
    if (!direction) return "direction-neutral";
    return `direction-${direction.toLowerCase()}`;
  }

  /**
   * Obtener icono según la dirección
   */
  getDirectionIcon(direction?: Direction): string {
    if (!direction) return "remove";
    switch (direction) {
      case "UP":
        return "trending_up";
      case "DOWN":
        return "trending_down";
      case "NEUTRAL":
      default:
        return "remove";
    }
  }

  /**
   * Obtener clase CSS según la calidad
   */
  getQualityClass(quality?: Quality): string {
    if (!quality) return "quality-low";
    return `quality-${quality.toLowerCase()}`;
  }

  /**
   * Formatear timestamp a hora legible
   */
  formatTime(timestamp: string): string {
    return new Date(timestamp).toLocaleTimeString("es-ES");
  }

  /**
   * Formatear confidence como porcentaje
   */
  formatConfidence(confidence: number): string {
    return `${(confidence * 100).toFixed(0)}%`;
  }

  /**
   * Obtener color de la barra de progreso
   */
  getProgressColor(confidence: number): string {
    if (confidence >= 0.7) return "primary";
    if (confidence >= 0.5) return "accent";
    return "warn";
  }
}
