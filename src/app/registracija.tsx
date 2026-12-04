import { Link, useRouter } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthService, RegistrationError, RegisterCredentials } from '@/services/authService';

type RegisterField = keyof RegisterCredentials;

const fields: { key: RegisterField; label: string; placeholder: string }[] = [
  { key: 'ime', label: 'Ime', placeholder: 'Unesite ime' },
  { key: 'prezime', label: 'Prezime', placeholder: 'Unesite prezime' },
  { key: 'korisnickoIme', label: 'Korisničko ime', placeholder: 'Odaberite korisničko ime' },
  { key: 'lozinka', label: 'Lozinka', placeholder: 'Odaberite lozinku' },
];

export default function RegistrationScreen() {
  const router = useRouter();
  const inputRefs = useRef<Partial<Record<RegisterField, ComponentRef<typeof TextInput> | null>>>({});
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
        if (Object.keys(validFieldErrors).length === 0) {
          setMessage(error.message);
        }
      } else {
        setMessage('Registracija nije uspjela. Pokušajte ponovno.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (registered) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successContent}>
          <Text style={styles.title}>Registracija uspješna</Text>
          <Text style={styles.subtitle}>Sada se možete prijaviti svojim korisničkim imenom i lozinkom.</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.replace('/login')}>
            <Text style={styles.buttonText}>Idi na prijavu</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Text style={styles.title}>Registracija</Text>
            <Text style={styles.subtitle}>Kreirajte korisnički račun</Text>

            {fields.map(({ key, label, placeholder }, index) => {
              const nextField = fields[index + 1]?.key;
              return (
                <View key={key} style={styles.inputContainer}>
                  <Text style={styles.label}>{label}</Text>
                  <TextInput
                    ref={(ref) => {
                      inputRefs.current[key] = ref;
                    }}
                    style={[styles.input, fieldErrors[key] ? styles.inputError : null]}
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
                  />
                  {fieldErrors[key] ? (
                    <Text style={styles.fieldError}>{fieldErrors[key]}</Text>
                  ) : null}
                </View>
              );
            })}

            {message ? <Text style={styles.errorMessage}>{message}</Text> : null}

            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={isLoading}
              accessibilityRole="button"
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Registriraj se</Text>
              )}
            </TouchableOpacity>

            <View style={styles.loginLinkContainer}>
              <Text style={styles.registrationPrompt}>Već imate račun?</Text>
              <Link href="/login" asChild>
                <TouchableOpacity>
                  <Text style={styles.registrationLink}>Prijavite se</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    padding: 20,
  },
  successContent: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 18,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  inputError: {
    borderColor: '#d93025',
  },
  fieldError: {
    color: '#d93025',
    fontSize: 13,
    marginTop: 5,
  },
  errorMessage: {
    color: '#d93025',
    fontSize: 14,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#9bbff2',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
    marginTop: 24,
  },
  registrationPrompt: {
    color: '#666',
    fontSize: 14,
  },
  registrationLink: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
