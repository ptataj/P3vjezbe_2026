import { Button, Card, ScreenContainer } from '@/components/ui-primitives';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/context/authContext';
import { useThemeContext, type ThemeMode } from '@/context/ThemeContext';
import { radii, spacing } from '@/theme/tokens';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

const themeModes: { value: ThemeMode; label: string }[] = [
  { value: 'system', label: 'Sustav' },
  { value: 'light', label: 'Svijetla' },
  { value: 'dark', label: 'Tamna' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const { mode, setMode, colors } = useThemeContext();
  const [logoutError, setLogoutError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLogoutError('');
    setIsLoggingOut(true);
    try {
      await logout();
      router.replace('/login');
    } catch (error) {
      console.error('Error during logout:', error);
      setLogoutError('Odjava nije uspjela. Pokušajte ponovno.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <ScreenContainer contentStyle={styles.screenContent}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.content}>
          <View style={styles.intro}>
            <ThemedText style={[styles.eyebrow, { color: colors.accentText }]}>
              P3 VJEŽBE
            </ThemedText>
            <ThemedText type="title" style={styles.title}>
              Dobrodošli
            </ThemedText>
            <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
              Upravljajte osobama i podacima na jednom mjestu.
            </ThemedText>
          </View>

          <Card style={styles.preferenceCard}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Izgled
            </ThemedText>
            <ThemedText style={[styles.helperText, { color: colors.textSecondary }]}>
              Odaberite temu ili pratite postavke uređaja.
            </ThemedText>
            <View style={styles.themeOptions} accessibilityRole="radiogroup" accessibilityLabel="Odabir teme">
              {themeModes.map(({ value, label }) => {
                const selected = mode === value;
                return (
                  <Pressable
                    key={value}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={`Tema: ${label}`}
                    onPress={() => setMode(value)}
                    style={[
                      styles.themeOption,
                      {
                        backgroundColor: selected ? colors.accent : colors.surfaceMuted,
                        borderColor: selected ? colors.accentText : colors.border,
                      },
                    ]}
                  >
                    <ThemedText
                      style={{
                        color: selected ? colors.onAccent : colors.text,
                        fontWeight: selected ? '700' : '600',
                      }}
                    >
                      {label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          {logoutError ? (
            <ThemedText accessibilityRole="alert" style={{ color: colors.danger }}>
              {logoutError}
            </ThemedText>
          ) : null}
          <Button
            label={isLoggingOut ? 'Odjava...' : 'Odjavi se'}
            variant="secondary"
            loading={isLoggingOut}
            onPress={handleLogout}
          />
          <ThemedText style={[styles.footer, { color: colors.textSecondary }]}>
            Tema je spremljena samo na ovom uređaju.
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 560,
    gap: spacing.lg,
  },
  intro: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  title: {
    fontSize: 40,
    lineHeight: 48,
  },
  subtitle: {
    fontSize: 17,
    lineHeight: 26,
    maxWidth: 440,
  },
  preferenceCard: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 21,
    lineHeight: 28,
  },
  helperText: {
    fontSize: 15,
    lineHeight: 22,
  },
  themeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  themeOption: {
    minHeight: 48,
    minWidth: 96,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radii.pill,
  },
  footer: {
    textAlign: 'center',
    fontSize: 13,
  },
});
