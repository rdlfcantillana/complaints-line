import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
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
} from '../theme';
import ErrorText from './ErrorText';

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
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const isEditable = editable !== false;

  return (
    <View style={styles.container}>
      {label ? (
        <Text style={[styles.label, error && styles.labelError]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.box,
          multiline && styles.boxMultiline,
          focused && isEditable && styles.boxFocused,
          error && styles.boxError,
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

const createStyles = (colors) =>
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
