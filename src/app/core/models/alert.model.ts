/**
 * MODEL: Alert
 * Representa una alerta del sistema (GET /api/alerts y WS /ws/alerts)
 */

import { Direction, Quality } from "./prediction.model";

export type AlertType =
  | "RSI_OVERSOLD"
  | "RSI_OVERBOUGHT"
  | "PREDICTION_HIGH_CONFIDENCE"
  | "TREND_REVERSAL"
  | "VOLUME_SPIKE";

/**
 * Alerta individual
 */
export interface Alert {
  id?: string;
  timestamp: string;
  symbol?: string;
  type?: AlertType;
  message?: string;
  severity?: Quality;
  confidence?: number;
  direction?: Direction;
  data?: Record<string, any>;
}

/**
 * Respuesta de la API de alertas
 */
export interface AlertsResponse {
  alerts: Alert[];
  timestamp: string;
  total: number;
}
