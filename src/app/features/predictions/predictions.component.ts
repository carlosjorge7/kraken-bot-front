import { Component, OnInit, signal, computed } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { MatTableModule } from "@angular/material/table";
import { MatExpansionModule } from "@angular/material/expansion";
import { MatChipsModule } from "@angular/material/chips";
import { MatIconModule } from "@angular/material/icon";
import { MatSliderModule } from "@angular/material/slider";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatButtonModule } from "@angular/material/button";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatCardModule } from "@angular/material/card";
import { ApiService } from "../../core/services/api.service";
import {
  Prediction,
  Quality,
  Direction,
} from "../../core/models/prediction.model";

/**
 * PREDICTIONS COMPONENT
 *
 * Vista detallada de predicciones con:
 * - Tabla expandible (mat-table + mat-expansion-panel)
 * - Filtros por confidence (slider) y quality (checkboxes)
 * - Detalles completos: reasons, scores, confirmation
 *
 * NO calcula nada. Solo visualiza datos del backend.
 */
@Component({
  selector: "app-predictions",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatExpansionModule,
    MatChipsModule,
    MatIconModule,
    MatSliderModule,
    MatCheckboxModule,
    MatButtonModule,
    MatProgressBarModule,
    MatCardModule,
  ],
  templateUrl: "./predictions.component.html",
  styleUrl: "./predictions.component.scss",
})
export class PredictionsComponent implements OnInit {
  // Columns para mat-table
  readonly displayedColumns: string[] = [
    "symbol",
    "direction",
    "confidence",
    "quality",
    "horizon",
    "confirmed",
    "expand",
  ];

  // Signals para estado
  readonly predictions = signal<Prediction[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  // Filtros
  readonly minConfidence = signal<number>(0);
  readonly selectedQualities = signal<Set<Quality>>(
    new Set(["LOW", "MEDIUM", "HIGH"])
  );

  // Computed: predicciones filtradas
  readonly filteredPredictions = computed(() => {
    const preds = this.predictions();
    const minConf = this.minConfidence();
    const qualities = this.selectedQualities();

    return preds.filter((p) => {
      const meetsConfidence = p.confidence >= minConf;
      const meetsQuality = p.quality ? qualities.has(p.quality) : false;
      return meetsConfidence && meetsQuality;
    });
  });

  // Estado de expansión
  readonly expandedPrediction = signal<Prediction | null>(null);

  constructor(private readonly apiService: ApiService) {}

  ngOnInit(): void {
    this.loadPredictions();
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
        this.loading.set(false);
      },
      error: (err) => {
        console.error("Error al cargar predicciones:", err);
        this.error.set("Error al cargar predicciones");
        this.loading.set(false);
      },
    });
  }

  /**
   * Toggle expansión de fila
   */
  toggleExpand(prediction: Prediction): void {
    const current = this.expandedPrediction();
    this.expandedPrediction.set(current === prediction ? null : prediction);
  }

  /**
   * Check si una fila está expandida
   */
  isExpanded = (prediction: Prediction): boolean => {
    return this.expandedPrediction() === prediction;
  };

  /**
   * Toggle quality filter
   */
  toggleQuality(quality: Quality): void {
    const qualities = new Set(this.selectedQualities());
    if (qualities.has(quality)) {
      qualities.delete(quality);
    } else {
      qualities.add(quality);
    }
    this.selectedQualities.set(qualities);
  }

  /**
   * Check si una quality está seleccionada
   */
  isQualitySelected(quality: Quality): boolean {
    return this.selectedQualities().has(quality);
  }

  /**
   * Reset filtros
   */
  resetFilters(): void {
    this.minConfidence.set(0);
    this.selectedQualities.set(new Set(["LOW", "MEDIUM", "HIGH"]));
  }

  /**
   * Formatear confidence como porcentaje
   */
  formatConfidence(confidence: number): string {
    return `${(confidence * 100).toFixed(0)}%`;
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
   * Formatear timestamp
   */
  formatTime(timestamp: string): string {
    return new Date(timestamp).toLocaleString("es-ES");
  }
}
