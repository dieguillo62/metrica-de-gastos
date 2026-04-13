# 📊 Métrica de Gastos

App móvil de control de gastos personales — React Native + TypeScript + SQLite + Expo.

## Stack
- **Expo SDK 51** + EAS Build
- **expo-sqlite** — Persistencia local
- **React Navigation 6** — Navegación
- **TypeScript** — Tipado estricto
- **date-fns** — Manipulación de fechas

## Instalación rápida

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar dev server
npx expo start

# 3. Escanear QR con Expo Go (Android/iOS)
```

## Build APK (EAS)

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Login en Expo
eas login

# Configurar proyecto (primera vez)
eas build:configure

# Generar APK preview
eas build --platform android --profile preview
```

## Estructura del proyecto

```
metrica-gastos/
├── App.tsx                          # Entry point
├── app.json                         # Expo config
├── eas.json                         # EAS Build config
├── package.json
├── tsconfig.json
└── src/
    ├── types/
    │   └── types.ts                 # Interfaces globales + categorías
    ├── database/
    │   ├── schema.ts                # SQL schema + queries
    │   └── database.ts             # CRUD + métricas DB
    ├── context/
    │   └── AppContext.tsx           # Estado global (reducer)
    ├── navigation/
    │   └── AppNavigator.tsx        # Bottom tabs
    ├── screens/
    │   ├── HomeScreen.tsx          # Dashboard principal
    │   ├── AddExpenseScreen.tsx    # Formulario de gasto
    │   ├── HistoryScreen.tsx       # Listado + eliminación
    │   └── MetricsScreen.tsx       # Gráficos + insights
    ├── components/
    │   └── common/
    │       ├── theme.ts            # Design system
    │       └── UIComponents.tsx    # Componentes reutilizables
    └── utils/
        └── analytics.ts           # Engine de métricas
```

## Fases del proyecto

| Fase | Estado | Descripción |
|------|--------|-------------|
| 1 — Setup | ✅ | Expo + SQLite + Navegación base |
| 2 — CRUD | ✅ | Gastos, persistencia, historial |
| 3 — Métricas | ✅ | Queries avanzadas, insights, progreso |
| 4 — Optimización | 🔜 | Gráficos Victory Native, APK final |

## Notas
- El APK se genera vía EAS, no requiere Android Studio local
- El ID de proyecto EAS debe actualizarse en `app.json` → `extra.eas.projectId`
