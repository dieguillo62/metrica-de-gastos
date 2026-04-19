// ============================================================
// MONTH SELECTOR — Selector de mes interactivo
// AGENTE 2 — UI Engineer
// ============================================================

import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import {
  format,
  subMonths,
  addMonths,
  parseISO,
  isFuture,
  startOfMonth,
} from 'date-fns';
import { es } from 'date-fns/locale';
import { colors, spacing, radius, typography, shadow } from './theme';

// Genera los últimos N meses hasta hoy
function buildMonthRange(count = 13): string[] {
  const months: string[] = [];
  const today = new Date();
  for (let i = count - 1; i >= 0; i--) {
    months.push(format(subMonths(today, i), 'yyyy-MM'));
  }
  return months;
}

interface MonthSelectorProps {
  selected:   string;          // 'yyyy-MM'
  onChange:   (month: string) => void;
  style?:     object;
}

export default function MonthSelector({ selected, onChange, style }: MonthSelectorProps) {
  const months     = buildMonthRange(13);
  const scrollRef  = useRef<ScrollView>(null);
  const selectedIdx = months.indexOf(selected);

  // Scroll automático al mes activo al montar
  useEffect(() => {
    if (selectedIdx >= 0) {
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          x:        Math.max(0, selectedIdx - 2) * ITEM_WIDTH,
          animated: true,
        });
      }, 100);
    }
  }, [selectedIdx]);

  const canGoNext = () => {
    const next = addMonths(parseISO(`${selected}-01`), 1);
    return !isFuture(startOfMonth(next));
  };

  const canGoPrev = () => {
    const prev = subMonths(parseISO(`${selected}-01`), 1);
    return months.includes(format(prev, 'yyyy-MM'));
  };

  const navigate = (dir: 'prev' | 'next') => {
    const base = parseISO(`${selected}-01`);
    const next = dir === 'prev' ? subMonths(base, 1) : addMonths(base, 1);
    const key  = format(next, 'yyyy-MM');
    if (months.includes(key)) onChange(key);
  };

  return (
    <View style={[styles.wrapper, style]}>
      {/* Flecha izquierda */}
      <TouchableOpacity
        onPress={() => navigate('prev')}
        disabled={!canGoPrev()}
        style={[styles.arrow, !canGoPrev() && styles.arrowDisabled]}
        hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
      >
        <MaterialIcons name="chevron-left" size={22} color={canGoPrev() ? colors.primary : colors.textMuted} />
      </TouchableOpacity>

      {/* Scroll horizontal */}
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scroll}
      >
        {months.map((m) => {
          const isActive = m === selected;
          const date     = parseISO(`${m}-01`);
          const monthStr = format(date, 'MMM', { locale: es }).toUpperCase();
          const yearStr  = format(date, 'yyyy');
          const isToday  = m === format(new Date(), 'yyyy-MM');

          return (
            <TouchableOpacity
              key={m}
              onPress={() => onChange(m)}
              style={[styles.item, isActive && styles.itemActive]}
              activeOpacity={0.7}
            >
              {isToday && !isActive && <View style={styles.todayDot} />}
              <Text style={[styles.itemMonth, isActive && styles.itemMonthActive]}>
                {monthStr}
              </Text>
              <Text style={[styles.itemYear, isActive && styles.itemYearActive]}>
                {yearStr}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Flecha derecha */}
      <TouchableOpacity
        onPress={() => navigate('next')}
        disabled={!canGoNext()}
        style={[styles.arrow, !canGoNext() && styles.arrowDisabled]}
        hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
      >
        <MaterialIcons name="chevron-right" size={22} color={canGoNext() ? colors.primary : colors.textMuted} />
      </TouchableOpacity>
    </View>
  );
}

const ITEM_WIDTH = 64;

const styles = StyleSheet.create({
  wrapper: {
    flexDirection:  'row',
    alignItems:     'center',
    backgroundColor: colors.bgCard,
    borderRadius:   radius.lg,
    borderWidth:    1,
    borderColor:    colors.border,
    paddingVertical: spacing.xs,
    ...shadow.sm,
  },

  arrow:         { paddingHorizontal: spacing.xs },
  arrowDisabled: { opacity: 0.3 },

  scroll:        { flex: 1 },
  scrollContent: { paddingHorizontal: spacing.xs, gap: spacing.xs },

  item: {
    width:          ITEM_WIDTH,
    alignItems:     'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius:   radius.md,
    position:       'relative',
  },
  itemActive: {
    backgroundColor: colors.primary,
    ...shadow.sm,
  },
  todayDot: {
    position:        'absolute',
    top:             4,
    width:           5,
    height:          5,
    borderRadius:    3,
    backgroundColor: colors.secondary,
  },
  itemMonth: {
    ...typography.label,
    color:        colors.textMuted,
    letterSpacing: 0.5,
  },
  itemMonthActive: { color: '#fff', fontWeight: '700' },
  itemYear: {
    ...typography.small,
    color:     colors.textMuted,
    marginTop: 2,
  },
  itemYearActive: { color: 'rgba(255,255,255,0.8)' },
});
