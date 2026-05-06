import { Component, OnInit, OnDestroy, signal, computed } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, Router } from "@angular/router";
import { MatCardModule } from "@angular/material/card";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";
import { MatChipsModule } from "@angular/material/chips";
import { MatDividerModule } from "@angular/material/divider";
import { ApiService } from "../../core/services/api.service";
import { Prediction } from "../../core/models/prediction.model";
import { interval, Subscription } from "rxjs";

/**
 * SYMBOL DETAIL COMPONENT
 *
 * Vista detallada de un símbolo específico.
 * Consume las APIs:
 * - GET /api/status/{symbol}
 * - GET /api/predictions/{symbol}
 */
@Component({
  selector: "app-symbol-detail",
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatProgressBarModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatDividerModule,
  ],
  templateUrl: "./symbol-detail.component.html",
  styleUrl: "./symbol-detail.component.scss",
})
export class SymbolDetailComponent implements OnInit, OnDestroy {
  // Signals
  readonly symbol = signal<string>("");
  readonly status = signal<any>(null);
  readonly prediction = signal<Prediction | null>(null);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  // Computed signals
  readonly currentPrice = computed(() => this.status()?.current_price || 0);
  readonly priceChange = computed(() => this.status()?.price_change_24h || 0);
  readonly isPricePositive = computed(() => this.priceChange() > 0);

  private autoRefreshSubscription?: Subscription;

  constructor(
    private readonly apiService: ApiService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    // Obtener símbolo de la ruta
    this.route.params.subscribe((params) => {
      const symbol = params["symbol"];
      if (symbol) {
        this.symbol.set(symbol);
        this.loadData();
        this.startAutoRefresh();
      }
    });
  }

  ngOnDestroy(): void {
    this.stopAutoRefresh();
  }

  /**
   * Cargar datos del símbolo
   */
  loadData(): void {
    if (!this.symbol()) return;

    this.loading.set(true);
    this.error.set(null);

    const symbol = this.symbol();

    // Cargar status
    this.apiService.getStatusBySymbol(symbol).subscribe({
      next: (data) => {
        this.status.set(data);
      },
      error: (err) => {
        console.error(`Error al cargar status de ${symbol}:`, err);
        this.error.set(`Error al cargar datos de ${symbol}`);
      },
    });

    // Cargar predicción
    this.apiService.getPredictionBySymbol(symbol).subscribe({
      next: (data) => {
        this.prediction.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error(`Error al cargar predicción de ${symbol}:`, err);
        this.error.set(`Error al cargar predicción de ${symbol}`);
        this.loading.set(false);
      },
    });
  }

  /**
   * Auto-refresh cada 30 segundos
   */
  private startAutoRefresh(): void {
    this.autoRefreshSubscription = interval(30000).subscribe(() => {
      this.loadData();
    });
  }

  private stopAutoRefresh(): void {
    this.autoRefreshSubscription?.unsubscribe();
  }

  /**
   * Volver al dashboard
   */
  goBack(): void {
    this.router.navigate(["/"]);
  }

  /**
   * Obtener clase CSS según la dirección
   */
  getDirectionClass(direction?: string): string {
    if (!direction) return "neutral";
    return direction.toLowerCase();
  }

  /**
   * Obtener icono según la dirección
   */
  getDirectionIcon(direction?: string): string {
    if (!direction) return "remove";

    const dir = direction.toLowerCase();
    if (dir === "up") return "trending_up";
    if (dir === "down") return "trending_down";
    return "remove";
  }

  /**
   * Obtener clase CSS según la calidad
   */
  getQualityClass(quality?: string): string {
    if (!quality) return "";

    const q = quality.toLowerCase();
    if (q === "excellent" || q === "good") return "high-quality";
    if (q === "fair") return "medium-quality";
    return "low-quality";
  }

  /**
   * Formatear precio
   */
  formatPrice(price: number): string {
    return price.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  /**
   * Formatear porcentaje
   */
  formatPercent(value: number): string {
    const sign = value > 0 ? "+" : "";
    return `${sign}${value.toFixed(2)}%`;
  }
}
