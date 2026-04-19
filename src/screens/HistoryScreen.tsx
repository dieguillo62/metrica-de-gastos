// ============================================================
// HISTORY SCREEN — Fase 4 con filtros avanzados
// AGENTE 2 — UI Engineer
// ============================================================

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  StatusBar,
  ScrollView,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { useApp } from '../context/AppContext';
import { Expense, CATEGORIES, CategoryKey } from '../types/types';
import { colors, spacing, radius, typography, shadow } from '../components/common/theme';
import { Card, LoadingScreen, EmptyState } from '../components/common/UIComponents';
import MonthSelector from '../components/common/MonthSelector';
import { formatCurrency, groupExpensesByDate } from '../utils/analytics';

// ── Filtros ───────────────────────────────────────────────────
interface Filters {
  search:   string;
  category: CategoryKey | 'todas';
  sort:     'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';
}

const SORT_OPTIONS: { key: Filters['sort']; label: string }[] = [
  { key: 'date_desc',   label: 'Más recientes' },
  { key: 'date_asc',    label: 'Más antiguos' },
  { key: 'amount_desc', label: 'Mayor monto' },
  { key: 'amount_asc',  label: 'Menor monto' },
];

export default function HistoryScreen() {
  const { expenses, isLoading, deleteExpense, selectedMonth, setMonth } = useApp();

  const [filters, setFilters] = useState<Filters>({
    search:   '',
    category: 'todas',
    sort:     'date_desc',
  });
  const [showFilters, setShowFilters] = useState(false);

  // Aplicar filtros
  const filtered = useMemo(() => {
    let list = [...expenses];

    // Búsqueda por texto
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          CATEGORIES[e.category]?.label.toLowerCase().includes(q),
      );
    }

    // Filtro categoría
    if (filters.category !== 'todas') {
      list = list.filter((e) => e.category === filters.category);
    }

    // Ordenamiento
    list.sort((a, b) => {
      switch (filters.sort) {
        case 'date_desc':   return b.date.localeCompare(a.date);
        case 'date_asc':    return a.date.localeCompare(b.date);
        case 'amount_desc': return b.amount - a.amount;
        case 'amount_asc':  return a.amount - b.amount;
        default:            return 0;
      }
    });

    return list;
  }, [expenses, filters]);

  const handleDelete = useCallback(
    (expense: Expense) => {
      const cat = CATEGORIES[expense.category];
      Alert.alert(
        'Eliminar gasto',
        `¿Eliminar "${expense.description || cat?.label}" por ${formatCurrency(expense.amount)}?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Eliminar', style: 'destructive', onPress: () => deleteExpense(expense.id) },
        ],
      );
    },
    [deleteExpense],
  );

  const totalFiltered = filtered.reduce((s, e) => s + e.amount, 0);
  const activeFilterCount =
    (filters.search ? 1 : 0) +
    (filters.category !== 'todas' ? 1 : 0) +
    (filters.sort !== 'date_desc' ? 1 : 0);

  // Agrupar para FlatList
  const grouped = useMemo(() => {
    if (filters.sort === 'amount_desc' || filters.sort === 'amount_asc') {
      // Sin agrupación por fecha cuando se ordena por monto
      return null;
    }
    return groupExpensesByDate(filtered);
  }, [filtered, filters.sort]);

  type ListItem =
    | { type: 'header';  date: string; total: number }
    | { type: 'expense'; data: Expense };

  const listData = useMemo<ListItem[]>(() => {
    if (!grouped) {
      return filtered.map((e) => ({ type: 'expense', data: e }));
    }
    const sortedDates = Object.keys(grouped).sort((a, b) =>
      filters.sort === 'date_asc' ? a.localeCompare(b) : b.localeCompare(a),
    );
    const items: ListItem[] = [];
    for (const date of sortedDates) {
      const dayItems = grouped[date];
      items.push({ type: 'header', date, total: dayItems.reduce((s, e) => s + e.amount, 0) });
      dayItems.forEach((e) => items.push({ type: 'expense', data: e }));
    }
    return items;
  }, [grouped, filtered, filters.sort]);

  if (isLoading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      {/* Header fijo */}
      <View style={styles.header}>
        <Text style={styles.title}>Historial</Text>
        <TouchableOpacity
          style={[styles.filterBtn, activeFilterCount > 0 && styles.filterBtnActive]}
          onPress={() => setShowFilters((v) => !v)}
        >
          <MaterialIcons name="tune" size={18} color={activeFilterCount > 0 ? colors.primary : colors.textSecondary} />
          {activeFilterCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Month selector */}
      <View style={styles.monthWrap}>
        <MonthSelector selected={selectedMonth} onChange={setMonth} />
      </View>

      {/* Panel de filtros */}
      {showFilters && (
        <View style={styles.filterPanel}>
          {/* Búsqueda */}
          <View style={styles.searchRow}>
            <MaterialIcons name="search" size={18} color={colors.textMuted} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              value={filters.search}
              onChangeText={(t) => setFilters((f) => ({ ...f, search: t }))}
              placeholder="Buscar gasto..."
              placeholderTextColor={colors.textMuted}
            />
            {filters.search.length > 0 && (
              <TouchableOpacity onPress={() => setFilters((f) => ({ ...f, search: '' }))}>
                <MaterialIcons name="close" size={16} color={colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Categorías */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {(['todas', ...Object.keys(CATEGORIES)] as (CategoryKey | 'todas')[]).map((key) => {
              const isActive = filters.category === key;
              const cat      = key !== 'todas' ? CATEGORIES[key as CategoryKey] : null;
              return (
                <TouchableOpacity
                  key={key}
                  style={[
                    styles.catChip,
                    isActive && { backgroundColor: (cat?.color ?? colors.primary) + '33', borderColor: cat?.color ?? colors.primary },
                  ]}
                  onPress={() => setFilters((f) => ({ ...f, category: key }))}
                >
                  {cat && (
                    <MaterialIcons
                      name={cat.icon as keyof typeof MaterialIcons.glyphMap}
                      size={13}
                      color={isActive ? cat.color : colors.textMuted}
                    />
                  )}
                  <Text style={[styles.catChipLabel, isActive && { color: cat?.color ?? colors.primary }]}>
                    {cat?.label ?? 'Todas'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Ordenamiento */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortScroll}>
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[styles.sortChip, filters.sort === opt.key && styles.sortChipActive]}
                onPress={() => setFilters((f) => ({ ...f, sort: opt.key }))}
              >
                <Text style={[styles.sortChipLabel, filters.sort === opt.key && styles.sortChipLabelActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Resumen */}
      <View style={styles.summary}>
        <Text style={styles.summaryCount}>{filtered.length} gastos</Text>
        <Text style={styles.summaryTotal}>{formatCurrency(totalFiltered)}</Text>
      </View>

      {/* Lista */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="search-off"
          title="Sin resultados"
          subtitle="Prueba con otros filtros"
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
                <View style={[styles.catIconWrap, { backgroundColor: (cat?.color ?? '#888') + '22' }]}>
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
                  <Text style={styles.expenseMeta}>
                    {cat?.label ?? expense.category} · {format(new Date(expense.date + 'T12:00:00'), 'dd MMM', { locale: es })}
                  </Text>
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
    paddingHorizontal: spacing.md,
    paddingTop:     spacing.md,
    paddingBottom:  spacing.xs,
  },
  title: { ...typography.h1, color: colors.textPrimary },

  filterBtn: {
    width:           38,
    height:          38,
    backgroundColor: colors.bgCard,
    borderRadius:    radius.md,
    alignItems:      'center',
    justifyContent:  'center',
    borderWidth:     1,
    borderColor:     colors.border,
  },
  filterBtnActive: { borderColor: colors.primary },
  filterBadge: {
    position:        'absolute',
    top:             -4,
    right:           -4,
    width:           16,
    height:          16,
    borderRadius:    8,
    backgroundColor: colors.primary,
    alignItems:      'center',
    justifyContent:  'center',
  },
  filterBadgeText: { ...typography.label, color: '#fff', fontSize: 9 },

  monthWrap: { paddingHorizontal: spacing.md, marginBottom: spacing.sm },

  // Filter panel
  filterPanel: {
    backgroundColor: colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical:   spacing.sm,
    gap:               spacing.sm,
  },
  searchRow: {
    flexDirection:  'row',
    alignItems:     'center',
    marginHorizontal: spacing.md,
    backgroundColor: colors.bgInput,
    borderRadius:   radius.md,
    paddingHorizontal: spacing.sm,
    borderWidth:    1,
    borderColor:    colors.border,
    gap:            spacing.xs,
  },
  searchIcon:  {},
  searchInput: { flex: 1, ...typography.body, color: colors.textPrimary, paddingVertical: spacing.sm },

  catScroll:  { paddingHorizontal: spacing.md },
  sortScroll: { paddingHorizontal: spacing.md },

  catChip: {
    flexDirection:     'row',
    alignItems:        'center',
    paddingHorizontal: spacing.sm,
    paddingVertical:   spacing.xs,
    borderRadius:      radius.full,
    borderWidth:       1,
    borderColor:       colors.border,
    backgroundColor:   colors.bgInput,
    marginRight:       spacing.xs,
    gap:               4,
  },
  catChipLabel: { ...typography.label, color: colors.textMuted },

  sortChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical:   spacing.xs,
    borderRadius:      radius.full,
    borderWidth:       1,
    borderColor:       colors.border,
    backgroundColor:   colors.bgInput,
    marginRight:       spacing.xs,
  },
  sortChipActive:      { backgroundColor: colors.primary, borderColor: colors.primary },
  sortChipLabel:       { ...typography.label, color: colors.textMuted },
  sortChipLabelActive: { color: '#fff' },

  // Summary bar
  summary: {
    flexDirection:     'row',
    justifyContent:    'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical:   spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summaryCount: { ...typography.small, color: colors.textMuted },
  summaryTotal: { ...typography.label, color: colors.primary },

  listContent: { padding: spacing.md, paddingTop: spacing.sm },

  dateHeader: {
    flexDirection:   'row',
    justifyContent:  'space-between',
    alignItems:      'center',
    paddingVertical: spacing.xs,
    marginTop:       spacing.xs,
  },
  dateLabel:      { ...typography.label, color: colors.textSecondary, textTransform: 'capitalize' },
  dateTotalLabel: { ...typography.label, color: colors.primary },

  expenseCard: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            spacing.sm,
    marginBottom:   spacing.xs,
    padding:        spacing.sm + 2,
  },
  catIconWrap: { width: 38, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  expenseInfo:   { flex: 1 },
  expenseDesc:   { ...typography.body, color: colors.textPrimary },
  expenseMeta:   { ...typography.small, color: colors.textMuted, marginTop: 2 },
  expenseAmount: { ...typography.h4 },
  deleteBtn:     { padding: spacing.xs },
});
