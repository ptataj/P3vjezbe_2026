import { Stack } from 'expo-router';
import { useTheme } from '@/hooks/use-theme';

export default function StackLayout() {
  const colors = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'Natrag',
        headerStyle: { backgroundColor: colors.canvas },
        headerTintColor: colors.accentText,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      <Stack.Screen name="osoba-add" options={{ title: 'Dodaj osobu' }} />
      <Stack.Screen name="osoba-edit" options={{ title: 'Uredi osobu' }} />
    </Stack>
  );
}