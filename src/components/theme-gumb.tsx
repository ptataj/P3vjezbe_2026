import { Pressable, PressableProps, StyleSheet } from 'react-native';
import { ThemedText } from './themed-text';

export interface ThemeGumbProps extends PressableProps {
  title: string;
}

export function ThemeGumb({ title, style, ...props }: ThemeGumbProps) {
  return (
    <Pressable
      style={(state) => [
        styles.gumb,
        state.pressed && styles.pressed,
        typeof style === 'function' ? style(state) : style,
      ]}
      {...props}
    >
      <ThemedText style={styles.tekst}>{title}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gumb: {
    backgroundColor: '#007AFF',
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
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});