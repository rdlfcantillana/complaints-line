import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { rateComplaint } from '../api/complaints';
import { ratingStarLabel } from '../lib/rating';
import { hasErrors, validateRatingForm, type FormErrors } from '../lib/validation';
import { getErrorMessage } from '../lib/errors';
import { useTheme } from '../context/ThemeContext';
import BottomSheet from './BottomSheet';
import Button from './Button';
import ErrorText from './ErrorText';
import InlineMessage from './InlineMessage';
import Input from './Input';
import {
  fontSize,
  fontWeight,
  radius,
  spacing,
  touchTarget,
  type Palette,
} from '../theme';
import type { Complaint } from '../types';

const STARS = [1, 2, 3, 4, 5];

export interface RatingModalProps {
  visible: boolean;
  complaintId: string | null;
  onClose: () => void;
  onSuccess?: (result: Complaint | null) => void;
}

const RatingModal = ({
  visible,
  complaintId,
  onClose,
  onSuccess,
}: RatingModalProps) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [formErrors, setFormErrors] = useState<FormErrors>({});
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

  const handleSelectRating = (value: number) => {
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

    if (!complaintId) {
      setSubmitError('No pudimos enviar tu calificación. Intenta de nuevo.');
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
        getErrorMessage(
          error,
          'No pudimos enviar tu calificación. Intenta de nuevo.',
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
      title="Calificar servicio"
      subtitle="¿Cómo calificas la atención de tu queja?"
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
            title="Enviar calificación"
            onPress={handleSubmit}
            loading={isSubmitting}
            disabled={isSubmitting}
            accessibilityLabel="Enviar calificación"
            style={styles.actionButton}
          />
        </>
      }
    >
      <View style={styles.starsRow}>
        {STARS.map((value) => {
          const isSelected = value <= rating;
          return (
            <Pressable
              key={value}
              style={({ pressed }) => [
                styles.starButton,
                isSelected && styles.starButtonSelected,
                pressed && styles.starButtonPressed,
              ]}
              onPress={() => handleSelectRating(value)}
              accessibilityRole="button"
              accessibilityLabel={ratingStarLabel(value)}
              accessibilityState={{ selected: isSelected }}
            >
              <Icon
                name={isSelected ? 'star' : 'star-outline'}
                size={32}
                color={isSelected ? colors.accentInk : colors.borderStrong}
              />
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.ratingValue} accessibilityLiveRegion="polite">
        {rating > 0 ? `${rating}/5` : 'Toca una estrella para calificar'}
      </Text>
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
        <InlineMessage tone="error" message={submitError} style={styles.submitError} />
      ) : null}
    </BottomSheet>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    starsRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    starButton: {
      width: touchTarget + 4,
      height: touchTarget + 4,
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    starButtonSelected: {
      backgroundColor: colors.accentSoft,
    },
    starButtonPressed: {
      transform: [{ scale: 0.94 }],
    },
    ratingValue: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      fontWeight: fontWeight.medium,
      textAlign: 'center',
      marginBottom: spacing.lg,
    },
    fieldError: {
      marginTop: -spacing.sm,
      marginBottom: spacing.md,
    },
    submitError: {
      marginBottom: spacing.md,
    },
    actionButton: {
      flex: 1,
    },
  });

export default RatingModal;
