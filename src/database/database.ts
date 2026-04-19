// ============================================================
// DATABASE LAYER — MÉTRICA DE GASTOS
// AGENTE 1 — Arquitecto de Datos
// ============================================================

import * as SQLite from 'expo-sqlite';
import { generateId } from '../utils/generateId'; // sin dependencia de crypto
import {
  Expense,
  ExpenseInput,
  DBResult,
  CategoryStats,
  MonthlyStats,
  DailyExpense,
} from '../types/types';
import { CREATE_TABLES_SQL, QUERIES } from './schema';

// ── Singleton de la DB ────────────────────────────────────────
let _db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync('metrica_gastos.db');
  await initDatabase(_db);
  return _db;
}

async function initDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(CREATE_TABLES_SQL);
}

// ── Helpers de mapeo ─────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToExpense(row: any): Expense {
  return {
    id:          row.id,
    amount:      row.amount,
    category:    row.category,
    description: row.description,
    date:        row.date,
    createdAt:   row.created_at,
    updatedAt:   row.updated_at,
  };
}

// ── CRUD ─────────────────────────────────────────────────────

export async function addExpense(input: ExpenseInput): Promise<DBResult> {
  try {
    const db  = await getDatabase();
    const id  = generateId();
    const now = new Date().toISOString();

    await db.runAsync(QUERIES.INSERT_EXPENSE, [
      id,
      input.amount,
      input.category,
      input.description,
      input.date,
      now,
      now,
    ]);

    return { success: true, id };
  } catch (e: unknown) {
    console.error('[DB] addExpense error:', e);
    return { success: false, error: String(e) };
  }
}

export async function updateExpense(
  id: string,
  input: ExpenseInput,
): Promise<DBResult> {
  try {
    const db  = await getDatabase();
    const now = new Date().toISOString();

    await db.runAsync(QUERIES.UPDATE_EXPENSE, [
      input.amount,
      input.category,
      input.description,
      input.date,
      now,
      id,
    ]);

    return { success: true, id };
  } catch (e: unknown) {
    console.error('[DB] updateExpense error:', e);
    return { success: false, error: String(e) };
  }
}

export async function deleteExpense(id: string): Promise<DBResult> {
  try {
    const db = await getDatabase();
    await db.runAsync(QUERIES.DELETE_EXPENSE, [id]);
    return { success: true };
  } catch (e: unknown) {
    console.error('[DB] deleteExpense error:', e);
    return { success: false, error: String(e) };
  }
}

// ── Consultas ────────────────────────────────────────────────

export async function getAllExpenses(): Promise<Expense[]> {
  const db   = await getDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(QUERIES.SELECT_ALL);
  return rows.map(rowToExpense);
}

export async function getExpensesByMonth(month: string): Promise<Expense[]> {
  const db   = await getDatabase();
  const rows = await db.getAllAsync<Record<string, unknown>>(
    QUERIES.SELECT_BY_MONTH,
    [month],
  );
  return rows.map(rowToExpense);
}

export async function getExpenseById(id: string): Promise<Expense | null> {
  const db  = await getDatabase();
  const row = await db.getFirstAsync<Record<string, unknown>>(
    QUERIES.SELECT_BY_ID,
    [id],
  );
  return row ? rowToExpense(row) : null;
}

// ── Métricas ─────────────────────────────────────────────────

export async function getMonthlyStats(month: string): Promise<MonthlyStats> {
  const db  = await getDatabase();
  const row = await db.getFirstAsync<{
    month: string;
    total: number;
    count: number;
    avg_amount: number;
  }>(QUERIES.TOTAL_BY_MONTH, [month]);

  const cats  = await getCategoryStatsByMonth(month);
  const topCat = cats.length > 0 ? cats[0].category : null;

  return {
    month,
    total:     row?.total      ?? 0,
    count:     row?.count      ?? 0,
    avgPerDay: row?.avg_amount ?? 0,
    topCategory: topCat,
  };
}

export async function getCategoryStatsByMonth(
  month: string,
): Promise<CategoryStats[]> {
  const db   = await getDatabase();
  const rows = await db.getAllAsync<{
    category: string;
    total: number;
    count: number;
  }>(QUERIES.TOTAL_BY_CATEGORY_MONTH, [month]);

  const grandTotal = rows.reduce((acc, r) => acc + r.total, 0);

  return rows.map((r) => ({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    category:   r.category as any,
    total:      r.total,
    count:      r.count,
    percentage: grandTotal > 0 ? (r.total / grandTotal) * 100 : 0,
  }));
}

export async function getDailyTotalsByMonth(
  month: string,
): Promise<DailyExpense[]> {
  const db   = await getDatabase();
  const rows = await db.getAllAsync<{
    date: string;
    total: number;
    count: number;
  }>(QUERIES.DAILY_TOTALS_BY_MONTH, [month]);

  return rows.map((r) => ({
    date:  r.date,
    total: r.total,
    count: r.count,
  }));
}

export async function getLast12MonthsTotals(): Promise<
  { month: string; total: number; count: number }[]
> {
  const db   = await getDatabase();
  const rows = await db.getAllAsync<{
    month: string;
    total: number;
    count: number;
  }>(QUERIES.LAST_12_MONTHS_TOTALS);
  return rows;
}

export async function getWeekTotal(
  dateFrom: string,
  dateTo: string,
): Promise<number> {
  const db  = await getDatabase();
  const row = await db.getFirstAsync<{ total: number }>(
    QUERIES.WEEK_TOTAL,
    [dateFrom, dateTo],
  );
  return row?.total ?? 0;
}
