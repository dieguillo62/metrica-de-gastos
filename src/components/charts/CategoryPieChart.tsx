// ============================================================
// PIE CHART — Distribución por categoría
// AGENTE 2 + AGENTE 3
// Victory Native 41 — PolarChart / Pie API (Skia)
// ============================================================

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { PolarChart, Pie } from 'victory-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, typography, spacing, radius } from '../common/theme';
import { CATEGORIES, CategoryKey } from '../../types/types';
import { formatCurrency } from '../../utils/analytics';

export interface PieSlice {
  label:    string;
  value:    number;
  color:    string;
  category: CategoryKey;
  pct:      number;
}

interface CategoryPieChartProps {
  data:    PieSlice[];
  total:   number;
  height?: number;
}

export default function CategoryPieChart({
  data,
  total,
  height = 220,
}: CategoryPieChartProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <View style={[styles.empty, { height }]}>
        <Text style={styles.emptyText}>Sin categorías este mes</Text>
      </View>
    );
  }

  const active = activeIdx !== null ? data[activeIdx] : null;

  return (
    <View style={styles.wrapper}>
      {/* Gráfico */}
      <View style={{ height, position: 'relative' }}>
        <PolarChart
          data={data}
          labelKey="label"
          valueKey="value"
          colorKey="color"
        >
          <Pie.Chart innerRadius="55%">
            {({ slice }) => (
              <Pie.Slice />
            )}
          </Pie.Chart>
        </PolarChart>

        {/* Centro — total */}
        <View style={styles.center} pointerEvents="none">
          <Text style={styles.centerLabel}>Total</Text>
          <Text style={styles.centerValue} numberOfLines={1}>
            {formatCurrency(active?.value ?? total)}
          </Text>
          {active && (
            <Text style={[styles.centerCat, { color: active.color }]}>
              {active.label}
            </Text>
          )}
        </View>
      </View>

      {/* Leyenda interactiva */}
      <View style={styles.legend}>
        {data.map((slice, i) => {
          const isActive = activeIdx === i;
          return (
            <TouchableOpacity
              key={slice.category}
              style={[styles.legendItem, isActive && styles.legendItemActive]}
              onPress={() => setActiveIdx(isActive ? null : i)}
              activeOpacity={0.7}
            >
              <View style={[styles.legendDot, { backgroundColor: slice.color }]} />
              <MaterialIcons
                name={(CATEGORIES[slice.category]?.icon ?? 'more-horiz') as keyof typeof MaterialIcons.glyphMap}
                size={13}
                color={isActive ? slice.color : colors.textMuted}
                style={{ marginRight: 2 }}
              />
              <Text style={[styles.legendLabel, isActive && { color: slice.color }]}>
                {slice.label}
              </Text>
              <Text style={styles.legendPct}>{slice.pct.toFixed(0)}%</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {},
  empty: {
    alignItems:     'center',
    justifyContent: 'center',
    backgroundColor: colors.bgInput,
    borderRadius:   radius.lg,
  },
  emptyText: { ...typography.body, color: colors.textMuted },

  // Centro del donut
  center: {
    position:       'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems:     'center',
    justifyContent: 'center',
  },
  centerLabel: { ...typography.label, color: colors.textMuted, letterSpacing: 1 },
  centerValue: {
    ...typography.h3,
    color:      colors.textPrimary,
    fontWeight: '800',
    maxWidth:   120,
  },
  centerCat: { ...typography.small, marginTop: 2 },

  // Leyenda
  legend: {
    flexDirection:  'row',
    flexWrap:       'wrap',
    gap:            spacing.xs,
    marginTop:      spacing.sm,
  },
  legendItem: {
    flexDirection:     'row',
    alignItems:        'center',
    paddingHorizontal: spacing.sm,
    paddingVertical:   spacing.xs,
    borderRadius:      radius.full,
    backgroundColor:   colors.bgInput,
    borderWidth:       1,
    borderColor:       colors.border,
    gap:               4,
  },
  legendItemActive: {
    borderColor: colors.primaryVariant,
  },
  legendDot: {
    width:        7,
    height:       7,
    borderRadius: 4,
  },
  legendLabel: { ...typography.small, color: colors.textSecondary },
  legendPct:   { ...typography.small, color: colors.textMuted, marginLeft: 2 },
});
