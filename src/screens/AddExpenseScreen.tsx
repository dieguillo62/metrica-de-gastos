// ============================================================
// ADD EXPENSE SCREEN — Con error handling visual mejorado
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
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { format } from 'date-fns';

import { useApp } from '../context/AppContext';
import { ExpenseInput, CATEGORIES, CategoryKey } from '../types/types';
import { colors, spacing, radius, typography, shadow } from '../components/common/theme';
import { AppInput, Button, Card } from '../components/common/UIComponents';

// ── Tipos de estado del formulario ───────────────────────────
type SaveStatus = 'idle' | 'saving' | 'success' | 'error';

interface FormErrors {
  amount?:   string;
  category?: string;
  date?:     string;
}

function validateForm(
  amount:   string,
  category: CategoryKey | null,
  date:     string,
): FormErrors {
  const errors: FormErrors = {};
  const num = parseFloat(amount.replace(',', '.').replace(/\./g, '').replace(',', '.'));
  if (!amount.trim() || isNaN(num) || num <= 0) {
    errors.amount = 'Ingresa un monto válido mayor a 0';
  }
  if (!category) {
    errors.category = 'Selecciona una categoría';
  }
  if (!date.match(/^\d{4}-\d{2}-\d{2}$/)) {
    errors.date = 'Formato de fecha: YYYY-MM-DD';
  }
  return errors;
}

// ── Banner de estado ──────────────────────────────────────────
function StatusBanner({ status, errorMsg }: { status: SaveStatus; errorMsg: string }) {
  if (status === 'idle' || status === 'saving') return null;

  const isError = status === 'error';
  return (
    <View style={[styles.banner, isError ? styles.bannerError : styles.bannerSuccess]}>
      <MaterialIcons
        name={isError ? 'error-outline' : 'check-circle'}
        size={20}
        color={isError ? colors.error : colors.success}
      />
      <View style={styles.bannerText}>
        <Text style={[styles.bannerTitle, { color: isError ? colors.error : colors.success }]}>
          {isError ? 'Error al guardar' : '¡Gasto guardado!'}
        </Text>
        {isError && (
          <Text style={styles.bannerDetail}>{errorMsg}</Text>
        )}
      </View>
    </View>
  );
}

// ── Screen ────────────────────────────────────────────────────
export default function AddExpenseScreen() {
  const { addExpense } = useApp();

  const [amount,      setAmount]      = useState('');
  const [description, setDescription] = useState('');
  const [category,    setCategory]    = useState<CategoryKey | null>(null);
  const [date,        setDate]        = useState(format(new Date(), 'yyyy-MM-dd'));
  const [errors,      setErrors]      = useState<FormErrors>({});
  const [saveStatus,  setSaveStatus]  = useState<SaveStatus>('idle');
  const [errorMsg,    setErrorMsg]    = useState('');

  const resetForm = () => {
    setAmount('');
    setDescription('');
    setCategory(null);
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setErrors({});
    setSaveStatus('idle');
    setErrorMsg('');
  };

  const handleSave = async () => {
    // Validar
    const validationErrors = validateForm(amount, category, date);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaveStatus('saving');
    setErrors({});

    try {
      const numericAmount = parseFloat(
        amount.replace(/[^0-9.,]/g, '').replace(',', '.'),
      );

      const input: ExpenseInput = {
        amount:      numericAmount,
        category:    category!,
        description: description.trim(),
        date,
      };

      const ok = await addExpense(input);

      if (ok) {
        setSaveStatus('success');
        // Auto-reset tras 2 segundos para poder agregar otro
        setTimeout(() => {
          resetForm();
        }, 2000);
      } else {
        setSaveStatus('error');
        setErrorMsg(
          'No se pudo guardar en la base de datos. Verifica que la app tenga permisos de almacenamiento.',
        );
      }
    } catch (e: unknown) {
      setSaveStatus('error');
      const msg = e instanceof Error ? e.message : String(e);

      // Detectar error de crypto específicamente
      if (msg.toLowerCase().includes('crypto') || msg.toLowerCase().includes('random')) {
        setErrorMsg(
          'Error de cifrado (crypto). Reinicia la app con: npx expo start -c',
        );
      } else {
        setErrorMsg(`Error inesperado: ${msg}`);
      }
    }
  };

  const isSaving = saveStatus === 'saving';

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
          <Text style={styles.title}>Nuevo gasto</Text>

          {/* Banner de estado (éxito o error) */}
          <StatusBanner status={saveStatus} errorMsg={errorMsg} />

          {/* Monto */}
          <Card style={styles.amountCard}>
            <Text style={styles.amountSymbol}>$</Text>
            <AppInput
              label="Monto"
              value={amount}
              onChangeText={(t) => {
                setAmount(t);
                if (errors.amount) setErrors((e) => ({ ...e, amount: undefined }));
                if (saveStatus !== 'idle') setSaveStatus('idle');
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
              <View style={styles.inlineError}>
                <MaterialIcons name="error-outline" size={14} color={colors.error} />
                <Text style={styles.inlineErrorText}>{errors.category}</Text>
              </View>
            )}
            <View style={styles.catGrid}>
              {Object.values(CATEGORIES).map((cat) => {
                const selected = category === cat.key;
                return (
                  <TouchableOpacity
                    key={cat.key}
                    style={[
                      styles.catItem,
                      selected && {
                        borderColor:     cat.color,
                        backgroundColor: cat.color + '22',
                      },
                    ]}
                    onPress={() => {
                      setCategory(cat.key);
                      if (errors.category) setErrors((e) => ({ ...e, category: undefined }));
                      if (saveStatus !== 'idle') setSaveStatus('idle');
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
            onChangeText={(t) => {
              setDate(t);
              if (errors.date) setErrors((e) => ({ ...e, date: undefined }));
            }}
            placeholder="YYYY-MM-DD"
            error={errors.date}
          />

          {/* Acciones */}
          <View style={styles.actions}>
            <Button
              label="Limpiar"
              onPress={resetForm}
              variant="ghost"
              style={{ flex: 1 }}
              disabled={isSaving}
            />
            <Button
              label={isSaving ? 'Guardando…' : 'Guardar gasto'}
              onPress={handleSave}
              loading={isSaving}
              icon={isSaving ? undefined : 'save'}
              style={{ flex: 2 }}
              disabled={isSaving}
            />
          </View>

          {/* Diagnóstico rápido si hay error */}
          {saveStatus === 'error' && (
            <Card style={styles.diagCard}>
              <Text style={styles.diagTitle}>
                <MaterialIcons name="build" size={13} color={colors.warning} /> Pasos de diagnóstico
              </Text>
              <Text style={styles.diagStep}>1. Verifica que instalaste: npx expo install react-native-get-random-values</Text>
              <Text style={styles.diagStep}>2. Reinicia con caché limpio: npx expo start -c</Text>
              <Text style={styles.diagStep}>3. Confirma que App.tsx importa el polyfill en línea 1</Text>
            </Card>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: colors.bg },
  scroll:  { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xxl },

  title: {
    ...typography.h1,
    color:        colors.textPrimary,
    marginBottom: spacing.md,
    marginTop:    spacing.sm,
  },

  // Banner de estado
  banner: {
    flexDirection:  'row',
    alignItems:     'flex-start',
    gap:            spacing.sm,
    padding:        spacing.md,
    borderRadius:   radius.md,
    borderWidth:    1,
    marginBottom:   spacing.md,
  },
  bannerError:   { backgroundColor: colors.error   + '15', borderColor: colors.error   + '55' },
  bannerSuccess: { backgroundColor: colors.success + '15', borderColor: colors.success + '55' },
  bannerText:    { flex: 1 },
  bannerTitle:   { ...typography.h4 },
  bannerDetail:  { ...typography.small, color: colors.textSecondary, marginTop: 2 },

  // Monto
  amountCard: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           spacing.sm,
    marginBottom:  spacing.md,
  },
  amountSymbol: { ...typography.h1, color: colors.primary, marginTop: spacing.md },

  // Categorías
  section:      { marginBottom: spacing.md },
  sectionLabel: {
    ...typography.label,
    color:         colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom:  spacing.sm,
  },
  inlineError: {
    flexDirection:  'row',
    alignItems:     'center',
    gap:            4,
    marginBottom:   spacing.xs,
  },
  inlineErrorText: { ...typography.small, color: colors.error },
  catGrid: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    gap:           spacing.sm,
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

  // Acciones
  actions: {
    flexDirection: 'row',
    gap:           spacing.sm,
    marginTop:     spacing.md,
  },

  // Diagnóstico
  diagCard: {
    marginTop:   spacing.md,
    borderColor: colors.warning + '55',
    gap:         spacing.xs,
  },
  diagTitle: { ...typography.label, color: colors.warning, marginBottom: spacing.xs },
  diagStep:  { ...typography.small, color: colors.textSecondary },
});
