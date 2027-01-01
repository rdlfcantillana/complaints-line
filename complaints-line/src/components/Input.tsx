import React, { useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type ReturnKeyTypeOptions,
  type TextInputProps,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../context/ThemeContext';
import {
  controlHeight,
  fontSize,
  fontWeight,
  lineHeight,
  radius,
  spacing,
  touchTarget,
  type Palette,
} from '../theme';
import ErrorText from './ErrorText';

export interface InputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string | null;
  helper?: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  textContentType?: TextInputProps['textContentType'];
  autoComplete?: TextInputProps['autoComplete'];
  editable?: boolean;
  multiline?: boolean;
  maxLength?: number;
  accessibilityLabel?: string;
  testID?: string;
  returnKeyType?: ReturnKeyTypeOptions;
}

const Input = ({
  label,
  value,
  onChangeText,
  error,
  helper,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  textContentType,
  autoComplete,
  editable,
  multiline,
  maxLength,
  accessibilityLabel,
  testID,
  returnKeyType,
}: InputProps) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const isEditable = editable !== false;

  return (
    <View style={styles.container}>
      {label ? (
        <Text style={[styles.label, Boolean(error) && styles.labelError]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.box,
          multiline && styles.boxMultiline,
          focused && isEditable && styles.boxFocused,
          Boolean(error) && styles.boxError,
          !isEditable && styles.boxDisabled,
        ]}
      >
        <TextInput
          style={[styles.input, multiline && styles.inputMultiline]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={Boolean(secureTextEntry) && !revealed}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          textContentType={textContentType}
          autoComplete={autoComplete}
          editable={editable}
          multiline={multiline}
          maxLength={maxLength}
          returnKeyType={returnKeyType}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          selectionColor={colors.primary}
          accessibilityLabel={accessibilityLabel || label || placeholder}
          testID={testID}
        />
        {secureTextEntry ? (
          <Pressable
            style={styles.accessory}
            onPress={() => setRevealed((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={
              revealed ? 'Ocultar contraseña' : 'Mostrar contraseña'
            }
            hitSlop={4}
          >
            <Icon
              name={revealed ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <ErrorText message={error} style={styles.errorText} />
      ) : null}
      {!error && helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      marginBottom: spacing.lg,
    },
    label: {
      color: colors.textPrimary,
      fontSize: fontSize.sm,
      fontWeight: fontWeight.medium,
      marginBottom: spacing.sm,
    },
    labelError: {
      color: colors.textPrimary,
    },
    box: {
      minHeight: controlHeight,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.lg - 2,
    },
    boxMultiline: {
      alignItems: 'stretch',
      minHeight: 112,
    },
    boxFocused: {
      borderWidth: 2,
      borderColor: colors.primary,
    },
    boxError: {
      borderWidth: 2,
      borderColor: colors.danger,
    },
    boxDisabled: {
      backgroundColor: colors.disabled,
      borderColor: colors.border,
    },
    input: {
      flex: 1,
      minHeight: controlHeight - 2,
      paddingVertical: spacing.md,
      color: colors.textPrimary,
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
    },
    inputMultiline: {
      minHeight: 108,
      textAlignVertical: 'top',
      paddingTop: spacing.md,
    },
    accessory: {
      minWidth: touchTarget,
      minHeight: touchTarget,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: -spacing.sm,
    },
    errorText: {
      marginTop: spacing.sm,
    },
    helper: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      marginTop: spacing.sm,
    },
  });

export default Input;
