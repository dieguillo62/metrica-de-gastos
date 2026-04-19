// ============================================================
// TREND LINE CHART — Historial 12 meses
// AGENTE 2 + AGENTE 3
// Victory Native 41 — CartesianChart / Line API (Skia)
// ============================================================

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CartesianChart, Line, Area } from 'victory-native';
import { LinearGradient, vec } from '@shopify/react-native-skia';
import { colors, typography, spacing, radius } from '../common/theme';

interface TrendPoint {
  idx:   number;   // 0-11
  total: number;
  label: string;   // 'MMM'
}

interface TrendLineChartProps {
  data:    TrendPoint[];
  height?: number;
}

export default function TrendLineChart({
  data,
  height = 180,
}: TrendLineChartProps) {
  if (!data || data.length === 0) {
    return (
      <View style={[styles.empty, { height }]}>
        <Text style={styles.emptyText}>Sin historial disponible</Text>
      </View>
    );
  }

  return (
    <View style={{ height }}>
      <CartesianChart
        data={data}
        xKey="idx"
        yKeys={['total']}
        domainPadding={{ top: 20, bottom: 0 }}
        axisOptions={{
          font:          null,
          labelColor:    colors.textMuted,
          lineColor:     colors.border,
          tickCount:     { x: Math.min(data.length, 6), y: 4 },
          formatXLabel:  (v) => data[v]?.label ?? '',
          formatYLabel:  (v) =>
            v >= 1_000_000
              ? `${(v / 1_000_000).toFixed(1)}M`
              : v >= 1_000
              ? `${(v / 1_000).toFixed(0)}k`
              : `${v}`,
        }}
      >
        {({ points, chartBounds }) => (
          <>
            <Area
              points={points.total}
              y0={chartBounds.bottom}
              animate={{ type: 'timing', duration: 500 }}
              connectMissingData
            >
              <LinearGradient
                start={vec(0, chartBounds.top)}
                end={vec(0, chartBounds.bottom)}
                colors={[colors.primary + 'AA', colors.primary + '00']}
              />
            </Area>
            <Line
              points={points.total}
              color={colors.primary}
              strokeWidth={2.5}
              animate={{ type: 'timing', duration: 500 }}
              connectMissingData
            />
          </>
        )}
      </CartesianChart>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems:     'center',
    justifyContent: 'center',
    backgroundColor: colors.bgInput,
    borderRadius:   radius.lg,
  },
  emptyText: { ...typography.body, color: colors.textMuted },
});
