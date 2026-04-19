// ============================================================
// BAR CHART — Gastos diarios del mes
// AGENTE 2 + AGENTE 3
// Victory Native 41 — CartesianChart API (Skia)
// ============================================================

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CartesianChart, Bar, useChartPressState } from 'victory-native';
import { useFont } from '@shopify/react-native-skia';
import { colors, typography, spacing, radius } from '../common/theme';
import { formatCurrency } from '../../utils/analytics';

interface BarDataPoint {
  day:   number;   // 1-31
  total: number;
  label: string;   // 'dd MMM'
}

interface ExpenseBarChartProps {
  data:   BarDataPoint[];
  height?: number;
}

export default function ExpenseBarChart({
  data,
  height = 200,
}: ExpenseBarChartProps) {
  const { state, isActive } = useChartPressState({ x: 0, y: { total: 0 } });

  // Valor activo en el tooltip
  const activeTotal = isActive ? state.y.total.value : null;

  if (!data || data.length === 0) {
    return (
      <View style={[styles.empty, { height }]}>
        <Text style={styles.emptyText}>Sin datos para graficar</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      {/* Tooltip */}
      {isActive && activeTotal !== null && (
        <View style={styles.tooltip}>
          <Text style={styles.tooltipValue}>{formatCurrency(activeTotal)}</Text>
        </View>
      )}

      <CartesianChart
        data={data}
        xKey="day"
        yKeys={['total']}
        domainPadding={{ left: 16, right: 16 }}
        chartPressState={state}
        axisOptions={{
          font:           null,
          labelColor:     colors.textMuted,
          lineColor:      colors.border,
          tickCount:      { x: 7, y: 4 },
          formatXLabel:   (v) => {
            const pt = data.find((d) => d.day === v);
            return pt?.label ?? `${v}`;
          },
          formatYLabel:   (v) =>
            v >= 1_000_000
              ? `${(v / 1_000_000).toFixed(1)}M`
              : v >= 1_000
              ? `${(v / 1_000).toFixed(0)}k`
              : `${v}`,
        }}
      >
        {({ points, chartBounds }) => (
          <Bar
            points={points.total}
            chartBounds={chartBounds}
            color={colors.primary}
            roundedCorners={{ topLeft: 4, topRight: 4 }}
            animate={{ type: 'spring', duration: 400 }}
          />
        )}
      </CartesianChart>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'relative' },
  empty: {
    alignItems:     'center',
    justifyContent: 'center',
    backgroundColor: colors.bgInput,
    borderRadius:   radius.lg,
  },
  emptyText: { ...typography.body, color: colors.textMuted },
  tooltip: {
    position:        'absolute',
    top:             -8,
    alignSelf:       'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical:   spacing.xs,
    borderRadius:    radius.sm,
    zIndex:          10,
  },
  tooltipValue: { ...typography.label, color: '#fff', fontWeight: '700' },
});
