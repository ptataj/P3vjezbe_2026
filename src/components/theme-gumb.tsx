import { Pressable, PressableProps, StyleSheet } from 'react-native';
import { ThemedText } from './themed-text';
import { useTheme } from '@/hooks/use-theme';

export interface ThemeGumbProps extends PressableProps {
  title: string;
}

export function ThemeGumb({ title, style, ...props }: ThemeGumbProps) {
  const colors = useTheme();
  return (
    <Pressable
      style={(state) => [
        styles.gumb,
        { backgroundColor: colors.accent, borderColor: colors.border },
        state.pressed && styles.pressed,
        typeof style === 'function' ? style(state) : style,
      ]}
      {...props}
    >
      <ThemedText style={[styles.tekst, { color: colors.onAccent }]}>{title}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gumb: {
    minHeight: 48,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  tekst: {
    fontSize: 16,
    fontWeight: '600',
  },
});