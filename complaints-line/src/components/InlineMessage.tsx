import React, { useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../context/ThemeContext';
import { fontSize, lineHeight, radius, spacing } from '../theme';

export type InlineMessageTone = 'success' | 'error' | 'warning' | 'info';

type ToneConfig = {
  background: 'successBg' | 'dangerBg' | 'warningBg' | 'infoBg';
  foreground: 'success' | 'danger' | 'warning' | 'info';
  icon: string;
};

const TONES: Record<InlineMessageTone, ToneConfig> = {
  success: { background: 'successBg', foreground: 'success', icon: 'checkmark-circle' },
  error: { background: 'dangerBg', foreground: 'danger', icon: 'alert-circle' },
  warning: { background: 'warningBg', foreground: 'warning', icon: 'warning' },
  info: { background: 'infoBg', foreground: 'info', icon: 'information-circle' },
};

export interface InlineMessageProps {
  tone?: InlineMessageTone;
  message?: string | null;
  style?: StyleProp<ViewStyle>;
}

/**
 * Mensaje en línea (éxito, error, aviso, información) con icono y color de
 * tono; el texto siempre acompana al icono para no depender solo del color.
 */
const InlineMessage = ({ tone = 'info', message, style }: InlineMessageProps) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(), []);

  if (!message) return null;
  const config = TONES[tone] || TONES.info;
  const foreground = colors[config.foreground];

  return (
    <View
      style={[styles.container, { backgroundColor: colors[config.background] }, style]}
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
    >
      <Icon
        name={config.icon}
        size={18}
        color={foreground}
        style={styles.icon}
      />
      <Text style={[styles.text, { color: foreground }]}>{message}</Text>
    </View>
  );
};

const createStyles = () =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    icon: {
      marginTop: 1,
      marginRight: spacing.sm,
    },
    text: {
      flex: 1,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
    },
  });

export default InlineMessage;
