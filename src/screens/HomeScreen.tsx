// ============================================================
// HOME SCREEN — Dashboard principal
// AGENTE 2 — UI Engineer + AGENTE 3 — Analista
// ============================================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { useApp } from '../context/AppContext';
import { colors, spacing, radius, typography } from '../components/common/theme';
import {
  Card,
  StatCard,
  CategoryBadge,
  LoadingScreen,
  EmptyState,
} from '../components/common/UIComponents';
import {
  formatCurrency,
  computeTotalFromList,
  computeWeeklyComparison,
  WeeklyComparison,
  formatMonthLabel,
} from '../utils/analytics';
import { CATEGORIES } from '../types/types';

export default function HomeScreen() {
  const { expenses, isLoading, selectedMonth, refreshData, setMonth } = useApp();
  const [weekData, setWeekData]   = useState<WeeklyComparison | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    computeWeeklyComparison().then(setWeekData);
  }, [expenses]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshData();
    const wc = await computeWeeklyComparison();
    setWeekData(wc);
    setRefreshing(false);
  }, [refreshData]);

  const monthTotal = computeTotalFromList(expenses);

  // Top 3 gastos recientes
  const recent = expenses.slice(0, 5);

  if (isLoading && expenses.length === 0) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {getGreeting()}, 👋
            </Text>
            <Text style={styles.monthLabel}>{formatMonthLabel(selectedMonth)}</Text>
          </View>
          <TouchableOpacity style={styles.calendarBtn}>
            <MaterialIcons name="calendar-month" size={22} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Hero Card — Total mensual */}
        <Card style={styles.heroCard}>
          <Text style={styles.heroLabel}>Total del mes</Text>
          <Text style={styles.heroAmount}>{formatCurrency(monthTotal)}</Text>
          <View style={styles.heroMeta}>
            <MaterialIcons
              name={expenses.length > 0 ? 'receipt-long' : 'inbox'}
              size={14}
              color={colors.textMuted}
            />
            <Text style={styles.heroMetaText}>
              {expenses.length} {expenses.length === 1 ? 'gasto' : 'gastos'} registrados
            </Text>
          </View>
        </Card>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard
            label="Esta semana"
            value={formatCurrency(weekData?.currentWeek ?? 0)}
            icon="today"
            color={colors.secondary}
            style={styles.statItem}
          />
          <StatCard
            label="Sem. anterior"
            value={formatCurrency(weekData?.previousWeek ?? 0)}
            icon="date-range"
            color={colors.accent}
            style={styles.statItem}
          />
          <StatCard
            label="Diferencia"
            value={weekData ? `${weekData.delta >= 0 ? '+' : ''}${weekData.deltaPercent.toFixed(0)}%` : '—'}
            icon={weekData && weekData.delta <= 0 ? 'trending-down' : 'trending-up'}
            color={weekData && weekData.delta <= 0 ? colors.success : colors.error}
            style={styles.statItem}
          />
        </View>

        {/* Recientes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Últimos gastos</Text>

          {recent.length === 0 ? (
            <EmptyState
              icon="receipt-long"
              title="Sin gastos este mes"
              subtitle='Toca "Agregar" para registrar tu primer gasto'
            />
          ) : (
            recent.map((expense) => {
              const cat = CATEGORIES[expense.category];
              return (
                <Card key={expense.id} style={styles.expenseRow}>
                  <View
                    style={[
                      styles.expenseIcon,
                      { backgroundColor: (cat?.color ?? '#888') + '22' },
                    ]}
                  >
                    <MaterialIcons
                      name={(cat?.icon ?? 'more-horiz') as keyof typeof MaterialIcons.glyphMap}
                      size={20}
                      color={cat?.color ?? '#888'}
                    />
                  </View>
                  <View style={styles.expenseInfo}>
                    <Text style={styles.expenseDesc} numberOfLines={1}>
                      {expense.description || cat?.label}
                    </Text>
                    <Text style={styles.expenseDate}>
                      {format(new Date(expense.date), 'dd MMM', { locale: es })}
                    </Text>
                  </View>
                  <Text style={[styles.expenseAmount, { color: cat?.color ?? colors.textPrimary }]}>
                    {formatCurrency(expense.amount)}
                  </Text>
                </Card>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Buenos días';
  if (h < 18) return 'Buenas tardes';
  return 'Buenas noches';
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: colors.bg },
  scroll:  { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },

  // Header
  header: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
    marginBottom:   spacing.lg,
    marginTop:      spacing.sm,
  },
  greeting: { ...typography.small, color: colors.textMuted },
  monthLabel: { ...typography.h2, color: colors.textPrimary, textTransform: 'capitalize' },
  calendarBtn: {
    width:          42,
    height:         42,
    backgroundColor: colors.bgCard,
    borderRadius:   radius.md,
    alignItems:     'center',
    justifyContent: 'center',
    borderWidth:    1,
    borderColor:    colors.border,
  },

  // Hero
  heroCard: {
    alignItems:    'center',
    paddingVertical: spacing.xl,
    marginBottom:  spacing.md,
    borderColor:   colors.primary + '44',
  },
  heroLabel: { ...typography.label, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1.5 },
  heroAmount: {
    fontSize:   38,
    fontWeight: '800',
    color:      colors.textPrimary,
    marginVertical: spacing.xs,
  },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.xs },
  heroMetaText: { ...typography.small, color: colors.textMuted },

  // Stats
  statsRow: {
    flexDirection:  'row',
    gap:            spacing.sm,
    marginBottom:   spacing.md,
  },
  statItem: { flex: 1, padding: spacing.sm },

  // Section
  section: { marginTop: spacing.sm },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.sm },

  // Expense row
  expenseRow: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            spacing.sm,
    marginBottom:   spacing.sm,
    padding:        spacing.sm + 4,
  },
  expenseIcon: {
    width:          40,
    height:         40,
    borderRadius:   radius.md,
    alignItems:     'center',
    justifyContent: 'center',
  },
  expenseInfo: { flex: 1 },
  expenseDesc: { ...typography.body, color: colors.textPrimary },
  expenseDate: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  expenseAmount: { ...typography.h4 },
});
