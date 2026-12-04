import { forwardRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  TextInput,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type TextInputInstance,
  type TextInputProps,
  type ViewStyle,
  View,
  type ViewProps,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useThemeContext } from '@/context/ThemeContext';
import { radii, spacing } from '@/theme/tokens';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost';

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  variant = 'primary',
  loading = false,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const { colors } = useThemeContext();
  const backgrounds = {
    primary: colors.accent,
    secondary: colors.surfaceMuted,
    destructive: colors.danger,
    ghost: 'transparent',
  };
  const foregrounds = {
    primary: colors.onAccent,
    secondary: colors.text,
    destructive: colors.canvas,
    ghost: colors.accentText,
  };

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: disabled ? colors.disabled : backgrounds[variant] },
        variant === 'ghost' && { borderWidth: 1, borderColor: colors.border },
        pressed && !disabled && !loading && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foregrounds[variant]} />
      ) : (
        <ThemedText style={{ color: disabled ? colors.disabledText : foregrounds[variant], fontWeight: '700' }}>
          {label}
        </ThemedText>
      )}
    </Pressable>
  );
}

interface CardProps extends ViewProps {
  raised?: boolean;
}

export function Card({ children, raised = false, style, ...props }: CardProps) {
  const { colors } = useThemeContext();
  return (
    <ThemedView
      {...props}
      style={[
        styles.card,
        {
          backgroundColor: raised ? colors.surfaceRaised : colors.surface,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {children}
    </ThemedView>
  );
}

interface InputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
}

export const Input = forwardRef<TextInputInstance, InputProps>(function Input(
  { label, error, style, containerStyle, accessibilityHint, ...props },
  ref
) {
  const { colors } = useThemeContext();
  const accessibilityLabel = props.accessibilityLabel ?? label;
  return (
    <View style={[styles.inputGroup, containerStyle]}>
      <ThemedText style={styles.inputLabel}>{label}</ThemedText>
      <TextInput
        ref={ref}
        {...props}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={error ? `${accessibilityHint ?? ''} ${error}`.trim() : accessibilityHint}
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.input,
            borderColor: error ? colors.danger : colors.border,
          },
          style,
        ]}
      />
      {error ? (
        <ThemedText accessibilityRole="alert" style={{ color: colors.danger }}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
});

interface ScreenContainerProps extends ViewProps {
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
}

export function ScreenContainer({
  children,
  edges = ['top', 'left', 'right'],
  contentStyle,
  style,
  ...props
}: ScreenContainerProps) {
  const { colors } = useThemeContext();
  return (
    <SafeAreaView
      {...props}
      edges={edges}
      style={[styles.screen, { backgroundColor: colors.canvas }, style]}
    >
      <View style={[styles.screenContent, contentStyle]}>{children}</View>
    </SafeAreaView>
  );
}

interface SkeletonProps extends ViewProps {
  width?: ViewStyle['width'];
  height?: number;
}

export function Skeleton({ width = '100%', height = 18, style, ...props }: SkeletonProps) {
  const { colors } = useThemeContext();
  return (
    <View
      {...props}
      accessible
      accessibilityLabel="Sadržaj se učitava"
      accessibilityRole="progressbar"
      style={[{ width, height, backgroundColor: colors.surfaceMuted, borderRadius: radii.sm }, style]}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
  card: {
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  inputGroup: {
    gap: spacing.xs,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
  } satisfies TextStyle,
  screen: {
    flex: 1,
  },
  screenContent: {
    flex: 1,
  },
});
