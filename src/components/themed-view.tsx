import { View, type ViewProps } from 'react-native';

import { type ThemeColor } from '@/theme/tokens';
import { useThemeContext } from '@/context/ThemeContext';

export type ThemedViewProps = ViewProps & {
  type?: ThemeColor;
};

export function ThemedView({ style, type = 'canvas', ...otherProps }: ThemedViewProps) {
  const { colors } = useThemeContext();

  return <View style={[{ backgroundColor: colors[type] }, style]} {...otherProps} />;
}
