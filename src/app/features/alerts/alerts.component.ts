import { Component, OnInit, OnDestroy, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { MatTableModule } from "@angular/material/table";
import { MatChipsModule } from "@angular/material/chips";
import { MatIconModule } from "@angular/material/icon";
import { MatButtonModule } from "@angular/material/button";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { MatBadgeModule } from "@angular/material/badge";
import { BreakpointObserver } from "@angular/cdk/layout";
import { Subscription } from "rxjs";
import { ApiService } from "../../core/services/api.service";
import { WebSocketService } from "../../core/services/websocket.service";
import { Alert, AlertType } from "../../core/models/alert.model";
import { Quality, Direction } from "../../core/models/prediction.model";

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
  private readonly DESKTOP_COLUMNS = [
    "timestamp", "symbol", "type", "severity", "confidence", "message",
  ];
  private readonly MOBILE_COLUMNS = ["symbol", "type", "severity", "message"];

  displayedColumns: string[] = [...this.DESKTOP_COLUMNS];

  readonly alerts = signal<Alert[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly wsConnected = this.wsService.connected;
  readonly newAlertsCount = signal<number>(0);

  private wsSubscription?: Subscription;
  private bpSubscription?: Subscription;

  constructor(
    private readonly apiService: ApiService,
    private readonly wsService: WebSocketService,
    private readonly snackBar: MatSnackBar,
    private readonly breakpointObserver: BreakpointObserver
  ) {}

  ngOnInit(): void {
    this.loadAlerts();
    this.connectWebSocket();
    this.bpSubscription = this.breakpointObserver
      .observe(["(max-width: 768px)"])
      .subscribe((result) => {
        this.displayedColumns = result.matches
          ? [...this.MOBILE_COLUMNS]
          : [...this.DESKTOP_COLUMNS];
      });
  }

  ngOnDestroy(): void {
    this.wsSubscription?.unsubscribe();
    this.bpSubscription?.unsubscribe();
    this.wsService.disconnect();
  }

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

  private connectWebSocket(): void {
    this.wsService.connect();

    this.wsSubscription = this.wsService.alerts$.subscribe({
      next: (alert) => {
        if (!alert.severity || (alert as any).type === "heartbeat") return;

        const currentAlerts = this.alerts();
        this.alerts.set([alert, ...currentAlerts]);
        this.newAlertsCount.update((count) => count + 1);

        if (alert.severity === "HIGH") {
          this.showHighAlertNotification(alert);
        }
      },
      error: (err) => {
        console.error("Error en WebSocket alerts:", err);
      },
    });
  }

  private showHighAlertNotification(alert: Alert): void {
    const message = `🚨 ${alert.symbol} - ${alert.message}`;
    this.snackBar.open(message, "Ver", {
      duration: 10000,
      horizontalPosition: "end",
      verticalPosition: "top",
      panelClass: ["high-alert-snackbar"],
    });
  }

  private sortAlertsByTimestamp(alerts: Alert[]): Alert[] {
    return [...alerts].sort((a, b) => {
      return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });
  }

  clearNewAlertsCount(): void {
    this.newAlertsCount.set(0);
  }

  formatTimestamp(timestamp: string): string {
    return new Date(timestamp).toLocaleString("es-ES");
  }

  getSeverityClass(severity?: Quality): string {
    if (!severity) return "severity-low";
    return `severity-${severity.toLowerCase()}`;
  }

  getAlertTypeClass(type?: AlertType): string {
    if (!type) return "alert-type-unknown";
    return `alert-type-${type.toLowerCase().replace(/_/g, "-")}`;
  }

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

  formatAlertType(type?: AlertType): string {
    if (!type) return "N/A";
    return type.replace(/_/g, " ");
  }

  formatConfidence(confidence?: number): string {
    if (confidence === undefined) return "N/A";
    return `${(confidence * 100).toFixed(0)}%`;
  }

  getDirectionClass(direction?: Direction): string {
    if (!direction) return "";
    return `direction-${direction.toLowerCase()}`;
  }
}
