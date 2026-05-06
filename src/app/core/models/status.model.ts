/**
 * MODEL: Status
 * Representa el estado general del sistema (GET /api/status)
 */
export interface BotStatus {
  status: string;
  timestamp: string;
  symbols: string[];
}

/**
 * MODEL: RSI Status
 * Estado del RSI para un símbolo
 */
export interface RSIStatus {
  value: number;
  signal: "OVERSOLD" | "OVERBOUGHT" | "NEUTRAL";
  period: number;
}

/**
 * MODEL: Market Data
 * Datos de mercado por símbolo
 */
export interface MarketData {
  symbol: string;
  last_price: number;
  rsi: RSIStatus;
  timestamp: string;
}
