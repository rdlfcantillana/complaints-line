import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { createComplaintMessage } from '../api/complaints';
import { hasErrors, validateMessageForm } from '../lib/validation';
import Button from './Button';
import ErrorText from './ErrorText';
import Input from './Input';
import { colors, fontSize, fontWeight, radius, spacing } from '../theme';

const CommentModal = ({ visible, complaintId, onClose, onSuccess }) => {
  const [body, setBody] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setBody('');
      setFormErrors({});
      setSubmitError('');
      setIsSubmitting(false);
    }
  }, [visible]);

  const handleSubmit = async () => {
    setSubmitError('');
    const nextErrors = validateMessageForm({ body });
    if (hasErrors(nextErrors)) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);
    try {
      const result = await createComplaintMessage(complaintId, {
        body: body.trim(),
      });
      if (onSuccess) onSuccess(result);
      if (onClose) onClose();
    } catch (error) {
      setSubmitError(
        error && error.message
          ? error.message
          : 'No pudimos enviar tu comentario. Intenta de nuevo.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalContent}>
              <Text style={styles.title}>Comentar</Text>
              <Text style={styles.subtitle}>
                Agrega información adicional sobre tu queja.
              </Text>

              <Input
                label="Comentario"
                value={body}
                onChangeText={(value) => {
                  setBody(value);
                  if (formErrors.body) {
                    setFormErrors((current) => {
                      const next = { ...current };
                      delete next.body;
                      return next;
                    });
                  }
                }}
                placeholder="Escribe tu comentario"
                multiline
                maxLength={2000}
                accessibilityLabel="Comentario"
                error={formErrors.body}
                helper={`${body.length}/2000`}
              />

              {submitError ? (
                <ErrorText message={submitError} style={styles.submitError} />
              ) : null}

              <View style={styles.actions}>
                <Button
                  title="Cancelar"
                  variant="secondary"
                  onPress={onClose}
                  disabled={isSubmitting}
                  accessibilityLabel="Cancelar"
                  style={styles.actionButton}
                />
                <Button
                  title="Enviar comentario"
                  onPress={handleSubmit}
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  accessibilityLabel="Enviar comentario"
                  style={styles.actionButton}
                />
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  keyboardContainer: {
    maxHeight: '92%',
  },
  scrollContent: {
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginBottom: spacing.md,
  },
  submitError: {
    marginBottom: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
});

export default CommentModal;
