import { Routes } from "@angular/router";
import { DashboardComponent } from "./features/dashboard/dashboard.component";
import { PredictionsComponent } from "./features/predictions/predictions.component";
import { AlertsComponent } from "./features/alerts/alerts.component";
import { BacktestingComponent } from "./features/backtesting/backtesting.component";
import { SymbolDetailComponent } from "./features/symbol-detail/symbol-detail.component";

export const routes: Routes = [
  {
    path: "",
    redirectTo: "/dashboard",
    pathMatch: "full",
  },
  {
    path: "dashboard",
    component: DashboardComponent,
    title: "Dashboard - Kraken Monitor",
  },
  {
    path: "predictions",
    component: PredictionsComponent,
    title: "Predicciones - Kraken Monitor",
  },
  {
    path: "alerts",
    component: AlertsComponent,
    title: "Alertas - Kraken Monitor",
  },
  {
    path: "backtesting",
    component: BacktestingComponent,
    title: "Backtesting - Kraken Monitor",
  },
  {
    path: "symbol/:symbol",
    component: SymbolDetailComponent,
    title: "Detalle del Símbolo - Kraken Monitor",
  },
  {
    path: "**",
    redirectTo: "/dashboard",
  },
];
