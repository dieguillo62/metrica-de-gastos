// ============================================================
// HISTORY SCREEN
// AGENTE 2 — UI Engineer
// ============================================================

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { useApp } from '../context/AppContext';
import { Expense, CATEGORIES } from '../types/types';
import { colors, spacing, radius, typography } from '../components/common/theme';
import { Card, LoadingScreen, EmptyState, Divider } from '../components/common/UIComponents';
import { formatCurrency, groupExpensesByDate } from '../utils/analytics';

export default function HistoryScreen() {
  const { expenses, isLoading, deleteExpense } = useApp();

  const handleDelete = useCallback(
    (expense: Expense) => {
      const cat = CATEGORIES[expense.category];
      Alert.alert(
        'Eliminar gasto',
        `¿Eliminar "${expense.description || cat?.label}" por ${formatCurrency(expense.amount)}?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text:    'Eliminar',
            style:   'destructive',
            onPress: () => deleteExpense(expense.id),
          },
        ],
      );
    },
    [deleteExpense],
  );

  if (isLoading) return <LoadingScreen />;

  const grouped = groupExpensesByDate(expenses);
  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  // Flatten for FlatList with section headers
  type ListItem =
    | { type: 'header'; date: string; total: number }
    | { type: 'expense'; data: Expense };

  const listData: ListItem[] = [];
  for (const date of sortedDates) {
    const dayExpenses = grouped[date];
    const dayTotal    = dayExpenses.reduce((s, e) => s + e.amount, 0);
    listData.push({ type: 'header', date, total: dayTotal });
    dayExpenses.forEach((e) => listData.push({ type: 'expense', data: e }));
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Historial</Text>
        <Text style={styles.count}>{expenses.length} gastos</Text>
      </View>

      {expenses.length === 0 ? (
        <EmptyState
          icon="history"
          title="Sin gastos registrados"
          subtitle="Agrega gastos desde la pantalla principal"
        />
      ) : (
        <FlatList
          data={listData}
          keyExtractor={(item, i) =>
            item.type === 'header' ? `h-${item.date}` : `e-${item.data.id}`
          }
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            if (item.type === 'header') {
              return (
                <View style={styles.dateHeader}>
                  <Text style={styles.dateLabel}>
                    {format(new Date(item.date + 'T12:00:00'), "EEEE dd 'de' MMMM", { locale: es })}
                  </Text>
                  <Text style={styles.dateTotalLabel}>{formatCurrency(item.total)}</Text>
                </View>
              );
            }

            const expense = item.data;
            const cat     = CATEGORIES[expense.category];

            return (
              <Card style={styles.expenseCard}>
                <View style={[styles.catIcon, { backgroundColor: (cat?.color ?? '#888') + '22' }]}>
                  <MaterialIcons
                    name={(cat?.icon ?? 'more-horiz') as keyof typeof MaterialIcons.glyphMap}
                    size={20}
                    color={cat?.color ?? '#888'}
                  />
                </View>

                <View style={styles.expenseInfo}>
                  <Text style={styles.expenseDesc} numberOfLines={1}>
                    {expense.description || cat?.label || expense.category}
                  </Text>
                  <Text style={styles.expenseCategory}>{cat?.label ?? expense.category}</Text>
                </View>

                <Text style={[styles.expenseAmount, { color: cat?.color ?? colors.textPrimary }]}>
                  {formatCurrency(expense.amount)}
                </Text>

                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(expense)}
                  hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
                >
                  <MaterialIcons name="delete-outline" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </Card>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },

  header: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    padding:        spacing.md,
    paddingBottom:  spacing.sm,
  },
  title: { ...typography.h1, color: colors.textPrimary },
  count: { ...typography.small, color: colors.textMuted },

  listContent: { padding: spacing.md, paddingTop: 0 },

  dateHeader: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    paddingVertical: spacing.sm,
    marginTop:       spacing.sm,
  },
  dateLabel: {
    ...typography.label,
    color:         colors.textSecondary,
    textTransform: 'capitalize',
    letterSpacing: 0.5,
  },
  dateTotalLabel: { ...typography.label, color: colors.primary },

  expenseCard: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            spacing.sm,
    marginBottom:   spacing.xs,
    padding:        spacing.sm + 2,
  },
  catIcon: {
    width:          38,
    height:         38,
    borderRadius:   radius.md,
    alignItems:     'center',
    justifyContent: 'center',
  },
  expenseInfo:     { flex: 1 },
  expenseDesc:     { ...typography.body, color: colors.textPrimary },
  expenseCategory: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  expenseAmount:   { ...typography.h4 },
  deleteBtn:       { padding: spacing.xs },
});
