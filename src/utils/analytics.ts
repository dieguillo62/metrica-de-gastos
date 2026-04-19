// ============================================================
// ANALYTICS ENGINE — MÉTRICA DE GASTOS
// AGENTE 3 — Analista & Engine de Métricas
// ============================================================

import { format, startOfWeek, endOfWeek, subWeeks, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  Expense,
  CategoryStats,
  WeeklyComparison,
  DailyExpense,
  CATEGORIES,
  CategoryKey,
} from '../types/types';
import {
  getCategoryStatsByMonth,
  getDailyTotalsByMonth,
  getLast12MonthsTotals,
  getWeekTotal,
} from '../database/database';

// ── Formateadores ─────────────────────────────────────────────
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style:    'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatMonthLabel(month: string): string {
  const date = parseISO(`${month}-01`);
  return format(date, 'MMMM yyyy', { locale: es });
}

export function formatDateLabel(dateStr: string): string {
  const date = parseISO(dateStr);
  return format(date, 'dd MMM', { locale: es });
}

export function formatShortMonth(month: string): string {
  const date = parseISO(`${month}-01`);
  return format(date, 'MMM', { locale: es });
}

// ── Métricas de gastos en memoria ────────────────────────────
export function computeTotalFromList(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function computeAverageFromList(expenses: Expense[]): number {
  if (expenses.length === 0) return 0;
  return computeTotalFromList(expenses) / expenses.length;
}

export function groupExpensesByDate(expenses: Expense[]): Record<string, Expense[]> {
  return expenses.reduce((acc, expense) => {
    const key = expense.date;
    if (!acc[key]) acc[key] = [];
    acc[key].push(expense);
    return acc;
  }, {} as Record<string, Expense[]>);
}

// ── Comparación semanal (async, requiere DB) ─────────────────
export async function computeWeeklyComparison(): Promise<WeeklyComparison> {
  const today       = new Date();
  const thisStart   = format(startOfWeek(today,          { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const thisEnd     = format(endOfWeek(today,            { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const prevStart   = format(startOfWeek(subWeeks(today, 1), { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const prevEnd     = format(endOfWeek(subWeeks(today, 1),   { weekStartsOn: 1 }), 'yyyy-MM-dd');

  const [current, previous] = await Promise.all([
    getWeekTotal(thisStart, thisEnd),
    getWeekTotal(prevStart, prevEnd),
  ]);

  const delta        = current - previous;
  const deltaPercent = previous > 0 ? (delta / previous) * 100 : 0;

  return { currentWeek: current, previousWeek: previous, delta, deltaPercent };
}

// ── Datos para gráfico de barras (Victory Native 41) ─────────
export async function getBarChartData(month: string) {
  const daily = await getDailyTotalsByMonth(month);

  return daily.map((d) => {
    const day = parseInt(d.date.split('-')[2], 10);
    return {
      day,
      total: d.total,
      label: formatDateLabel(d.date),
    };
  });
}

// ── Datos para pie chart (Victory Native 41 PolarChart) ──────
import type { PieSlice } from '../components/charts/CategoryPieChart';

export async function getPieChartData(month: string): Promise<PieSlice[]> {
  const stats      = await getCategoryStatsByMonth(month);
  const grandTotal = stats.reduce((s, r) => s + r.total, 0);

  return stats.map((s) => ({
    label:    CATEGORIES[s.category as CategoryKey]?.label ?? s.category,
    value:    s.total,
    color:    CATEGORIES[s.category as CategoryKey]?.color ?? '#888',
    category: s.category as CategoryKey,
    pct:      grandTotal > 0 ? (s.total / grandTotal) * 100 : 0,
  }));
}

// ── Historial 12 meses para línea (Victory Native 41) ────────
export async function getTrendChartData() {
  const months = await getLast12MonthsTotals();

  return months.map((m, i) => ({
    idx:   i,
    total: m.total,
    label: formatShortMonth(m.month),
  }));
}

// ── Insights automáticos ──────────────────────────────────────
export interface Insight {
  type: 'warning' | 'info' | 'success';
  icon: string;
  title: string;
  description: string;
}

export async function generateInsights(
  month: string,
  expenses: Expense[],
): Promise<Insight[]> {
  const insights: Insight[] = [];

  if (expenses.length === 0) {
    insights.push({
      type: 'info',
      icon: 'info',
      title: 'Sin datos',
      description: 'Agrega gastos para ver insights personalizados.',
    });
    return insights;
  }

  const total    = computeTotalFromList(expenses);
  const catStats = await getCategoryStatsByMonth(month);

  // Categoría dominante
  if (catStats.length > 0 && catStats[0].percentage > 50) {
    const cat = CATEGORIES[catStats[0].category as CategoryKey];
    insights.push({
      type:        'warning',
      icon:        'pie-chart',
      title:       `${cat?.label ?? catStats[0].category} domina tus gastos`,
      description: `Representa el ${catStats[0].percentage.toFixed(0)}% del total mensual.`,
    });
  }

  // Promedio diario
  const avgDay = total / 30;
  if (avgDay > 0) {
    insights.push({
      type:        'info',
      icon:        'trending-up',
      title:       'Promedio diario',
      description: `Gastas aproximadamente ${formatCurrency(avgDay)} por día.`,
    });
  }

  // Gasto más frecuente
  const sorted = [...catStats].sort((a, b) => b.count - a.count);
  if (sorted.length > 0) {
    const cat = CATEGORIES[sorted[0].category as CategoryKey];
    insights.push({
      type:        'info',
      icon:        'repeat',
      title:       'Categoría más frecuente',
      description: `${cat?.label ?? sorted[0].category} con ${sorted[0].count} transacciones.`,
    });
  }

  return insights;
}
