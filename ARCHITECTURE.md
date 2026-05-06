# ARQUITECTURA DEL FRONTEND

## 🏗️ Decisiones de Arquitectura

### 1. Standalone Components (Angular 18+)

- **Por qué**: Elimina la necesidad de NgModules, simplifica el código
- **Ventaja**: Cada componente declara sus propias dependencias
- **Import directo**: Menos boilerplate, más explícito

### 2. Signals para Estado Local

- **Por qué**: Nueva API reactiva de Angular más eficiente que RxJS para estado local
- **Ventaja**: Mejor rendimiento, sintaxis más simple
- **Uso**: `signal()`, `computed()` para estado derivado

### 3. RxJS Solo Donde Es Necesario

- **HTTP**: Observable para llamadas REST (HttpClient)
- **WebSocket**: Subject para stream de eventos
- **Evitar**: Over-engineering con RxJS cuando Signals es suficiente

### 4. Servicios Desacoplados

- **ApiService**: Solo REST, sin lógica de negocio
- **WebSocketService**: Solo manejo de conexión, sin decisiones
- **Separación clara**: Cada servicio una responsabilidad

### 5. Sin Lógica de Negocio en Frontend

- **Backend = Fuente de Verdad**: Todo cálculo viene del backend
- **Frontend = Visualización**: Solo presenta datos
- **No predicciones**: No se calculan métricas ni se decide nada

## 📊 Flujo de Datos

```
Backend FastAPI
     ↓
  REST API → ApiService → Component (Signal)
     ↓
  WebSocket → WebSocketService → Component (Observable → Signal)
     ↓
   Template (HTML)
```

## 🎯 Patrón de Componentes

Todos los componentes feature siguen el mismo patrón:

```typescript
@Component({
  standalone: true,
  // ...
})
export class XxxComponent {
  // 1. Signals para estado
  readonly data = signal<T[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  // 2. Computed para datos derivados
  readonly filteredData = computed(() => {
    // Lógica de filtrado
  });

  // 3. Constructor con inyección
  constructor(private service: Service) {}

  // 4. Lifecycle
  ngOnInit() {
    this.loadData();
  }

  // 5. Métodos de carga
  loadData() {
    this.loading.set(true);
    this.service.getData().subscribe({
      next: (data) => {
        this.data.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }
}
```

## 🔌 Comunicación con Backend

### REST (Pull Model)

- Dashboard: Auto-refresh cada 30s
- Predictions: On-demand + manual refresh
- Alerts: Historial on-demand

### WebSocket (Push Model)

- Conexión persistente a `/ws/alerts`
- Backend envía solo alertas HIGH
- Frontend muestra snackbar inmediatamente
- No polling, 100% event-driven

## 🎨 Material Design System

### Componentes Usados

- **Cards** → Dashboard (información agrupada)
- **Table** → Predictions y Alerts (datos tabulares)
- **Expansion Panels** → Detalles de predicciones
- **Chips** → Quality y tags
- **Progress Bar** → Confidence visual
- **Snackbar** → Notificaciones HIGH alerts
- **Toolbar** → Navegación principal

### Tema Custom

- Primary: Indigo (profesional)
- Accent: Pink (destacar acciones)
- Warn: Red (errores y alertas críticas)

## 📱 Responsive Strategy

### Breakpoints

- Desktop: > 768px
- Mobile: ≤ 768px

### Adaptaciones Mobile

- Grid cards → 1 columna
- Toolbar → Stack vertical
- Table → Scroll horizontal
- Filtros → Stack vertical

## 🔒 Tipado Estricto

### tsconfig.json

```json
{
  "strict": true,
  "noImplicitOverride": true,
  "noPropertyAccessFromIndexSignature": true,
  "noImplicitReturns": true,
  "noFallthroughCasesInSwitch": true
}
```

### Modelos TypeScript

- Interfaces para cada estructura de datos
- Union types para valores limitados (`Direction`, `Quality`)
- Optional properties con `?`
- No `any` permitido

## 🚀 Performance

### Optimizaciones

1. **OnPush Change Detection** (futuro): Signals preparan el camino
2. **Lazy Loading**: Rutas con componentes standalone
3. **TrackBy** en \*ngFor (implementar si es necesario)
4. **HTTP Caching** (implementar si el backend lo soporta)

### Bundle Size

- Angular Material tree-shakeable
- Solo importar componentes Material usados
- No librerías innecesarias

## 🧪 Testing Strategy (Futuro)

### Unit Tests

- Servicios: Mock HttpClient
- Componentes: TestBed con Signals
- Modelos: Validación de tipos

### E2E Tests

- Dashboard carga correctamente
- Filtros funcionan
- WebSocket conecta y recibe alertas

## 📦 Escalabilidad

### Agregar Nuevos Componentes

1. Crear en `features/`
2. Registrar ruta en `app.routes.ts`
3. Agregar navegación en `app.component.html`

### Agregar Nuevos Modelos

1. Crear interface en `core/models/`
2. Exportar en barrel file
3. Importar donde se necesite

### Agregar Nuevos Servicios

1. Crear en `core/services/`
2. `@Injectable({ providedIn: 'root' })`
3. Inyectar donde se necesite

## 🔐 Seguridad

### CORS

- Backend debe configurar CORS para permitir `http://localhost:4200`
- Producción: Configurar dominio específico

### WebSocket Security

- Usar WSS en producción (TLS/SSL)
- Validar origen de mensajes

### XSS Prevention

- Angular sanitiza HTML automáticamente
- No usar `innerHTML` sin sanitizar
- Material components son seguros

## 🌍 Internacionalización (Futuro)

Preparado para i18n:

- Timestamps con `toLocaleString('es-ES')`
- Formateos de números con `Intl`
- Angular i18n si se necesita multi-idioma

## 📝 Convenciones de Código

### Naming

- Componentes: `PascalCase` + `Component`
- Servicios: `PascalCase` + `Service`
- Interfaces: `PascalCase`
- Signals: `camelCase` + `readonly`
- Métodos: `camelCase`

### Estructura de Archivos

```
feature/
├── feature.component.ts
├── feature.component.html
├── feature.component.scss
└── feature.component.spec.ts (futuro)
```

### Imports Order

1. Angular core
2. Angular common
3. Angular Material
4. RxJS
5. App core (services, models)
6. Relative imports

## 🎯 Principios SOLID

- **S**ingle Responsibility: Cada componente una vista
- **O**pen/Closed: Extensible vía rutas y componentes
- **L**iskov Substitution: Interfaces bien definidas
- **I**nterface Segregation: Modelos específicos
- **D**ependency Inversion: Inyección de dependencias
