// ============================================================
// METRICS SCREEN — Fase 4 con gráficos Victory Native
// AGENTE 2 + AGENTE 3
// ============================================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  StatusBar,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import { CATEGORIES, CategoryKey, CategoryStats } from '../types/types';
import { colors, spacing, radius, typography } from '../components/common/theme';
import { Card, LoadingScreen, EmptyState } from '../components/common/UIComponents';
import MonthSelector from '../components/common/MonthSelector';
import ExpenseBarChart from '../components/charts/ExpenseBarChart';
import CategoryPieChart from '../components/charts/CategoryPieChart';
import TrendLineChart from '../components/charts/TrendLineChart';

import {
  formatCurrency,
  computeTotalFromList,
  generateInsights,
  getBarChartData,
  getPieChartData,
  getTrendChartData,
  Insight,
} from '../utils/analytics';
import { getCategoryStatsByMonth } from '../database/database';
import type { PieSlice } from '../components/charts/CategoryPieChart';

type TabKey = 'diario' | 'categorias' | 'tendencia';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'diario',     label: 'Diario' },
  { key: 'categorias', label: 'Categorías' },
  { key: 'tendencia',  label: 'Tendencia' },
];

export default function MetricsScreen() {
  const { expenses, isLoading, selectedMonth, setMonth, refreshData } = useApp();

  const [activeTab,     setActiveTab]     = useState<TabKey>('diario');
  const [catStats,      setCatStats]      = useState<CategoryStats[]>([]);
  const [barData,       setBarData]       = useState<Awaited<ReturnType<typeof getBarChartData>>>([]);
  const [pieData,       setPieData]       = useState<PieSlice[]>([]);
  const [trendData,     setTrendData]     = useState<Awaited<ReturnType<typeof getTrendChartData>>>([]);
  const [insights,      setInsights]      = useState<Insight[]>([]);
  const [chartsLoading, setChartsLoading] = useState(true);
  const [refreshing,    setRefreshing]    = useState(false);

  const loadAll = useCallback(async () => {
    setChartsLoading(true);
    try {
      const [cats, bar, pie, trend, ins] = await Promise.all([
        getCategoryStatsByMonth(selectedMonth),
        getBarChartData(selectedMonth),
        getPieChartData(selectedMonth),
        getTrendChartData(),
        generateInsights(selectedMonth, expenses),
      ]);
      setCatStats(cats);
      setBarData(bar);
      setPieData(pie);
      setTrendData(trend);
      setInsights(ins);
    } finally {
      setChartsLoading(false);
    }
  }, [selectedMonth, expenses]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshData();
    await loadAll();
    setRefreshing(false);
  }, [refreshData, loadAll]);

  const total = computeTotalFromList(expenses);

  if (isLoading && expenses.length === 0 && chartsLoading) return <LoadingScreen />;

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
        <Text style={styles.title}>Métricas</Text>

        <MonthSelector
          selected={selectedMonth}
          onChange={setMonth}
          style={styles.monthSelector}
        />

        {/* KPI Cards */}
        <View style={styles.kpiRow}>
          <Card style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total del mes</Text>
            <Text style={styles.kpiValue}>{formatCurrency(total)}</Text>
            <Text style={styles.kpiSub}>{expenses.length} transacciones</Text>
          </Card>
          {catStats.length > 0 && (
            <Card style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>Top categoría</Text>
              <View style={styles.kpiTopCat}>
                <MaterialIcons
                  name={(CATEGORIES[catStats[0].category as CategoryKey]?.icon ?? 'more-horiz') as keyof typeof MaterialIcons.glyphMap}
                  size={16}
                  color={CATEGORIES[catStats[0].category as CategoryKey]?.color ?? colors.primary}
                />
                <Text style={[styles.kpiValue, styles.kpiValueSm]}>
                  {CATEGORIES[catStats[0].category as CategoryKey]?.label ?? catStats[0].category}
                </Text>
              </View>
              <Text style={styles.kpiSub}>{catStats[0].percentage.toFixed(0)}% del total</Text>
            </Card>
          )}
        </View>

        {/* Chart tabs */}
        <View style={styles.tabRow}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Chart content */}
        {expenses.length === 0 ? (
          <EmptyState
            icon="bar-chart"
            title="Sin datos este mes"
            subtitle="Agrega gastos para ver tus métricas"
          />
        ) : (
          <Card style={styles.chartCard}>
            {activeTab === 'diario' && (
              <>
                <Text style={styles.chartTitle}>Gastos por día</Text>
                <ExpenseBarChart data={barData} height={210} />
              </>
            )}
            {activeTab === 'categorias' && (
              <>
                <Text style={styles.chartTitle}>Distribución por categoría</Text>
                <CategoryPieChart data={pieData} total={total} height={240} />
              </>
            )}
            {activeTab === 'tendencia' && (
              <>
                <Text style={styles.chartTitle}>Últimos 12 meses</Text>
                <TrendLineChart data={trendData} height={200} />
              </>
            )}
          </Card>
        )}

        {/* Rankings */}
        {catStats.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Ranking por categoría</Text>
            {catStats.map((stat, i) => {
              const cat = CATEGORIES[stat.category as CategoryKey];
              return (
                <Card key={stat.category} style={styles.rankRow}>
                  <Text style={styles.rankNum}>#{i + 1}</Text>
                  <View style={[styles.rankIcon, { backgroundColor: (cat?.color ?? '#888') + '22' }]}>
                    <MaterialIcons
                      name={(cat?.icon ?? 'more-horiz') as keyof typeof MaterialIcons.glyphMap}
                      size={18}
                      color={cat?.color ?? '#888'}
                    />
                  </View>
                  <View style={styles.rankInfo}>
                    <View style={styles.rankTitleRow}>
                      <Text style={styles.rankName}>{cat?.label ?? stat.category}</Text>
                      <Text style={[styles.rankAmount, { color: cat?.color ?? colors.textPrimary }]}>
                        {formatCurrency(stat.total)}
                      </Text>
                    </View>
                    <View style={styles.progressBg}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width:           `${Math.min(stat.percentage, 100)}%`,
                            backgroundColor: cat?.color ?? colors.primary,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.rankMeta}>
                      {stat.percentage.toFixed(1)}% · {stat.count} {stat.count === 1 ? 'gasto' : 'gastos'}
                    </Text>
                  </View>
                </Card>
              );
            })}
          </>
        )}

        {/* Insights */}
        {insights.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Insights</Text>
            {insights.map((ins, i) => (
              <Card
                key={i}
                style={[
                  styles.insightCard,
                  {
                    borderColor:
                      ins.type === 'warning'
                        ? colors.warning + '55'
                        : ins.type === 'success'
                        ? colors.success + '55'
                        : colors.info + '55',
                  },
                ]}
              >
                <MaterialIcons
                  name={ins.icon as keyof typeof MaterialIcons.glyphMap}
                  size={22}
                  color={
                    ins.type === 'warning'
                      ? colors.warning
                      : ins.type === 'success'
                      ? colors.success
                      : colors.info
                  }
                />
                <View style={styles.insightText}>
                  <Text style={styles.insightTitle}>{ins.title}</Text>
                  <Text style={styles.insightDesc}>{ins.description}</Text>
                </View>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: colors.bg },
  scroll:  { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },

  title:         { ...typography.h1, color: colors.textPrimary, marginBottom: spacing.sm, marginTop: spacing.sm },
  monthSelector: { marginBottom: spacing.md },

  kpiRow:    { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  kpiCard:   { flex: 1, alignItems: 'center', paddingVertical: spacing.md },
  kpiLabel:  { ...typography.label, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1 },
  kpiValue:  { ...typography.h2, color: colors.textPrimary, marginVertical: 2 },
  kpiValueSm:{ fontSize: 15, marginLeft: 4 },
  kpiTopCat: { flexDirection: 'row', alignItems: 'center' },
  kpiSub:    { ...typography.small, color: colors.textMuted },

  tabRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  tab: {
    flex:            1,
    paddingVertical: spacing.sm,
    alignItems:      'center',
    borderRadius:    radius.md,
    backgroundColor: colors.bgCard,
    borderWidth:     1,
    borderColor:     colors.border,
  },
  tabActive:      { backgroundColor: colors.primary, borderColor: colors.primary },
  tabLabel:       { ...typography.label, color: colors.textMuted },
  tabLabelActive: { color: '#fff', fontWeight: '700' },

  chartCard:  { marginBottom: spacing.md, padding: spacing.md },
  chartTitle: { ...typography.h4, color: colors.textSecondary, marginBottom: spacing.sm },

  sectionTitle: {
    ...typography.h3,
    color:        colors.textPrimary,
    marginBottom: spacing.sm,
    marginTop:    spacing.sm,
  },

  rankRow: {
    flexDirection: 'row',
    alignItems:    'flex-start',
    gap:           spacing.sm,
    marginBottom:  spacing.sm,
    padding:       spacing.sm + 2,
  },
  rankNum:      { ...typography.label, color: colors.textMuted, width: 24, textAlign: 'center', marginTop: 4 },
  rankIcon:     { width: 36, height: 36, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  rankInfo:     { flex: 1 },
  rankTitleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  rankName:     { ...typography.body, color: colors.textPrimary },
  rankAmount:   { ...typography.h4 },
  progressBg:   { height: 5, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  rankMeta:     { ...typography.small, color: colors.textMuted, marginTop: 3 },

  insightCard:  { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.sm },
  insightText:  { flex: 1 },
  insightTitle: { ...typography.h4, color: colors.textPrimary },
  insightDesc:  { ...typography.small, color: colors.textSecondary, marginTop: 2 },
});
