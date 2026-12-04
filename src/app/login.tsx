import { Button, Card, Input, ScreenContainer } from '@/components/ui-primitives';
import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/context/authContext';
import { AuthService } from '@/services/authService';
import { spacing } from '@/theme/tokens';
import { Link, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

export default function LoginScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { login } = useAuth();

  useEffect(() => {
    let active = true;
    AuthService.isAuthenticated()
      .then((authenticated) => {
        if (authenticated && active) router.replace('/(tabs)');
      })
      .catch((error: unknown) => console.error('Unable to check authentication.', error));
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setErrorMessage('Molimo unesite korisničko ime i lozinku.');
      return;
    }

    setErrorMessage('');
    setLoading(true);
    try {
      await login(username, password);
      router.replace('/(tabs)');
    } catch (error) {
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : 'Pogrešno korisničko ime ili lozinka.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText style={styles.brand}>P3 VJEŽBE</ThemedText>
            <ThemedText type="title" style={styles.title}>
              Dobrodošli
            </ThemedText>
            <ThemedText style={styles.subtitle}>Prijavite se za nastavak.</ThemedText>
          </View>

          <Card style={styles.card}>
            <Input
              label="Korisničko ime"
              value={username}
              onChangeText={setUsername}
              placeholder="Unesite korisničko ime"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="username"
              returnKeyType="next"
            />
            <Input
              label="Lozinka"
              value={password}
              onChangeText={setPassword}
              placeholder="Unesite lozinku"
              secureTextEntry
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />
            {errorMessage ? (
              <ThemedText accessibilityRole="alert" style={styles.error}>
                {errorMessage}
              </ThemedText>
            ) : null}
            <Button
              label="Prijavi se"
              loading={loading}
              onPress={handleLogin}
              style={styles.submitButton}
            />
            <View style={styles.registerPrompt}>
              <ThemedText>Nemate korisnički račun?</ThemedText>
              <Link href="/registracija" asChild>
                <Button label="Registrirajte se" variant="ghost" />
              </Link>
            </View>
          </Card>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: spacing.xl,
  },
  header: {
    gap: spacing.sm,
  },
  brand: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  title: {
    fontSize: 38,
    lineHeight: 46,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  card: {
    gap: spacing.md,
  },
  error: {
    fontSize: 14,
    lineHeight: 21,
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  registerPrompt: {
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
});
