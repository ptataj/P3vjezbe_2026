import { useLocalSearchParams, useRouter } from 'expo-router';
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
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { osobaFacade } from '@/services/osobaFacade';

export default function EditPersonScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const theme = useTheme();
  const router = useRouter();

  const params = useLocalSearchParams<{
    sifra?: string;
    ime?: string;
    prezime?: string;
    kratkiOpis?: string;
  }>();

  const [sifra] = useState(params.sifra ? Number(params.sifra) : 0);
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

  useEffect(() => {
    if (!sifra) return;
    let active = true;
    osobaFacade.getOsobaBySifra(sifra)
      .then((odgovor) => {
        if (!active) return;
        if (odgovor.data) {
          setIme(odgovor.data.ime);
          setPrezime(odgovor.data.prezime);
          setKratkiOpis(odgovor.data.kratkiOpis || '');
        } else {
          setMessage('Osoba nije pronađena');
        }
      })
      .catch(() => {
        if (active) setMessage('Greška pri učitavanju podataka osobe');
      });
    return () => {
      active = false;
    };
  }, [sifra]);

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

  const handleUpdatePerson = async () => {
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
      await osobaFacade
        .updateOsoba({
          sifra: sifra,
          ime: formatIme(ime),
          prezime: formatIme(prezime),
          kratkiOpis: kratkiOpis.trim(),
        })
        .then((odgovor) => {
          if (odgovor) {
            router.replace('/osoba-list');
          } else {
            setMessage('Greška pri ažuriranju osobe: Osoba nije pronađena');
          }
        });
    } catch {
      setMessage('Greška pri ažuriranju osobe');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentInset={insets}
      contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
      keyboardShouldPersistTaps="handled"
    >
      <ThemedView style={styles.container}>
        {/* Zaglavlje s ikonom */}
        <ThemedView style={styles.headerContainer}>
          <ThemedText type="subtitle" style={styles.titleText}>
            Uredi osobu
          </ThemedText>
        </ThemedView>

        {/* Obrazac */}
        <ThemedView style={styles.formCard}>
          {/* Ime i Prezime u istom redu */}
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
                  placeholderTextColor="#999"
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
                  placeholderTextColor="#999"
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
                placeholderTextColor="#999"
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
              onPress={() => router.replace('/osoba-list')}
              activeOpacity={0.7}
            >
              <ThemedText style={styles.backButtonText}>Natrag</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.addButton, isLoading && styles.addButtonDisabled]}
              onPress={handleUpdatePerson}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <ThemedText style={styles.buttonText}>Spremi promjene</ThemedText>
              )}
            </TouchableOpacity>
          </View>
        </ThemedView>

        {Platform.OS === 'web' && <WebBadge />}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  titleText: {
    fontSize: 22,
    fontWeight: '700',
  },
  formCard: {
    padding: Spacing.four,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(150, 150, 150, 0.15)',
    gap: Spacing.four,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
  },
  rowGroup: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  inputGroupFlex: {
    flex: 1,
    gap: Spacing.one,
  },
  inputGroup: {
    gap: Spacing.one,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginLeft: 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(150, 150, 150, 0.2)',
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Platform.OS === 'ios' ? Spacing.three : Spacing.one,
    backgroundColor: 'rgba(150, 150, 150, 0.03)',
  },
  textAreaWrapper: {
    alignItems: 'flex-start',
    paddingVertical: Spacing.two,
  },
  inputWrapperFocused: {
    borderColor: '#007AFF',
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
    borderColor: 'rgba(150, 150, 150, 0.3)',
    paddingVertical: Spacing.three,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#666',
    fontSize: 15,
    fontWeight: '600',
  },
  addButton: {
    flex: 1.2,
    backgroundColor: '#007AFF',
    paddingVertical: Spacing.three,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  addButtonDisabled: {
    backgroundColor: '#A0A0A0',
    shadowOpacity: 0,
    elevation: 0,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    gap: Spacing.two,
  },
  messageIcon: {
    fontSize: 16,
  },
  messageText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
});