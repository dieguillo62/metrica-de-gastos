// ============================================================
// ADD EXPENSE SCREEN
// AGENTE 2 — UI Engineer
// ============================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';

import { useApp } from '../context/AppContext';
import { ExpenseInput, CATEGORIES, CategoryKey } from '../types/types';
import { colors, spacing, radius, typography } from '../components/common/theme';
import { AppInput, Button, Card } from '../components/common/UIComponents';

// ── Validación ────────────────────────────────────────────────
interface FormErrors {
  amount?:   string;
  category?: string;
}

function validate(
  amount: string,
  category: CategoryKey | null,
): FormErrors {
  const errors: FormErrors = {};
  const num = parseFloat(amount.replace(',', '.'));
  if (!amount || isNaN(num) || num <= 0) errors.amount = 'Ingresa un monto válido mayor a 0';
  if (!category) errors.category = 'Selecciona una categoría';
  return errors;
}

// ── Screen ────────────────────────────────────────────────────
export default function AddExpenseScreen() {
  const { addExpense } = useApp();

  const [amount,      setAmount]      = useState('');
  const [description, setDescription] = useState('');
  const [category,    setCategory]    = useState<CategoryKey | null>(null);
  const [date,        setDate]        = useState(format(new Date(), 'yyyy-MM-dd'));
  const [saving,      setSaving]      = useState(false);
  const [errors,      setErrors]      = useState<FormErrors>({});

  const reset = () => {
    setAmount('');
    setDescription('');
    setCategory(null);
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setErrors({});
  };

  const handleSave = async () => {
    const errs = validate(amount, category);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSaving(true);
    const input: ExpenseInput = {
      amount:      parseFloat(amount.replace(',', '.')),
      category:    category!,
      description: description.trim(),
      date,
    };

    const ok = await addExpense(input);
    setSaving(false);

    if (ok) {
      Alert.alert('✅ Guardado', 'Gasto registrado correctamente.', [
        { text: 'Agregar otro', onPress: reset },
        { text: 'Listo' },
      ]);
    } else {
      Alert.alert('Error', 'No se pudo guardar el gasto. Intenta de nuevo.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title */}
          <Text style={styles.title}>Nuevo gasto</Text>

          {/* Monto */}
          <Card style={styles.amountCard}>
            <Text style={styles.amountSymbol}>$</Text>
            <AppInput
              label="Monto"
              value={amount}
              onChangeText={(t) => {
                setAmount(t);
                if (errors.amount) setErrors((e) => ({ ...e, amount: undefined }));
              }}
              placeholder="0"
              keyboardType="numeric"
              error={errors.amount}
            />
          </Card>

          {/* Categorías */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>CATEGORÍA</Text>
            {errors.category && (
              <Text style={styles.errorText}>{errors.category}</Text>
            )}
            <View style={styles.catGrid}>
              {(Object.values(CATEGORIES)).map((cat) => {
                const selected = category === cat.key;
                return (
                  <TouchableOpacity
                    key={cat.key}
                    style={[
                      styles.catItem,
                      selected && { borderColor: cat.color, backgroundColor: cat.color + '22' },
                    ]}
                    onPress={() => {
                      setCategory(cat.key);
                      if (errors.category) setErrors((e) => ({ ...e, category: undefined }));
                    }}
                    activeOpacity={0.7}
                  >
                    <MaterialIcons
                      name={cat.icon as keyof typeof MaterialIcons.glyphMap}
                      size={22}
                      color={selected ? cat.color : colors.textMuted}
                    />
                    <Text style={[styles.catLabel, selected && { color: cat.color }]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Descripción */}
          <AppInput
            label="Descripción (opcional)"
            value={description}
            onChangeText={setDescription}
            placeholder="¿En qué gastaste?"
            multiline
          />

          {/* Fecha */}
          <AppInput
            label="Fecha"
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
          />

          {/* Botones */}
          <View style={styles.actions}>
            <Button
              label="Cancelar"
              onPress={reset}
              variant="ghost"
              style={{ flex: 1 }}
            />
            <Button
              label="Guardar gasto"
              onPress={handleSave}
              loading={saving}
              icon="save"
              style={{ flex: 2 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: colors.bg },
  scroll:  { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },

  title: { ...typography.h1, color: colors.textPrimary, marginBottom: spacing.lg, marginTop: spacing.sm },

  amountCard: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           spacing.sm,
    marginBottom:  spacing.md,
  },
  amountSymbol: { ...typography.h1, color: colors.primary, marginTop: spacing.md },

  section:      { marginBottom: spacing.md },
  sectionLabel: {
    ...typography.label,
    color:         colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom:  spacing.sm,
  },
  errorText: { ...typography.small, color: colors.error, marginBottom: spacing.xs },

  catGrid: {
    flexDirection:  'row',
    flexWrap:       'wrap',
    gap:            spacing.sm,
  },
  catItem: {
    width:          '30%',
    alignItems:     'center',
    padding:        spacing.sm,
    borderRadius:   radius.md,
    borderWidth:    1,
    borderColor:    colors.border,
    backgroundColor: colors.bgCard,
    gap:            4,
  },
  catLabel: { ...typography.label, color: colors.textSecondary, textAlign: 'center' },

  actions: {
    flexDirection: 'row',
    gap:           spacing.sm,
    marginTop:     spacing.md,
  },
});
