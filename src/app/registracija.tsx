import { Button, Card, Input, ScreenContainer } from '@/components/ui-primitives';
import { ThemedText } from '@/components/themed-text';
import { AuthService, RegistrationError, type RegisterCredentials } from '@/services/authService';
import { spacing } from '@/theme/tokens';
import { Link, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, type TextInputInstance, View } from 'react-native';

type RegisterField = keyof RegisterCredentials;

const fields: { key: RegisterField; label: string; placeholder: string }[] = [
  { key: 'ime', label: 'Ime', placeholder: 'Unesite ime' },
  { key: 'prezime', label: 'Prezime', placeholder: 'Unesite prezime' },
  { key: 'korisnickoIme', label: 'Korisničko ime', placeholder: 'Odaberite korisničko ime' },
  { key: 'lozinka', label: 'Lozinka', placeholder: 'Odaberite lozinku' },
];

export default function RegistrationScreen() {
  const router = useRouter();
  const inputRefs = useRef<Partial<Record<RegisterField, TextInputInstance | null>>>({});
  const [values, setValues] = useState<RegisterCredentials>({
    ime: '',
    prezime: '',
    korisnickoIme: '',
    lozinka: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<RegisterField, string>>>({});
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [registered, setRegistered] = useState(false);

  const handleRegister = async () => {
    Keyboard.dismiss();
    setFieldErrors({});
    setMessage('');
    setIsLoading(true);

    try {
      await AuthService.register(values);
      setRegistered(true);
    } catch (error) {
      if (error instanceof RegistrationError) {
        const validFieldErrors = Object.fromEntries(
          Object.entries(error.fieldErrors).filter(([field]) =>
            fields.some(({ key }) => key === field)
          )
        ) as Partial<Record<RegisterField, string>>;
        setFieldErrors(validFieldErrors);
        if (Object.keys(validFieldErrors).length === 0) setMessage(error.message);
      } else {
        setMessage('Registracija nije uspjela. Pokušajte ponovno.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (registered) {
    return (
      <ScreenContainer contentStyle={styles.successContainer}>
        <View style={styles.content}>
          <ThemedText type="title" style={styles.title}>
            Registracija uspješna
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Sada se možete prijaviti svojim korisničkim imenom i lozinkom.
          </ThemedText>
          <Button label="Idi na prijavu" onPress={() => router.replace('/login')} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText style={styles.brand}>P3 VJEŽBE</ThemedText>
            <ThemedText type="title" style={styles.title}>
              Registracija
            </ThemedText>
            <ThemedText style={styles.subtitle}>Kreirajte korisnički račun.</ThemedText>
          </View>

          <Card style={styles.card}>
            {fields.map(({ key, label, placeholder }, index) => {
              const nextField = fields[index + 1]?.key;
              return (
                <Input
                  key={key}
                  ref={(ref) => {
                    inputRefs.current[key] = ref;
                  }}
                  label={label}
                  value={values[key]}
                  onChangeText={(value) => {
                    setValues((current) => ({ ...current, [key]: value }));
                    setFieldErrors((current) => ({ ...current, [key]: undefined }));
                    setMessage('');
                  }}
                  placeholder={placeholder}
                  autoCapitalize={key === 'korisnickoIme' || key === 'lozinka' ? 'none' : 'words'}
                  autoCorrect={false}
                  secureTextEntry={key === 'lozinka'}
                  textContentType={key === 'lozinka' ? 'newPassword' : 'none'}
                  returnKeyType={nextField ? 'next' : 'done'}
                  onSubmitEditing={() => {
                    if (nextField) inputRefs.current[nextField]?.focus();
                    else handleRegister();
                  }}
                  error={fieldErrors[key]}
                />
              );
            })}

            {message ? (
              <ThemedText accessibilityRole="alert" style={styles.error}>
                {message}
              </ThemedText>
            ) : null}

            <Button
              label="Registriraj se"
              loading={isLoading}
              onPress={handleRegister}
              style={styles.submitButton}
            />
            <View style={styles.loginPrompt}>
              <ThemedText>Već imate račun?</ThemedText>
              <Link href="/login" asChild>
                <Button label="Prijavite se" variant="ghost" />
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
  successContainer: {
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
    fontSize: 36,
    lineHeight: 44,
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
  loginPrompt: {
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
});
