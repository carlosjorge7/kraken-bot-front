import { Component, OnInit, OnDestroy, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MatTableModule } from "@angular/material/table";
import { MatChipsModule } from "@angular/material/chips";
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { MatBadgeModule } from "@angular/material/badge";
import { Subscription } from "rxjs";
import { ApiService } from "../../core/services/api.service";
import { WebSocketService } from "../../core/services/websocket.service";
import { Alert, AlertType } from "../../core/models/alert.model";
import { Quality, Direction } from "../../core/models/prediction.model";

/**
 * ALERTS COMPONENT
 *
 * Muestra alertas del sistema:
 * - Historial completo (GET /api/alerts)
 * - Alertas en tiempo real por WebSocket (WS /ws/alerts)
 * - Toast/Snackbar solo para HIGH quality
 * - Tabla ordenada por más recientes
 *
 * NO decide cuándo alertar. Solo visualiza lo que envía el backend.
 */
@Component({
  selector: "app-alerts",
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatChipsModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatBadgeModule,
  ],
  templateUrl: "./alerts.component.html",
  styleUrl: "./alerts.component.scss",
})
export class AlertsComponent implements OnInit, OnDestroy {
  // Columns para mat-table
  readonly displayedColumns: string[] = [
    "timestamp",
    "symbol",
    "type",
    "severity",
    "confidence",
    "message",
  ];

  // Signals para estado
  readonly alerts = signal<Alert[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly wsConnected = this.wsService.connected;
  readonly newAlertsCount = signal<number>(0);

  private wsSubscription?: Subscription;

  constructor(
    private readonly apiService: ApiService,
    private readonly wsService: WebSocketService,
    private readonly snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadAlerts();
    this.connectWebSocket();
  }

  ngOnDestroy(): void {
    this.wsSubscription?.unsubscribe();
    this.wsService.disconnect();
  }

  /**
   * Cargar historial de alertas desde la API
   */
  loadAlerts(): void {
    this.loading.set(true);
    this.error.set(null);

    this.apiService.getAlerts(100).subscribe({
      next: (response) => {
        this.alerts.set(this.sortAlertsByTimestamp(response.alerts));
        this.loading.set(false);
        this.newAlertsCount.set(0);
      },
      error: (err) => {
        console.error("Error al cargar alertas:", err);
        this.error.set("Error al cargar alertas");
        this.loading.set(false);
      },
    });
  }

  /**
   * Conectar WebSocket para alertas en tiempo real
   */
  private connectWebSocket(): void {
    this.wsService.connect();

    this.wsSubscription = this.wsService.alerts$.subscribe({
      next: (alert) => {
        console.log("Nueva alerta recibida:", alert);

        // Ignorar heartbeats u otros mensajes sin severity
        if (!alert.severity || (alert as any).type === "heartbeat") {
          console.log("Heartbeat o mensaje sin severity ignorado");
          return;
        }

        // Agregar al inicio de la lista
        const currentAlerts = this.alerts();
        this.alerts.set([alert, ...currentAlerts]);

        // Incrementar contador
        this.newAlertsCount.update((count) => count + 1);

        // Mostrar snackbar solo para HIGH quality
        if (alert.severity === "HIGH") {
          this.showHighAlertNotification(alert);
        }
      },
      error: (err) => {
        console.error("Error en WebSocket alerts:", err);
      },
    });
  }

  /**
   * Mostrar notificación para alertas HIGH
   */
  private showHighAlertNotification(alert: Alert): void {
    const message = `🚨 ${alert.symbol} - ${alert.message}`;

    this.snackBar.open(message, "Ver", {
      duration: 10000,
      horizontalPosition: "end",
      verticalPosition: "top",
      panelClass: ["high-alert-snackbar"],
    });
  }

  /**
   * Ordenar alertas por timestamp (más recientes primero)
   */
  private sortAlertsByTimestamp(alerts: Alert[]): Alert[] {
    return [...alerts].sort((a, b) => {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
  }

  /**
   * Limpiar contador de nuevas alertas
   */
  clearNewAlertsCount(): void {
    this.newAlertsCount.set(0);
  }

  /**
   * Formatear timestamp
   */
  formatTimestamp(timestamp: string): string {
    return new Date(timestamp).toLocaleString("es-ES");
  }

  /**
   * Obtener clase CSS según severity
   */
  getSeverityClass(severity?: Quality): string {
    if (!severity) return "severity-low";
    return `severity-${severity.toLowerCase()}`;
  }

  /**
   * Obtener clase CSS según el tipo de alerta
   */
  getAlertTypeClass(type?: AlertType): string {
    if (!type) return "alert-type-unknown";
    return `alert-type-${type.toLowerCase().replace(/_/g, "-")}`;
  }

  /**
   * Obtener icono según el tipo de alerta
   */
  getAlertIcon(type?: AlertType): string {
    if (!type) return "notifications";
    switch (type) {
      case "RSI_OVERSOLD":
        return "trending_down";
      case "RSI_OVERBOUGHT":
        return "trending_up";
      case "PREDICTION_HIGH_CONFIDENCE":
        return "auto_awesome";
      case "TREND_REVERSAL":
        return "swap_vert";
      case "VOLUME_SPIKE":
        return "show_chart";
      default:
        return "notifications";
    }
  }

  /**
   * Formatear tipo de alerta para display
   */
  formatAlertType(type?: AlertType): string {
    if (!type) return "N/A";
    return type.replace(/_/g, " ");
  }

  /**
   * Formatear confidence como porcentaje
   */
  formatConfidence(confidence?: number): string {
    if (confidence === undefined) return "N/A";
    return `${(confidence * 100).toFixed(0)}%`;
  }

  /**
   * Obtener clase CSS según la dirección
   */
  getDirectionClass(direction?: Direction): string {
    if (!direction) return "";
    return `direction-${direction.toLowerCase()}`;
  }
}
