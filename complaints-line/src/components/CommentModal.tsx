import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { createComplaintMessage } from '../api/complaints';
import { hasErrors, validateMessageForm, type FormErrors } from '../lib/validation';
import { getErrorMessage } from '../lib/errors';
import BottomSheet from './BottomSheet';
import Button from './Button';
import InlineMessage from './InlineMessage';
import Input from './Input';
import { spacing } from '../theme';
import type { ComplaintMessage } from '../types';

export interface CommentModalProps {
  visible: boolean;
  complaintId: string | null;
  onClose: () => void;
  onSuccess?: (result: ComplaintMessage | null) => void;
}

const CommentModal = ({
  visible,
  complaintId,
  onClose,
  onSuccess,
}: CommentModalProps) => {
  const styles = useMemo(() => createStyles(), []);
  const [body, setBody] = useState('');
  const [formErrors, setFormErrors] = useState<FormErrors>({});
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

    if (!complaintId) {
      setSubmitError('No pudimos enviar tu comentario. Intenta de nuevo.');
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
        getErrorMessage(
          error,
          'No pudimos enviar tu comentario. Intenta de nuevo.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Comentar"
      subtitle="Agrega información adicional sobre tu queja."
      footer={
        <>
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
        </>
      }
    >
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
        <InlineMessage tone="error" message={submitError} style={styles.submitError} />
      ) : null}
    </BottomSheet>
  );
};

const createStyles = () =>
  StyleSheet.create({
    submitError: {
      marginBottom: spacing.md,
    },
    actionButton: {
      flex: 1,
    },
  });

export default CommentModal;
