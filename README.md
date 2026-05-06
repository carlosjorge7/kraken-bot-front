# Kraken Market Monitor - Frontend

Frontend Angular moderno para el sistema de monitoreo y predicción de mercados crypto.

## 🎯 Características

- **Dashboard**: Vista principal con cards por símbolo mostrando estado del mercado
- **Predicciones**: Tabla expandible con filtros por confidence y quality
- **Alertas**: Historial de alertas + notificaciones en tiempo real vía WebSocket
- **Tiempo Real**: WebSocket para alertas HIGH quality
- **Responsive**: Diseño adaptativo para desktop y mobile

## 🛠️ Stack Tecnológico

- **Angular 18+** (Standalone Components)
- **Angular Material** (UI Components)
- **TypeScript** (Strict Mode)
- **RxJS** (Reactive Programming)
- **Signals** (Estado Reactivo)
- **SCSS** (Estilos)

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Configurar backend URL (opcional)
# Editar src/environments/environment.development.ts
# apiUrl: 'http://localhost:8000'
# wsUrl: 'ws://localhost:8000'
```

## 🚀 Ejecución

```bash
# Desarrollo
npm start
# La app estará en http://localhost:4200

# Build de producción
npm run build
```

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── core/
│   │   ├── models/          # TypeScript interfaces
│   │   │   ├── status.model.ts
│   │   │   ├── prediction.model.ts
│   │   │   └── alert.model.ts
│   │   └── services/        # Servicios HTTP y WebSocket
│   │       ├── api.service.ts
│   │       └── websocket.service.ts
│   ├── features/            # Componentes de funcionalidad
│   │   ├── dashboard/
│   │   ├── predictions/
│   │   └── alerts/
│   ├── app.component.ts     # Componente raíz
│   ├── app.routes.ts        # Rutas
│   └── app.config.ts        # Configuración
├── environments/            # Configuración de entornos
├── styles.scss             # Estilos globales + tema Material
└── main.ts                 # Bootstrap
```

## 🔌 API Backend (FastAPI)

El frontend consume los siguientes endpoints:

### REST API

- `GET /api/status` - Estado del sistema
- `GET /api/predictions` - Predicciones actuales
- `GET /api/predictions?min_confidence=0.6` - Predicciones filtradas
- `GET /api/alerts` - Historial de alertas

### WebSocket

- `WS /ws/alerts` - Alertas en tiempo real (solo HIGH quality)

## 🎨 Componentes Principales

### 1️⃣ Dashboard Component

- Cards por símbolo (BTC/USD, ETH/USD, etc.)
- Precio, RSI, Dirección predicha
- Confidence, Quality, Horizon
- Auto-refresh cada 30 segundos

### 2️⃣ Predictions Component

- Tabla expandible con todas las predicciones
- Filtros por:
  - Confianza mínima (slider 0-100%)
  - Quality (HIGH/MEDIUM/LOW checkboxes)
- Detalles expandibles:
  - Razones de la predicción
  - Scores técnicos
  - Confirmación multi-timeframe

### 3️⃣ Alerts Component

- Historial completo de alertas
- Conexión WebSocket en tiempo real
- Snackbar/Toast para alertas HIGH
- Tabla ordenada por más recientes

## 🎯 Servicios

### ApiService

Servicio para llamadas REST al backend:

```typescript
getPredictions(minConfidence?, quality?): Observable<PredictionsResponse>
getAlerts(limit?): Observable<AlertsResponse>
getStatus(): Observable<BotStatus>
```

### WebSocketService

Servicio para conexión WebSocket:

```typescript
connect(): void                    // Conectar al WS
disconnect(): void                 // Desconectar
alerts$: Observable<Alert>         // Stream de alertas
connected: Signal<boolean>         // Estado de conexión
```

## 🎨 Diseño y UX

### Colores Semánticos

- **UP** → Verde (#4caf50)
- **DOWN** → Rojo (#f44336)
- **NEUTRAL** → Gris (#9e9e9e)
- **HIGH Quality** → Verde fuerte
- **MEDIUM Quality** → Naranja
- **LOW Quality** → Gris

### Icons Material

- `trending_up` → Dirección UP
- `trending_down` → Dirección DOWN
- `remove` → Dirección NEUTRAL
- `notifications` → Alertas
- `analytics` → Predicciones

## 📝 Modelos TypeScript

### Prediction

```typescript
interface Prediction {
  symbol: string;
  direction: "UP" | "DOWN" | "NEUTRAL";
  confidence: number;
  quality: "LOW" | "MEDIUM" | "HIGH";
  horizon: string;
  reasons: string[];
  technical_scores: TechnicalScores;
  confirmed?: boolean;
  confirmation?: Confirmation;
  no_prediction?: boolean;
}
```

### Alert

```typescript
interface Alert {
  timestamp: string;
  symbol: string;
  type: AlertType;
  message: string;
  severity: Quality;
  confidence?: number;
  direction?: Direction;
}
```

## 🔧 Configuración

### Environment Variables

Editar `src/environments/environment.development.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: "http://localhost:8000",
  wsUrl: "ws://localhost:8000",
};
```

## 🚨 Reglas Importantes

1. **NO calcular nada**: El frontend solo visualiza datos del backend
2. **Backend = fuente de verdad**: Todas las decisiones vienen del backend
3. **Tipado estricto**: Todos los modelos están tipados
4. **Manejo de errores**: Loading states y error messages
5. **Responsive first**: Mobile y desktop

## 📄 Licencia

Proyecto privado - Kraken Market Monitor

## 🤝 Contribuir

Este es un cliente frontend para el backend FastAPI de Kraken.
Para contribuir, asegúrate de:

- Mantener tipado estricto
- Seguir la arquitectura de standalone components
- No calcular ni predecir nada en el frontend
- Documentar cambios importantes
