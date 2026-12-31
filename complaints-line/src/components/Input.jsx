import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import {
  colors,
  controlHeight,
  fontSize,
  fontWeight,
  radius,
  spacing,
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
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[
          styles.input,
          multiline && styles.multiline,
          error && styles.inputError,
          editable === false && styles.inputDisabled,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        textContentType={textContentType}
        autoComplete={autoComplete}
        editable={editable}
        multiline={multiline}
        maxLength={maxLength}
        returnKeyType={returnKeyType}
        accessibilityLabel={accessibilityLabel || label || placeholder}
        testID={testID}
      />
      {error ? <ErrorText message={error} /> : null}
      {!error && helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    marginBottom: spacing.xs,
  },
  input: {
    minHeight: controlHeight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    fontSize: fontSize.md,
  },
  multiline: {
    minHeight: controlHeight,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: colors.danger,
  },
  inputDisabled: {
    backgroundColor: colors.disabled,
    color: colors.textSecondary,
  },
  helper: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },
});

export default Input;
