// ============================================================
// METRICS SCREEN
// AGENTE 2 + AGENTE 3
// ============================================================

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import { CATEGORIES, CategoryKey } from '../types/types';
import { colors, spacing, radius, typography } from '../components/common/theme';
import { Card, LoadingScreen, EmptyState } from '../components/common/UIComponents';
import {
  formatCurrency,
  formatMonthLabel,
  computeTotalFromList,
  generateInsights,
  getCategoryStatsByMonth as fetchCatStats,
  Insight,
} from '../utils/analytics';
import { getCategoryStatsByMonth } from '../database/database';
import { CategoryStats } from '../types/types';

export default function MetricsScreen() {
  const { expenses, isLoading, selectedMonth } = useApp();

  const [catStats, setCatStats] = useState<CategoryStats[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [cats, ins] = await Promise.all([
          getCategoryStatsByMonth(selectedMonth),
          generateInsights(selectedMonth, expenses),
        ]);
        setCatStats(cats);
        setInsights(ins);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [selectedMonth, expenses]);

  const total = computeTotalFromList(expenses);

  if (isLoading || loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Métricas</Text>
          <Text style={styles.month}>{formatMonthLabel(selectedMonth)}</Text>
        </View>

        {expenses.length === 0 ? (
          <EmptyState
            icon="bar-chart"
            title="Sin datos este mes"
            subtitle="Agrega gastos para ver tus métricas"
          />
        ) : (
          <>
            {/* Total */}
            <Card style={styles.totalCard}>
              <Text style={styles.totalLabel}>Gasto total del mes</Text>
              <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
              <Text style={styles.totalSub}>{expenses.length} transacciones</Text>
            </Card>

            {/* Categorías */}
            <Text style={styles.sectionTitle}>Por categoría</Text>
            {catStats.map((stat) => {
              const cat  = CATEGORIES[stat.category as CategoryKey];
              const pct  = stat.percentage;
              return (
                <Card key={stat.category} style={styles.catRow}>
                  <View style={[styles.catDot, { backgroundColor: cat?.color ?? '#888' }]} />
                  <View style={styles.catInfo}>
                    <View style={styles.catTitleRow}>
                      <Text style={styles.catName}>{cat?.label ?? stat.category}</Text>
                      <Text style={[styles.catAmount, { color: cat?.color ?? colors.textPrimary }]}>
                        {formatCurrency(stat.total)}
                      </Text>
                    </View>
                    {/* Progress bar */}
                    <View style={styles.progressBg}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width:           `${Math.min(pct, 100)}%`,
                            backgroundColor: cat?.color ?? colors.primary,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.catMeta}>
                      {pct.toFixed(1)}% · {stat.count} {stat.count === 1 ? 'gasto' : 'gastos'}
                    </Text>
                  </View>
                </Card>
              );
            })}

            {/* Insights */}
            {insights.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Insights</Text>
                {insights.map((ins, i) => (
                  <Card key={i} style={[styles.insightCard, styles[`insight_${ins.type}`]]}>
                    <MaterialIcons
                      name={ins.icon as keyof typeof MaterialIcons.glyphMap}
                      size={22}
                      color={insightColor(ins.type)}
                    />
                    <View style={styles.insightText}>
                      <Text style={styles.insightTitle}>{ins.title}</Text>
                      <Text style={styles.insightDesc}>{ins.description}</Text>
                    </View>
                  </Card>
                ))}
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function insightColor(type: Insight['type']): string {
  if (type === 'warning') return colors.warning;
  if (type === 'success') return colors.success;
  return colors.info;
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: colors.bg },
  scroll:  { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },

  header: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'baseline',
    marginBottom:   spacing.lg,
    marginTop:      spacing.sm,
  },
  title:  { ...typography.h1, color: colors.textPrimary },
  month:  { ...typography.body, color: colors.textSecondary, textTransform: 'capitalize' },

  totalCard: {
    alignItems:     'center',
    paddingVertical: spacing.xl,
    marginBottom:   spacing.lg,
    borderColor:    colors.primary + '44',
  },
  totalLabel: { ...typography.label, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1.5 },
  totalValue: { fontSize: 36, fontWeight: '800', color: colors.textPrimary, marginVertical: spacing.xs },
  totalSub:   { ...typography.small, color: colors.textMuted },

  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.sm, marginTop: spacing.sm },

  catRow: {
    flexDirection: 'row',
    alignItems:    'flex-start',
    gap:           spacing.sm,
    marginBottom:  spacing.sm,
  },
  catDot: { width: 10, height: 10, borderRadius: 5, marginTop: 6 },
  catInfo: { flex: 1 },
  catTitleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  catName:   { ...typography.body, color: colors.textPrimary },
  catAmount: { ...typography.h4 },
  progressBg: {
    height:       6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow:     'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  catMeta: { ...typography.small, color: colors.textMuted, marginTop: 4 },

  insightCard: {
    flexDirection: 'row',
    alignItems:    'flex-start',
    gap:           spacing.sm,
    marginBottom:  spacing.sm,
  },
  insight_warning: { borderColor: colors.warning + '44' },
  insight_info:    { borderColor: colors.info    + '44' },
  insight_success: { borderColor: colors.success + '44' },
  insightText:     { flex: 1 },
  insightTitle: { ...typography.h4, color: colors.textPrimary },
  insightDesc:  { ...typography.small, color: colors.textSecondary, marginTop: 2 },
});
