import { Pressable, StyleSheet, View } from 'react-native';
import { Href, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeContext } from '@/context/ThemeContext';
import { ThemedText } from './themed-text';

export interface AnimatedFABProps {
  href: Href;
  text: string;
  icon?: string;
}

export function AnimatedFAB({ href, text, icon = '➕' }: AnimatedFABProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useThemeContext();

  return (
    <View style={[styles.container, { bottom: insets.bottom + 16 }]}>
      <Pressable
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.accent, shadowColor: colors.shadow },
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel={text}
        accessibilityHint="Otvori obrazac za dodavanje osobe"
        onPress={() => router.push(href)}
      >
        <ThemedText style={[styles.icon, { color: colors.onAccent }]}>{icon}</ThemedText>
        <ThemedText style={[styles.label, { color: colors.onAccent }]}>{text}</ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 20,
    zIndex: 99,
  },
  button: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    elevation: 8,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  pressed: {
    opacity: 0.82,
  },
  icon: {
    fontSize: 18,
    lineHeight: 22,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
  },
});
