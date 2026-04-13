// ============================================================
// COMPONENTES REUTILIZABLES — MÉTRICA DE GASTOS
// AGENTE 2 — UI Engineer
// ============================================================

import React, { ReactNode } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, spacing, radius, typography, shadow } from './theme';

// ── Card ──────────────────────────────────────────────────────
interface CardProps {
  children: ReactNode;
  style?: ViewStyle;
}
export function Card({ children, style }: CardProps) {
  return (
    <View style={[styles.card, shadow.sm, style]}>
      {children}
    </View>
  );
}

// ── Button ────────────────────────────────────────────────────
interface ButtonProps {
  label:     string;
  onPress:   () => void;
  variant?:  'primary' | 'secondary' | 'ghost' | 'danger';
  loading?:  boolean;
  disabled?: boolean;
  icon?:     string;
  style?:    ViewStyle;
}
export function Button({
  label,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  icon,
  style,
}: ButtonProps) {
  const btnStyle = [
    styles.btn,
    variant === 'primary'   && styles.btnPrimary,
    variant === 'secondary' && styles.btnSecondary,
    variant === 'ghost'     && styles.btnGhost,
    variant === 'danger'    && styles.btnDanger,
    (disabled || loading)   && styles.btnDisabled,
    style,
  ];

  const txtStyle: TextStyle = {
    ...styles.btnText,
    ...(variant === 'ghost' ? { color: colors.textSecondary } : {}),
    ...(variant === 'danger' ? { color: '#fff' } : {}),
  };

  return (
    <TouchableOpacity
      style={btnStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <>
          {icon && (
            <MaterialIcons
              name={icon as keyof typeof MaterialIcons.glyphMap}
              size={18}
              color="#fff"
              style={{ marginRight: 6 }}
            />
          )}
          <Text style={txtStyle}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

// ── TextInput estilizado ──────────────────────────────────────
interface InputProps {
  label?:       string;
  value:        string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'email-address';
  multiline?:   boolean;
  error?:       string;
}
export function AppInput({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline,
  error,
}: InputProps) {
  return (
    <View style={styles.inputWrapper}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        style={[
          styles.input,
          multiline && { height: 80, textAlignVertical: 'top' },
          error && { borderColor: colors.error },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        keyboardType={keyboardType}
        multiline={multiline}
      />
      {error && <Text style={styles.inputError}>{error}</Text>}
    </View>
  );
}

// ── Badge de categoría ────────────────────────────────────────
interface BadgeProps {
  label: string;
  color: string;
  icon?:  string;
}
export function CategoryBadge({ label, color, icon }: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: color + '22' }]}>
      {icon && (
        <MaterialIcons
          name={icon as keyof typeof MaterialIcons.glyphMap}
          size={12}
          color={color}
          style={{ marginRight: 4 }}
        />
      )}
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

// ── Loading screen ────────────────────────────────────────────
export function LoadingScreen() {
  return (
    <View style={styles.loadingScreen}>
      <ActivityIndicator color={colors.primary} size="large" />
      <Text style={styles.loadingText}>Cargando...</Text>
    </View>
  );
}

// ── Empty state ───────────────────────────────────────────────
interface EmptyStateProps {
  icon?:    string;
  title:    string;
  subtitle?: string;
}
export function EmptyState({ icon = 'inbox', title, subtitle }: EmptyStateProps) {
  return (
    <View style={styles.emptyState}>
      <MaterialIcons name={icon as keyof typeof MaterialIcons.glyphMap} size={56} color={colors.textMuted} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle && <Text style={styles.emptySubtitle}>{subtitle}</Text>}
    </View>
  );
}

// ── Separador ─────────────────────────────────────────────────
export function Divider({ style }: { style?: ViewStyle }) {
  return <View style={[styles.divider, style]} />;
}

// ── Stat card ─────────────────────────────────────────────────
interface StatCardProps {
  label:    string;
  value:    string;
  icon:     string;
  color?:   string;
  style?:   ViewStyle;
}
export function StatCard({ label, value, icon, color = colors.primary, style }: StatCardProps) {
  return (
    <Card style={[styles.statCard, style]}>
      <View style={[styles.statIconContainer, { backgroundColor: color + '22' }]}>
        <MaterialIcons
          name={icon as keyof typeof MaterialIcons.glyphMap}
          size={22}
          color={color}
        />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Card>
  );
}

// ── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Card
  card: {
    backgroundColor: colors.bgCard,
    borderRadius:    radius.lg,
    padding:         spacing.md,
    borderWidth:     1,
    borderColor:     colors.border,
  },

  // Button
  btn: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    paddingVertical:   spacing.sm + 4,
    paddingHorizontal: spacing.lg,
    borderRadius:      radius.md,
    minHeight:         48,
  },
  btnPrimary:   { backgroundColor: colors.primary },
  btnSecondary: { backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.primaryVariant },
  btnGhost:     { backgroundColor: 'transparent' },
  btnDanger:    { backgroundColor: colors.error },
  btnDisabled:  { opacity: 0.4 },
  btnText: {
    ...typography.h4,
    color: '#fff',
  },

  // Input
  inputWrapper: { marginBottom: spacing.md },
  inputLabel: {
    ...typography.label,
    color:         colors.textSecondary,
    marginBottom:  spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: colors.bgInput,
    borderRadius:    radius.md,
    borderWidth:     1,
    borderColor:     colors.border,
    padding:         spacing.md,
    color:           colors.textPrimary,
    ...typography.body,
    minHeight:       48,
  },
  inputError: {
    ...typography.small,
    color:     colors.error,
    marginTop: spacing.xs,
  },

  // Badge
  badge: {
    flexDirection:     'row',
    alignItems:        'center',
    paddingHorizontal: spacing.sm,
    paddingVertical:   spacing.xs,
    borderRadius:      radius.full,
  },
  badgeText: {
    ...typography.label,
    textTransform: 'capitalize',
  },

  // Loading
  loadingScreen: {
    flex:            1,
    backgroundColor: colors.bg,
    alignItems:      'center',
    justifyContent:  'center',
    gap:             spacing.md,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
  },

  // Empty state
  emptyState: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'center',
    padding:        spacing.xxl,
    gap:            spacing.sm,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.textSecondary,
  },
  emptySubtitle: {
    ...typography.body,
    color:     colors.textMuted,
    textAlign: 'center',
  },

  // Divider
  divider: {
    height:          1,
    backgroundColor: colors.border,
    marginVertical:  spacing.sm,
  },

  // Stat card
  statCard: {
    alignItems:  'center',
    padding:     spacing.md,
    gap:         spacing.xs,
    minWidth:    100,
  },
  statIconContainer: {
    width:          44,
    height:         44,
    borderRadius:   radius.md,
    alignItems:     'center',
    justifyContent: 'center',
    marginBottom:   spacing.xs,
  },
  statValue: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  statLabel: {
    ...typography.small,
    color: colors.textSecondary,
  },
});
