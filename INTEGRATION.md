# GUÍA DE INTEGRACIÓN CON BACKEND

Esta guía explica cómo conectar el frontend Angular con el backend FastAPI.

## 🔌 Endpoints del Backend

### REST API

#### 1. Status del Sistema

```
GET /api/status
Response: {
  "status": "running",
  "timestamp": "2025-12-27T10:30:00Z",
  "symbols": ["BTC/USD", "ETH/USD"]
}
```

#### 2. Predicciones

```
GET /api/predictions
GET /api/predictions?min_confidence=0.6

Response: {
  "predictions": [
    {
      "symbol": "BTC/USD",
      "direction": "UP",
      "confidence": 0.75,
      "quality": "HIGH",
      "horizon": "4h",
      "reasons": [
        "RSI showing oversold conditions",
        "Price above key support level"
      ],
      "technical_scores": {
        "rsi_score": 0.8,
        "trend_score": 0.7,
        "overall": 0.75
      },
      "confirmed": true,
      "confirmation": {
        "timeframes": ["1h", "4h"],
        "agreement": 0.85,
        "confidence_boost": 0.1
      },
      "timestamp": "2025-12-27T10:30:00Z"
    }
  ],
  "timestamp": "2025-12-27T10:30:00Z",
  "total": 1
}
```

#### 3. Alertas

```
GET /api/alerts
GET /api/alerts?limit=50

Response: {
  "alerts": [
    {
      "id": "alert-123",
      "timestamp": "2025-12-27T10:30:00Z",
      "symbol": "BTC/USD",
      "type": "PREDICTION_HIGH_CONFIDENCE",
      "message": "High confidence UP prediction detected",
      "severity": "HIGH",
      "confidence": 0.85,
      "direction": "UP",
      "data": {}
    }
  ],
  "timestamp": "2025-12-27T10:30:00Z",
  "total": 1
}
```

### WebSocket

#### Alertas en Tiempo Real

```
WS /ws/alerts

El backend envía mensajes cuando detecta alertas HIGH:

{
  "id": "alert-456",
  "timestamp": "2025-12-27T10:35:00Z",
  "symbol": "ETH/USD",
  "type": "RSI_OVERBOUGHT",
  "message": "RSI above 70 - overbought condition",
  "severity": "HIGH",
  "confidence": 0.9,
  "direction": "DOWN"
}
```

## ⚙️ Configuración del Backend

### 1. CORS

El backend debe permitir requests desde el frontend:

```python
# backend/app/main.py
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 2. WebSocket Endpoint

Asegúrate de que el backend tenga el endpoint WebSocket:

```python
# backend/app/api/websocket.py
@app.websocket("/ws/alerts")
async def websocket_alerts(websocket: WebSocket):
    await websocket.accept()
    # Enviar solo alertas HIGH
    # ...
```

## 🚀 Iniciar Backend

### Opción 1: uvicorn directo

```bash
cd kraken-bot/backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Opción 2: Script de inicio

```bash
cd kraken-bot/backend
python start_observer.py
```

Verifica que el backend esté corriendo en:

- REST API: http://localhost:8000
- Docs: http://localhost:8000/docs
- WebSocket: ws://localhost:8000/ws/alerts

## 🔧 Configuración del Frontend

### 1. URLs del Backend

Edita `src/environments/environment.development.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: "http://localhost:8000", // REST API
  wsUrl: "ws://localhost:8000", // WebSocket
};
```

### 2. Para Producción

Edita `src/environments/environment.ts`:

```typescript
export const environment = {
  production: true,
  apiUrl: "https://api.tudominio.com",
  wsUrl: "wss://api.tudominio.com", // WSS (seguro)
};
```

## 🧪 Probar la Conexión

### 1. Verificar Backend

```bash
# REST API
curl http://localhost:8000/api/status

# Debería devolver:
# {"status":"running","timestamp":"...","symbols":[...]}
```

### 2. Iniciar Frontend

```bash
cd kraken-frontend
npm start
```

### 3. Verificar en el Navegador

1. Abre http://localhost:4200
2. Abre DevTools (F12) → Console
3. Deberías ver:
   ```
   [WebSocket] Conectando a ws://localhost:8000/ws/alerts...
   [WebSocket] Conectado ✓
   ```

## 🐛 Troubleshooting

### Error: CORS

```
Access to XMLHttpRequest has been blocked by CORS policy
```

**Solución**: Verifica que el backend tenga CORS configurado correctamente.

### Error: WebSocket no conecta

```
[WebSocket] Error: WebSocket connection failed
```

**Soluciones**:

1. Verifica que el backend esté corriendo
2. Verifica que el endpoint `/ws/alerts` exista
3. Comprueba la URL en `environment.ts`

### Error: 404 en endpoints

```
GET http://localhost:8000/api/predictions 404
```

**Soluciones**:

1. Verifica que las rutas en el backend coincidan
2. Comprueba la `apiUrl` en `environment.ts`
3. Revisa la documentación en http://localhost:8000/docs

### Backend no arranca

```
Address already in use
```

**Solución**: Otro proceso está usando el puerto 8000

```bash
# Encontrar el proceso
lsof -i :8000

# Matar el proceso
kill -9 <PID>
```

## 📊 Flujo Completo de Datos

```
┌─────────────────┐
│   FastAPI       │
│   Backend       │
│  (Puerto 8000)  │
└────────┬────────┘
         │
         │ HTTP REST
         ├────────────────┐
         │                │
         ▼                ▼
    GET /api/status  GET /api/predictions
         │                │
         │                │
         ▼                ▼
┌─────────────────────────────┐
│   Angular Frontend          │
│   ApiService                │
│   (Puerto 4200)             │
└─────────────────────────────┘
         ▲
         │ WebSocket
         │
    WS /ws/alerts
         │
         │ (Push de alertas HIGH)
         │
┌────────┴────────┐
│  WebSocketService│
└─────────────────┘
```

## ✅ Checklist de Integración

- [ ] Backend corriendo en puerto 8000
- [ ] CORS configurado en backend
- [ ] WebSocket endpoint `/ws/alerts` activo
- [ ] Frontend configurado con URLs correctas
- [ ] `npm install` ejecutado
- [ ] `npm start` ejecutado
- [ ] Browser abierto en http://localhost:4200
- [ ] DevTools sin errores de CORS
- [ ] WebSocket conectado (ver console)
- [ ] Dashboard muestra datos

## 🎯 Validación Final

Una vez que todo esté corriendo:

1. **Dashboard**: Deberías ver cards con datos de BTC/USD, ETH/USD
2. **Predictions**: Tabla con predicciones actuales
3. **Alerts**: Historial de alertas + badge de conexión WebSocket
4. **WebSocket**: Status chip en verde "WebSocket Conectado"

Si el backend genera una alerta HIGH, deberías ver:

- Snackbar rojo en la esquina superior derecha
- Nueva fila en la tabla de alertas
- Badge con contador en el botón "Actualizar"

## 📞 Soporte

Si tienes problemas:

1. Revisa los logs del backend
2. Revisa la consola del navegador (F12)
3. Verifica que ambos servicios estén corriendo
4. Comprueba las URLs en `environment.ts`
