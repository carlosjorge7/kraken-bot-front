import { Injectable, signal } from "@angular/core";
import { Subject, Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import { Alert } from "../models/alert.model";

/**
 * WebSocket Service
 *
 * Gestiona la conexión WebSocket para recibir alertas en tiempo real.
 *
 * ENDPOINT: WS /ws/alerts
 *
 * El backend envía solo alertas HIGH quality.
 * Este servicio:
 * - Mantiene la conexión abierta
 * - Emite nuevas alertas mediante Observable
 * - Gestiona reconexión automática
 * - Previene duplicados (por ID)
 *
 * USO:
 * - Llamar connect() al iniciar la app
 * - Suscribirse a alerts$ para recibir nuevas alertas
 * - Llamar disconnect() al destruir la app
 */
@Injectable({
  providedIn: "root",
})
export class WebSocketService {
  private ws?: WebSocket;
  private alertsSubject = new Subject<Alert>();
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;
  private readonly reconnectDelay = 3000; // 3 segundos

  // Signal para estado de conexión
  readonly connected = signal<boolean>(false);

  // Observable público para suscripciones
  readonly alerts$: Observable<Alert> = this.alertsSubject.asObservable();

  // Set para prevenir duplicados (almacena IDs de alertas ya recibidas)
  private readonly receivedAlertIds = new Set<string>();

  /**
   * Conectar al WebSocket
   */
  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log("[WebSocket] Ya conectado");
      return;
    }

    const wsUrl = `${environment.wsUrl}/ws/alerts`;
    console.log(`[WebSocket] Conectando a ${wsUrl}...`);

    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log("[WebSocket] Conectado ✓");
      this.connected.set(true);
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event) => {
      try {
        const alert: Alert = JSON.parse(event.data);

        // Prevenir duplicados si la alerta tiene ID
        if (alert.id && this.receivedAlertIds.has(alert.id)) {
          console.log(`[WebSocket] Alerta duplicada ignorada: ${alert.id}`);
          return;
        }

        // Registrar alerta recibida
        if (alert.id) {
          this.receivedAlertIds.add(alert.id);
        }

        console.log("[WebSocket] Nueva alerta:", alert);
        this.alertsSubject.next(alert);
      } catch (error) {
        console.error("[WebSocket] Error al parsear mensaje:", error);
      }
    };

    this.ws.onerror = (error) => {
      console.error("[WebSocket] Error:", error);
      this.connected.set(false);
    };

    this.ws.onclose = () => {
      console.log("[WebSocket] Desconectado");
      this.connected.set(false);
      this.attemptReconnect();
    };
  }

  /**
   * Intentar reconexión automática
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error("[WebSocket] Máximo de intentos de reconexión alcanzado");
      return;
    }

    this.reconnectAttempts++;
    console.log(
      `[WebSocket] Reintentando conexión (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`
    );

    setTimeout(() => {
      this.connect();
    }, this.reconnectDelay);
  }

  /**
   * Desconectar WebSocket
   */
  disconnect(): void {
    if (this.ws) {
      console.log("[WebSocket] Cerrando conexión...");
      this.ws.close();
      this.ws = undefined;
      this.connected.set(false);
    }
  }

  /**
   * Limpiar historial de alertas recibidas
   */
  clearReceivedAlerts(): void {
    this.receivedAlertIds.clear();
  }
}
