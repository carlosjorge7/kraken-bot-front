# Kraken Market Monitor - Frontend

Cliente web Angular 18+ con Material Design para monitoreo y análisis de mercados cripto.

## 🚀 Features Completas

### ✅ Componentes Implementados

1. **Dashboard** (`/`)

   - Cards por símbolo con predicciones
   - Auto-refresh cada 30s
   - Enlaces a vista detallada de cada símbolo
   - Indicadores de dirección, confianza y calidad

2. **Predicciones** (`/predictions`)

   - Tabla completa con todas las predicciones
   - Filtros por quality y horizon
   - Detalles expandibles con scores técnicos
   - Ordenamiento por confianza

3. **Alertas** (`/alerts`)

   - Historial de alertas
   - Conexión WebSocket en tiempo real
   - Notificaciones para alertas HIGH
   - Filtrado de heartbeats del servidor

4. **Backtesting** (`/backtesting`)

   - Métricas de rendimiento (win rate, accuracy, sharpe ratio)
   - Resumen por símbolo
   - Análisis de confianza vs precisión
   - Información de drawdown

5. **Symbol Detail** (`/symbol/:symbol`)
   - Vista detallada de un símbolo específico
   - Precio actual y cambio 24h
   - Predicción con scores técnicos completos
   - Confirmación multi-timeframe
   - Estado del sistema

### 📡 APIs Integradas (10/10)

Todas las APIs del backend están integradas:

#### Status & Health

- ✅ `GET /api/health` - Health check del sistema
- ✅ `GET /api/markets` - Lista de mercados disponibles
- ✅ `GET /api/status` - Estado general
- ✅ `GET /api/status/{symbol}` - Estado por símbolo

#### Predicciones

- ✅ `GET /api/predictions` - Todas las predicciones
- ✅ `GET /api/predictions/{symbol}` - Predicción de un símbolo

#### Alertas

- ✅ `GET /api/alerts` - Historial de alertas
- ✅ `WS /ws/alerts` - WebSocket de alertas en tiempo real

#### Backtesting

- ✅ `GET /api/backtest/metrics` - Métricas de backtesting
- ✅ `GET /api/backtest/summary` - Resumen de backtesting

## 🏗️ Arquitectura

### Stack Tecnológico

- **Framework**: Angular 18+ (Standalone Components)
- **UI**: Angular Material (indigo-pink theme)
- **State**: Signals + RxJS
- **Routing**: Angular Router
- **HTTP**: HttpClient
- **WebSocket**: RxJS WebSocket

### Estructura de Carpetas

```
src/app/
├── core/
│   ├── models/           # TypeScript interfaces
│   │   ├── prediction.model.ts
│   │   ├── alert.model.ts
│   │   └── status.model.ts
│   └── services/         # Services compartidos
│       ├── api.service.ts       # REST API client
│       └── websocket.service.ts # WebSocket client
├── features/             # Feature modules
│   ├── dashboard/
│   ├── predictions/
│   ├── alerts/
│   ├── backtesting/
│   └── symbol-detail/
├── app.component.*       # Root component
└── app.routes.ts         # Routing configuration
```

### Servicios

#### ApiService

Cliente centralizado para todas las APIs REST:

- `getHealth()` - Sistema health
- `getMarkets()` - Mercados disponibles
- `getStatus()` - Estado general
- `getStatusBySymbol(symbol)` - Estado por símbolo
- `getPredictions()` - Todas las predicciones
- `getPredictionBySymbol(symbol)` - Predicción específica
- `getAlerts()` - Historial de alertas
- `getBacktestMetrics()` - Métricas
- `getBacktestSummary()` - Resumen

#### WebSocketService

Cliente WebSocket con:

- Auto-reconnect en caso de desconexión
- Observable stream de alertas
- Filtrado de mensajes heartbeat
- Signal de estado de conexión
- Prevención de duplicados

### Modelos de Datos

#### Prediction

```typescript
interface Prediction {
  symbol: string;
  direction?: "UP" | "DOWN" | "NEUTRAL";
  confidence: number;
  quality?: "LOW" | "MEDIUM" | "HIGH";
  horizon?: "1h" | "4h" | "1d" | "short" | "medium" | "long";
  reasons?: string[];
  technical_scores?: TechnicalScores;
  timestamp: string;
  confirmed?: boolean;
  confirmation?: Confirmation;
}
```

#### Alert

```typescript
interface Alert {
  id: string;
  symbol?: string;
  severity?: "LOW" | "MEDIUM" | "HIGH";
  type?: "PRICE" | "RSI" | "VOLUME" | "SYSTEM";
  message?: string;
  timestamp: string;
}
```

## 🎨 UI/UX

### Material Theme

- Primary: Indigo (#3f51b5)
- Accent: Pink (#e91e63)
- Warn: Red (#f44336)
- Prebuilt theme: `indigo-pink`

### Diseño Responsive

- Desktop: Grid layouts con múltiples columnas
- Tablet: Layouts adaptados
- Mobile: Single column, navegación optimizada

### Indicadores Visuales

- **Colores de dirección**:
  - Verde: UP
  - Rojo: DOWN
  - Gris: NEUTRAL
- **Quality badges**:
  - Verde: HIGH
  - Amarillo: MEDIUM
  - Rojo: LOW
- **Progress bars**: Nivel de confianza
- **Chips**: Metadata (quality, horizon, confirmed)

## 🔧 Configuración

### Environments

```typescript
// src/environments/environment.ts (development)
export const environment = {
  production: false,
  apiUrl: "http://localhost:8000",
  wsUrl: "ws://localhost:8000/ws/alerts",
};

// src/environments/environment.prod.ts (production)
export const environment = {
  production: true,
  apiUrl: "https://api.kraken-monitor.com",
  wsUrl: "wss://api.kraken-monitor.com/ws/alerts",
};
```

### Configuración TypeScript

- Strict mode habilitado
- Null safety checks
- No implicit any
- Standalone components (no NgModules)

## 📦 Scripts

```bash
# Desarrollo
npm start              # Inicia dev server en http://localhost:4200
npm run build          # Build de producción
npm run watch          # Build continuo

# Testing
npm test               # Unit tests (Karma)
npm run test:watch     # Tests en modo watch
npm run test:coverage  # Coverage report

# Linting
npm run lint           # ESLint
npm run lint:fix       # Auto-fix issues
```

## 🚀 Deployment

### Build de Producción

```bash
npm run build
# Output: dist/kraken-frontend/
```

### Optimizaciones

- Tree shaking automático
- Minificación de JS/CSS
- Source maps opcionales
- Lazy loading de rutas (si se implementa)

### Hosting Sugerido

- **Vercel**: Zero-config deployment
- **Netlify**: CI/CD integrado
- **AWS S3 + CloudFront**: Escalable
- **Firebase Hosting**: Rápido y simple

## 🔌 Integración con Backend

### Requisitos

- Backend FastAPI corriendo en puerto 8000
- WebSocket endpoint disponible en `/ws/alerts`
- CORS habilitado para `http://localhost:4200`

### Flujo de Datos

1. **Inicio**: App carga predicciones del dashboard
2. **Auto-refresh**: Cada 30s se actualiza el dashboard
3. **WebSocket**: Conexión permanente para alertas
4. **Navegación**: Carga de datos específicos al navegar

### Manejo de Errores

- Retry automático en requests HTTP (via RxJS)
- Auto-reconnect de WebSocket
- UI feedback en caso de error
- Logs en consola para debugging

## 🔐 Seguridad

- No almacena datos sensibles en localStorage
- Environment variables para URLs
- HTTPS en producción (configurado en environment.prod.ts)
- WebSocket seguro (WSS) en producción

## 📱 Progressive Web App (PWA)

Potencial para agregar:

- Service Worker para offline support
- Manifest.json para instalación
- Push notifications para alertas críticas
- Cache de predicciones recientes

## 🧪 Testing (TODO)

```bash
# Unit Tests
ng test

# E2E Tests
ng e2e
```

### Coverage Objetivo

- Services: 80%+
- Components: 70%+
- Models/Interfaces: 100%

## 🐛 Troubleshooting

### El frontend no conecta con el backend

1. Verifica que el backend esté corriendo: `http://localhost:8000/docs`
2. Revisa CORS en el backend
3. Confirma la URL en `environment.ts`

### WebSocket se desconecta constantemente

1. Verifica que el backend soporte WebSocket
2. Revisa el endpoint `/ws/alerts`
3. Chequea logs del backend

### Errores de compilación

1. `npm install` para actualizar dependencias
2. `rm -rf node_modules package-lock.json && npm install` (reinstalación completa)
3. Revisa versión de Node.js (recomendado: 18+)

## 📚 Documentación Adicional

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Detalles de arquitectura
- [INTEGRATION.md](./INTEGRATION.md) - Guía de integración con backend
- [Angular Docs](https://angular.io/docs) - Documentación oficial
- [Material Docs](https://material.angular.io/) - Componentes Material

## 🎯 Roadmap Futuro

### Features Planeadas

- [ ] Gráficos con Chart.js o D3.js
- [ ] Filtros avanzados en todas las vistas
- [ ] Configuración de refresh interval
- [ ] Dark mode
- [ ] Multi-idioma (i18n)
- [ ] Exportar datos a CSV/JSON
- [ ] Comparación de múltiples símbolos
- [ ] Alertas personalizadas por usuario

### Optimizaciones

- [ ] Virtual scrolling para tablas grandes
- [ ] Lazy loading de componentes
- [ ] Server-Side Rendering (SSR)
- [ ] Prerendering de rutas estáticas
- [ ] Cache HTTP con interceptors

---

**Versión**: 1.0.0  
**Última actualización**: 2024  
**Licencia**: MIT (o la que aplique)
