// ============================================================
// TIPOS GLOBALES — MÉTRICA DE GASTOS
// Definidos por AGENTE 1 (Arquitecto de Datos)
// ============================================================

export type CategoryKey =
  | 'alimentacion'
  | 'transporte'
  | 'entretenimiento'
  | 'salud'
  | 'educacion'
  | 'hogar'
  | 'ropa'
  | 'servicios'
  | 'otros';

export interface Category {
  key: CategoryKey;
  label: string;
  icon: string;
  color: string;
}

export interface Expense {
  id: string;
  amount: number;
  category: CategoryKey;
  description: string;
  date: string;           // ISO format: YYYY-MM-DD
  createdAt: string;      // ISO timestamp
  updatedAt: string;
}

export interface ExpenseInput {
  amount: number;
  category: CategoryKey;
  description: string;
  date: string;
}

// Métricas calculadas
export interface MonthlyStats {
  month: string;          // YYYY-MM
  total: number;
  count: number;
  avgPerDay: number;
  topCategory: CategoryKey | null;
}

export interface CategoryStats {
  category: CategoryKey;
  total: number;
  count: number;
  percentage: number;
}

export interface WeeklyComparison {
  currentWeek: number;
  previousWeek: number;
  delta: number;
  deltaPercent: number;
}

export interface DailyExpense {
  date: string;
  total: number;
  count: number;
}

export interface ExpenseFilter {
  dateFrom?: string;
  dateTo?: string;
  category?: CategoryKey;
  minAmount?: number;
  maxAmount?: number;
}

// Estado global de la app
export interface AppState {
  expenses: Expense[];
  isLoading: boolean;
  currentFilter: ExpenseFilter;
  selectedMonth: string;  // YYYY-MM
}

// Resultados de operaciones DB
export interface DBResult {
  success: boolean;
  id?: string;
  error?: string;
}

// Constantes de categorías
export const CATEGORIES: Record<CategoryKey, Category> = {
  alimentacion:    { key: 'alimentacion',    label: 'Alimentación',    icon: 'restaurant',     color: '#FF6B6B' },
  transporte:      { key: 'transporte',      label: 'Transporte',      icon: 'directions-car', color: '#4ECDC4' },
  entretenimiento: { key: 'entretenimiento', label: 'Entretenimiento', icon: 'movie',          color: '#45B7D1' },
  salud:           { key: 'salud',           label: 'Salud',           icon: 'local-hospital', color: '#96CEB4' },
  educacion:       { key: 'educacion',       label: 'Educación',       icon: 'school',         color: '#FFEAA7' },
  hogar:           { key: 'hogar',           label: 'Hogar',           icon: 'home',           color: '#DDA0DD' },
  ropa:            { key: 'ropa',            label: 'Ropa',            icon: 'checkroom',      color: '#F0E68C' },
  servicios:       { key: 'servicios',       label: 'Servicios',       icon: 'receipt',        color: '#87CEEB' },
  otros:           { key: 'otros',           label: 'Otros',           icon: 'more-horiz',     color: '#B0C4DE' },
};
