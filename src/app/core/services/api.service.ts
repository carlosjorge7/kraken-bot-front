import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import { BotStatus } from "../models/status.model";
import { PredictionsResponse } from "../models/prediction.model";
import { AlertsResponse } from "../models/alert.model";

/**
 * API Service
 *
 * Servicio centralizado para todas las llamadas REST al backend FastAPI.
 *
 * ENDPOINTS COMPLETOS:
 * - GET /api/health → Health check
 * - GET /api/markets → Lista de mercados
 * - GET /api/status → Estado del sistema
 * - GET /api/status/{symbol} → Estado de un símbolo
 * - GET /api/predictions → Predicciones actuales
 * - GET /api/predictions/{symbol} → Predicción de un símbolo
 * - GET /api/alerts → Historial de alertas
 * - GET /api/backtest/metrics → Métricas de backtesting
 * - GET /api/backtest/summary → Resumen de backtesting
 *
 * NOTA: Este servicio NO calcula ni decide nada.
 * Solo consume los datos del backend como única fuente de verdad.
 */
@Injectable({
  providedIn: "root",
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  /**
   * Health check del sistema
   */
  getHealth(): Observable<{ status: string; timestamp: string }> {
    return this.http.get<{ status: string; timestamp: string }>(
      `${this.baseUrl}/api/health`
    );
  }

  /**
   * Obtener lista de mercados disponibles
   */
  getMarkets(): Observable<{ markets: string[] }> {
    return this.http.get<{ markets: string[] }>(`${this.baseUrl}/api/markets`);
  }

  /**
   * Obtener estado general del sistema
   */
  getStatus(): Observable<BotStatus> {
    return this.http.get<BotStatus>(`${this.baseUrl}/api/status`);
  }

  /**
   * Obtener estado de un símbolo específico
   */
  getStatusBySymbol(symbol: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/status/${symbol}`);
  }

  /**
   * Obtener predicciones actuales
   *
   * @param minConfidence - Confianza mínima (0.0 a 1.0)
   * @param quality - Filtro por calidad ('LOW', 'MEDIUM', 'HIGH')
   */
  getPredictions(
    minConfidence?: number,
    quality?: string[]
  ): Observable<PredictionsResponse> {
    let params = new HttpParams();

    if (minConfidence !== undefined) {
      params = params.set("min_confidence", minConfidence.toString());
    }

    if (quality && quality.length > 0) {
      // Si el backend soporta múltiples quality, ajustar según la API
      params = params.set("quality", quality.join(","));
    }

    return this.http.get<PredictionsResponse>(
      `${this.baseUrl}/api/predictions`,
      { params }
    );
  }

  /**
   * Obtener predicción de un símbolo específico
   */
  getPredictionBySymbol(symbol: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/predictions/${symbol}`);
  }

  /**
   * Obtener historial de alertas
   *
   * @param limit - Número máximo de alertas a devolver
   */
  getAlerts(limit?: number): Observable<AlertsResponse> {
    let params = new HttpParams();

    if (limit !== undefined) {
      params = params.set("limit", limit.toString());
    }

    return this.http.get<AlertsResponse>(`${this.baseUrl}/api/alerts`, {
      params,
    });
  }

  /**
   * Obtener métricas de backtesting
   */
  getBacktestMetrics(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/backtest/metrics`);
  }

  /**
   * Obtener resumen de backtesting
   */
  getBacktestSummary(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/backtest/summary`);
  }
}
