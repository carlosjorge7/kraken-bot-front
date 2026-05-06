import { Component, OnInit, OnDestroy, signal, computed } from "@angular/core";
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
import { BreakpointObserver } from "@angular/cdk/layout";
import { Subscription } from "rxjs";
import { ApiService } from "../../core/services/api.service";
import {
  Prediction,
  Quality,
  Direction,
} from "../../core/models/prediction.model";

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
export class PredictionsComponent implements OnInit, OnDestroy {
  private readonly DESKTOP_COLUMNS = [
    "symbol", "direction", "confidence", "quality", "horizon", "confirmed", "expand",
  ];
  private readonly MOBILE_COLUMNS = ["symbol", "direction", "confidence", "expand"];

  displayedColumns: string[] = [...this.DESKTOP_COLUMNS];

  readonly predictions = signal<Prediction[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly minConfidence = signal<number>(0);
  readonly selectedQualities = signal<Set<Quality>>(
    new Set(["LOW", "MEDIUM", "HIGH"])
  );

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

  readonly expandedPrediction = signal<Prediction | null>(null);

  private bpSubscription?: Subscription;

  constructor(
    private readonly apiService: ApiService,
    private readonly breakpointObserver: BreakpointObserver
  ) {}

  ngOnInit(): void {
    this.loadPredictions();
    this.bpSubscription = this.breakpointObserver
      .observe(["(max-width: 768px)"])
      .subscribe((result) => {
        this.displayedColumns = result.matches
          ? [...this.MOBILE_COLUMNS]
          : [...this.DESKTOP_COLUMNS];
      });
  }

  ngOnDestroy(): void {
    this.bpSubscription?.unsubscribe();
  }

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

  toggleExpand(prediction: Prediction): void {
    const current = this.expandedPrediction();
    this.expandedPrediction.set(current === prediction ? null : prediction);
  }

  isExpanded = (prediction: Prediction): boolean => {
    return this.expandedPrediction() === prediction;
  };

  toggleQuality(quality: Quality): void {
    const qualities = new Set(this.selectedQualities());
    if (qualities.has(quality)) {
      qualities.delete(quality);
    } else {
      qualities.add(quality);
    }
    this.selectedQualities.set(qualities);
  }

  isQualitySelected(quality: Quality): boolean {
    return this.selectedQualities().has(quality);
  }

  resetFilters(): void {
    this.minConfidence.set(0);
    this.selectedQualities.set(new Set(["LOW", "MEDIUM", "HIGH"]));
  }

  formatConfidence(confidence: number): string {
    return `${(confidence * 100).toFixed(0)}%`;
  }

  getDirectionClass(direction?: Direction): string {
    if (!direction) return "direction-neutral";
    return `direction-${direction.toLowerCase()}`;
  }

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

  getQualityClass(quality?: Quality): string {
    if (!quality) return "quality-low";
    return `quality-${quality.toLowerCase()}`;
  }

  formatTime(timestamp: string): string {
    return new Date(timestamp).toLocaleString("es-ES");
  }
}
