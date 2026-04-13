// ============================================================
// APP CONTEXT — MÉTRICA DE GASTOS
// AGENTE 1 — Arquitecto de Datos
// ============================================================

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
  ReactNode,
} from 'react';
import { format } from 'date-fns';
import {
  Expense,
  ExpenseInput,
  AppState,
  ExpenseFilter,
} from '../types/types';
import {
  addExpense,
  updateExpense,
  deleteExpense,
  getExpensesByMonth,
} from '../database/database';

// ── Tipos del contexto ────────────────────────────────────────
interface AppContextValue extends AppState {
  addExpense:    (input: ExpenseInput) => Promise<boolean>;
  updateExpense: (id: string, input: ExpenseInput) => Promise<boolean>;
  deleteExpense: (id: string) => Promise<boolean>;
  setMonth:      (month: string) => void;
  setFilter:     (filter: ExpenseFilter) => void;
  refreshData:   () => Promise<void>;
}

// ── Estado inicial ────────────────────────────────────────────
const initialState: AppState = {
  expenses:       [],
  isLoading:      true,
  currentFilter:  {},
  selectedMonth:  format(new Date(), 'yyyy-MM'),
};

// ── Reducer ───────────────────────────────────────────────────
type Action =
  | { type: 'SET_EXPENSES';  payload: Expense[] }
  | { type: 'SET_LOADING';   payload: boolean }
  | { type: 'SET_MONTH';     payload: string }
  | { type: 'SET_FILTER';    payload: ExpenseFilter }
  | { type: 'REMOVE_EXPENSE'; payload: string };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_EXPENSES':
      return { ...state, expenses: action.payload, isLoading: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_MONTH':
      return { ...state, selectedMonth: action.payload, isLoading: true };
    case 'SET_FILTER':
      return { ...state, currentFilter: action.payload };
    case 'REMOVE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter((e) => e.id !== action.payload),
      };
    default:
      return state;
  }
}

// ── Contexto ──────────────────────────────────────────────────
const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Cargar gastos del mes seleccionado
  const loadExpenses = useCallback(async (month: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const expenses = await getExpensesByMonth(month);
      dispatch({ type: 'SET_EXPENSES', payload: expenses });
    } catch (e) {
      console.error('[Context] loadExpenses error:', e);
      dispatch({ type: 'SET_EXPENSES', payload: [] });
    }
  }, []);

  // Cargar al montar y al cambiar mes
  useEffect(() => {
    loadExpenses(state.selectedMonth);
  }, [state.selectedMonth, loadExpenses]);

  const handleAddExpense = useCallback(
    async (input: ExpenseInput): Promise<boolean> => {
      const result = await addExpense(input);
      if (result.success) {
        // Si el gasto pertenece al mes activo, refrescar
        const expenseMonth = input.date.substring(0, 7);
        if (expenseMonth === state.selectedMonth) {
          await loadExpenses(state.selectedMonth);
        }
      }
      return result.success;
    },
    [state.selectedMonth, loadExpenses],
  );

  const handleUpdateExpense = useCallback(
    async (id: string, input: ExpenseInput): Promise<boolean> => {
      const result = await updateExpense(id, input);
      if (result.success) {
        await loadExpenses(state.selectedMonth);
      }
      return result.success;
    },
    [state.selectedMonth, loadExpenses],
  );

  const handleDeleteExpense = useCallback(
    async (id: string): Promise<boolean> => {
      const result = await deleteExpense(id);
      if (result.success) {
        dispatch({ type: 'REMOVE_EXPENSE', payload: id });
      }
      return result.success;
    },
    [],
  );

  const setMonth = useCallback((month: string) => {
    dispatch({ type: 'SET_MONTH', payload: month });
  }, []);

  const setFilter = useCallback((filter: ExpenseFilter) => {
    dispatch({ type: 'SET_FILTER', payload: filter });
  }, []);

  const refreshData = useCallback(async () => {
    await loadExpenses(state.selectedMonth);
  }, [state.selectedMonth, loadExpenses]);

  return (
    <AppContext.Provider
      value={{
        ...state,
        addExpense:    handleAddExpense,
        updateExpense: handleUpdateExpense,
        deleteExpense: handleDeleteExpense,
        setMonth,
        setFilter,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// ── Hook de acceso ────────────────────────────────────────────
export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
