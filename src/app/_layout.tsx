import { AuthProvider } from '@/context/authContext';
import { AppThemeProvider, useThemeContext } from '@/context/ThemeContext';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as RouterThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { ThemedView } from '@/components/themed-view';

function RootNavigator() {
  const { colorScheme, colors, isReady } = useThemeContext();
  const baseTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  const routerTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: colors.canvas,
      card: colors.surface,
      border: colors.border,
      text: colors.text,
      primary: colors.accentText,
    },
  };

  if (!isReady) {
    return (
      <ThemedView style={styles.loading}>
        <ActivityIndicator size="large" color={colors.accentText} />
      </ThemedView>
    );
  }

  return (
    <RouterThemeProvider value={routerTheme}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registracija" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(stack)" />
      </Stack>
    </RouterThemeProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </AppThemeProvider>
  );
}