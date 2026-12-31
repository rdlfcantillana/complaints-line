import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { rateComplaint } from '../api/complaints';
import { ratingStarLabel } from '../lib/rating';
import { hasErrors, validateRatingForm } from '../lib/validation';
import Button from './Button';
import ErrorText from './ErrorText';
import Input from './Input';
import {
  colors,
  fontSize,
  fontWeight,
  radius,
  spacing,
  touchTarget,
} from '../theme';

const STARS = [1, 2, 3, 4, 5];

const RatingModal = ({ visible, complaintId, onClose, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setRating(0);
      setComment('');
      setFormErrors({});
      setSubmitError('');
      setIsSubmitting(false);
    }
  }, [visible]);

  const handleSelectRating = (value) => {
    setRating(value);
    if (formErrors.rating) {
      setFormErrors((current) => {
        const next = { ...current };
        delete next.rating;
        return next;
      });
    }
  };

  const handleSubmit = async () => {
    setSubmitError('');
    const nextErrors = validateRatingForm({
      rating: rating > 0 ? rating : null,
      comment,
    });
    if (hasErrors(nextErrors)) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);
    try {
      const result = await rateComplaint(complaintId, { rating, comment });
      if (onSuccess) onSuccess(result);
      if (onClose) onClose();
    } catch (error) {
      setSubmitError(
        error && error.message
          ? error.message
          : 'No pudimos enviar tu calificación. Intenta de nuevo.',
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
              <Text style={styles.title}>Calificar servicio</Text>
              <Text style={styles.subtitle}>
                ¿Cómo calificas la atención de tu queja?
              </Text>

              <View style={styles.starsRow}>
                {STARS.map((value) => {
                  const isSelected = value <= rating;
                  return (
                    <TouchableOpacity
                      key={value}
                      style={styles.starButton}
                      onPress={() => handleSelectRating(value)}
                      accessibilityRole="button"
                      accessibilityLabel={ratingStarLabel(value)}
                      accessibilityState={{ selected: rating === value }}
                    >
                      <Text
                        style={[
                          styles.star,
                          isSelected ? styles.starSelected : styles.starUnselected,
                        ]}
                      >
                        {isSelected ? '★' : '☆'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              {rating > 0 ? (
                <Text style={styles.ratingValue}>{`${rating}/5`}</Text>
              ) : null}
              {formErrors.rating ? (
                <ErrorText message={formErrors.rating} style={styles.fieldError} />
              ) : null}

              <Input
                label="Comentario (opcional)"
                value={comment}
                onChangeText={(value) => {
                  setComment(value);
                  if (formErrors.comment) {
                    setFormErrors((current) => {
                      const next = { ...current };
                      delete next.comment;
                      return next;
                    });
                  }
                }}
                placeholder="Cuéntanos sobre el servicio recibido"
                multiline
                maxLength={500}
                accessibilityLabel="Comentario de calificación"
                error={formErrors.comment}
                helper={`${comment.length}/500`}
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
                  title="Enviar calificación"
                  onPress={handleSubmit}
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  accessibilityLabel="Enviar calificación"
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
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  starButton: {
    minWidth: touchTarget,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  star: {
    fontSize: 32,
    lineHeight: 38,
  },
  starSelected: {
    color: colors.warning,
  },
  starUnselected: {
    color: colors.border,
  },
  ratingValue: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  fieldError: {
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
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

export default RatingModal;
