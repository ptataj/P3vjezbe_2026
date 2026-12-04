import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui-primitives';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { type ThemeTokens } from '@/theme/tokens';
import { osobaFacade } from '@/services/osobaFacade';

export default function TabThreeScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const theme = useTheme();
  const styles = createStyles(theme);
  const router = useRouter();

  const [ime, setIme] = useState('');
  const [prezime, setPrezime] = useState('');
  const [kratkiOpis, setKratkiOpis] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<'ime' | 'prezime' | 'kratkiOpis' | null>(null);

  const imeInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const prezimeInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const kratkiOpisInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      imeInputRef.current?.focus();
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    web: {
      paddingTop: Spacing.six,
      paddingBottom: Spacing.four,
    },
  });

  const formatIme = (str: string) => {
    const trimmed = str.trim();
    if (!trimmed) return '';
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  };

  const handleAddPerson = async () => {
    Keyboard.dismiss();

    if (!ime.trim()) {
      setMessage('Molimo unesite ime');
      imeInputRef.current?.focus();
      return;
    }

    if (Number(ime.trim())) {
      setMessage('Ime ne smije biti broj');
      imeInputRef.current?.focus();
      return;
    }

    if (!prezime.trim()) {
      setMessage('Molimo unesite prezime');
      prezimeInputRef.current?.focus();
      return;
    }

    if (Number(prezime.trim())) {
      setMessage('Prezime ne smije biti broj');
      prezimeInputRef.current?.focus();
      return;
    }

    setIsLoading(true);
    setMessage('');
    try {
      await osobaFacade.addOsoba({
        sifra: 0,
        ime: formatIme(ime),
        prezime: formatIme(prezime),
        kratkiOpis: kratkiOpis.trim(),
      });
      router.replace('/osoba-list');
    } catch (error) {
      setMessage(
        error instanceof Error && error.message
          ? error.message
          : 'Došlo je do pogreške prilikom dodavanja osobe.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.canvas }]}
      contentInset={insets}
      contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
      keyboardShouldPersistTaps="handled"
    >
      <ThemedView style={styles.container}>
        {/* Zaglavlje s ikonom */}
        <ThemedView style={styles.headerContainer}>
          <ThemedText type="subtitle" style={styles.titleText}>
            Dodaj novu osobu
          </ThemedText>
        </ThemedView>

        {/* Obrazac */}
        <Card style={styles.formCard}>
          {/* Ime i Prezime jedno pored drugog */}
          <View style={styles.rowGroup}>
            {/* Unos za Ime */}
            <View style={styles.inputGroupFlex}>
              <ThemedText style={styles.label}>Ime</ThemedText>
              <View
                style={[
                  styles.inputWrapper,
                  focusedInput === 'ime' && styles.inputWrapperFocused,
                ]}
              >
                <ThemedText style={styles.inputFieldIcon}>🏷️</ThemedText>
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Ime"
                  ref={imeInputRef}
                  placeholderTextColor={theme.textSecondary}
                  accessibilityLabel="Ime"
                  value={ime}
                  onChangeText={setIme}
                  onFocus={() => setFocusedInput('ime')}
                  onBlur={() => setFocusedInput(null)}
                  returnKeyType="next"
                  onSubmitEditing={() => prezimeInputRef.current?.focus()}
                />
              </View>
            </View>

            {/* Unos za Prezime */}
            <View style={styles.inputGroupFlex}>
              <ThemedText style={styles.label}>Prezime</ThemedText>
              <View
                style={[
                  styles.inputWrapper,
                  focusedInput === 'prezime' && styles.inputWrapperFocused,
                ]}
              >
                <ThemedText style={styles.inputFieldIcon}>🏷️</ThemedText>
                <TextInput
                  style={[styles.input, { color: theme.text }]}
                  placeholder="Prezime"
                  placeholderTextColor={theme.textSecondary}
                  accessibilityLabel="Prezime"
                  value={prezime}
                  ref={prezimeInputRef}
                  onChangeText={setPrezime}
                  onFocus={() => setFocusedInput('prezime')}
                  onBlur={() => setFocusedInput(null)}
                  returnKeyType="next"
                  onSubmitEditing={() => kratkiOpisInputRef.current?.focus()}
                />
              </View>
            </View>
          </View>

          {/* Unos za Kratki Opis */}
          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Kratki opis</ThemedText>
            <View
              style={[
                styles.inputWrapper,
                styles.textAreaWrapper,
                focusedInput === 'kratkiOpis' && styles.inputWrapperFocused,
              ]}
            >
              <ThemedText style={[styles.inputFieldIcon, styles.textAreaIcon]}>📝</ThemedText>
              <TextInput
                style={[styles.input, styles.textArea, { color: theme.text }]}
                placeholder="Unesite kratak opis osobe..."
                placeholderTextColor={theme.textSecondary}
                accessibilityLabel="Kratki opis"
                value={kratkiOpis}
                ref={kratkiOpisInputRef}
                onChangeText={setKratkiOpis}
                onFocus={() => setFocusedInput('kratkiOpis')}
                onBlur={() => setFocusedInput(null)}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Poruka o pogrešci / informaciji */}
          {message ? (
            <View style={styles.messageContainer}>
              <ThemedText style={styles.messageIcon}>⚠️</ThemedText>
              <ThemedText style={styles.messageText}>{message}</ThemedText>
            </View>
          ) : null}

          {/* Akcijski gumbi */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Natrag na popis osoba"
              onPress={() => router.replace('/osoba-list')}
              activeOpacity={0.7}
            >
              <ThemedText style={styles.backButtonText}>Natrag</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.addButton, isLoading && styles.addButtonDisabled]}
              accessibilityRole="button"
              accessibilityLabel={isLoading ? 'Dodavanje osobe u tijeku' : 'Dodaj osobu'}
              onPress={handleAddPerson}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              {isLoading ? (
                <ActivityIndicator color={theme.onAccent} size="small" />
              ) : (
                <ThemedText style={styles.buttonText}>Dodaj osobu</ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </Card>

        {Platform.OS === 'web' && <WebBadge />}
      </ThemedView>
    </ScrollView>
  );
}

const createStyles = (theme: ThemeTokens) => StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  container: {
    maxWidth: 480,
    flexGrow: 1,
    width: '100%',
    alignSelf: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    marginTop: Spacing.five,
    marginBottom: Spacing.four,
  },
  headerIcon: {
    fontSize: 28,
  },
  titleText: {
    fontSize: 22,
    fontWeight: '700',
  },
  subtitleText: {
    fontSize: 14,
    color: theme.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  formCard: {
    padding: Spacing.four,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
    gap: Spacing.four,
    elevation: 3,
    shadowColor: theme.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
  },
  rowGroup: {
    flexDirection: 'column',
    gap: Spacing.two,
  },
  inputGroupFlex: {
    gap: Spacing.one,
  },
  inputGroup: {
    gap: Spacing.one,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textSecondary,
    marginLeft: 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: theme.border,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Platform.OS === 'ios' ? Spacing.three : Spacing.one,
    backgroundColor: theme.input,
  },
  textAreaWrapper: {
    alignItems: 'flex-start',
    minHeight: 96,
    paddingVertical: Spacing.two,
  },
  inputWrapperFocused: {
    borderColor: theme.focus,
    backgroundColor: 'transparent',
  },
  inputFieldIcon: {
    fontSize: 16,
    marginRight: Spacing.two,
  },
  textAreaIcon: {
    marginTop: Platform.OS === 'ios' ? 2 : 4,
  },
  input: {
    fontSize: 16,
    flex: 1,
    ...Platform.select({
      web: {
        outlineStyle: 'none' as any,
      },
    }),
  },
  textArea: {
    minHeight: 70,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.two,
    gap: Spacing.three,
  },
  backButton: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: theme.border,
    paddingVertical: Spacing.three,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: {
    color: theme.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
  addButton: {
    flex: 1.2,
    backgroundColor: theme.accent,
    paddingVertical: Spacing.three,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: theme.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  buttonText: {
    color: theme.onAccent,
    fontSize: 15,
    fontWeight: '700',
  },
  addButtonDisabled: {
    backgroundColor: theme.disabled,
    shadowOpacity: 0,
    elevation: 0,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: 10,
    backgroundColor: theme.dangerSurface,
    gap: Spacing.two,
  },
  messageIcon: {
    fontSize: 16,
  },
  messageText: {
    color: theme.danger,
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
});