/**
 * MODEL: Prediction
 * Representa una predicción del backend (GET /api/predictions)
 */

export type Direction = "UP" | "DOWN" | "NEUTRAL";
export type Quality = "LOW" | "MEDIUM" | "HIGH";
export type Horizon = "1h" | "4h" | "1d" | "short" | "medium" | "long";

/**
 * Scores técnicos que justifican la predicción
 */
export interface TechnicalScores {
  rsi_score: number;
  trend_score?: number;
  momentum_score?: number;
  volume_score?: number;
  overall?: number;
}

/**
 * Confirmación multi-timeframe
 */
export interface Confirmation {
  timeframes: string[];
  agreement: number;
  confidence_boost: number;
}

/**
 * Predicción principal
 */
export interface Prediction {
  symbol: string;
  direction?: Direction;
  confidence: number;
  quality?: Quality;
  horizon?: Horizon;
  reasons?: string[];
  technical_scores?: TechnicalScores;
  timestamp: string;
  confirmed?: boolean;
  confirmation?: Confirmation;
  no_prediction?: boolean;
  no_prediction_reason?: string;
}

/**
 * Respuesta de la API de predicciones
 */
export interface PredictionsResponse {
  predictions: Prediction[];
  timestamp: string;
  total: number;
}
