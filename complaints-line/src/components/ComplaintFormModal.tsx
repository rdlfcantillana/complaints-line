import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/Ionicons';
import { createComplaint, getComplaintTypes } from '../api/complaints';
import { formatCoordinates } from '../lib/format';
import { hasErrors, validateComplaintForm, type FormErrors } from '../lib/validation';
import { getErrorMessage } from '../lib/errors';
import { useTheme } from '../context/ThemeContext';
import BottomSheet from './BottomSheet';
import Button from './Button';
import ErrorText from './ErrorText';
import InlineMessage from './InlineMessage';
import Input from './Input';
import LocationMap, { type MapCoordinate } from './LocationMap';
import {
  controlHeight,
  fontSize,
  fontWeight,
  radius,
  spacing,
  type Palette,
} from '../theme';
import type { ComplaintType } from '../types';

export interface ComplaintFormModalProps {
  visible: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

const ComplaintFormModal = ({
  visible,
  onClose,
  onCreated,
}: ComplaintFormModalProps) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [description, setDescription] = useState('');
  const [typeId, setTypeId] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [types, setTypes] = useState<ComplaintType[]>([]);
  const [typesError, setTypesError] = useState('');
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');
  const [isLocating, setIsLocating] = useState(false);

  const loadTypes = async () => {
    setTypesError('');
    try {
      const result = await getComplaintTypes();
      setTypes(Array.isArray(result) ? result : []);
    } catch (error) {
      setTypesError('No pudimos cargar los tipos de queja.');
    }
  };

  const resetForm = () => {
    setDescription('');
    setTypeId('');
    setLatitude(null);
    setLongitude(null);
    setFormErrors({});
    setSubmitError('');
    setLocationMessage('');
  };

  useEffect(() => {
    if (visible) {
      resetForm();
      loadTypes();
    }
  }, [visible]);

  const setPickedLocation = (lat: number, lon: number) => {
    setLatitude(lat);
    setLongitude(lon);
    setLocationMessage('');
    setFormErrors((current) => {
      if (!current.location) return current;
      const next = { ...current };
      delete next.location;
      return next;
    });
  };

  const handleUseMyLocation = async () => {
    setLocationMessage('');
    setIsLocating(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission || permission.status !== 'granted') {
        setLocationMessage(
          'Permiso de ubicación denegado. Actívalo en los ajustes o marca la ubicación en el mapa.',
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const coords = position && position.coords ? position.coords : null;
      if (
        !coords ||
        typeof coords.latitude !== 'number' ||
        typeof coords.longitude !== 'number'
      ) {
        setLocationMessage(
          'No pudimos obtener tu ubicación. Intenta de nuevo o marca la ubicación en el mapa.',
        );
        return;
      }
      setPickedLocation(coords.latitude, coords.longitude);
    } catch (error) {
      setLocationMessage(
        'No pudimos obtener tu ubicación. Intenta de nuevo o marca la ubicación en el mapa.',
      );
    } finally {
      setIsLocating(false);
    }
  };

  const handlePickLocation = ({
    latitude: pickedLatitude,
    longitude: pickedLongitude,
  }: MapCoordinate) => {
    setPickedLocation(pickedLatitude, pickedLongitude);
  };

  const handleSubmit = async () => {
    setSubmitError('');
    const nextErrors = validateComplaintForm({
      description,
      typeId,
      locationLat: latitude,
      locationLon: longitude,
    });
    if (hasErrors(nextErrors)) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);
    try {
      await createComplaint({
        description: description.trim(),
        typeId,
        locationLat: latitude,
        locationLon: longitude,
      });
      if (onCreated) onCreated();
      if (onClose) onClose();
      resetForm();
    } catch (error) {
      setSubmitError(
        getErrorMessage(error, 'No pudimos enviar tu queja. Intenta de nuevo.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const coordinatesLabel = formatCoordinates(latitude, longitude);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Nueva queja"
      subtitle="Cuéntanos qué pasa y dónde. Revisaremos tu reporte."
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
            title="Enviar queja"
            onPress={handleSubmit}
            loading={isSubmitting}
            disabled={isSubmitting}
            accessibilityLabel="Enviar queja"
            style={styles.actionButton}
          />
        </>
      }
    >
      <Input
        label="Descripción"
        value={description}
        onChangeText={(value) => {
          setDescription(value);
          if (formErrors.description) {
            setFormErrors((current) => {
              const next = { ...current };
              delete next.description;
              return next;
            });
          }
        }}
        placeholder="Describe tu queja"
        multiline
        maxLength={2000}
        accessibilityLabel="Descripción"
        error={formErrors.description}
      />

      <Text style={styles.label}>Tipo de queja</Text>
      <View
        style={[
          styles.pickerContainer,
          Boolean(formErrors.typeId) && styles.pickerContainerError,
        ]}
      >
        <Picker
          selectedValue={typeId}
          onValueChange={(value: string) => {
            setTypeId(value);
            if (formErrors.typeId) {
              setFormErrors((current) => {
                const next = { ...current };
                delete next.typeId;
                return next;
              });
            }
          }}
          style={styles.picker}
          accessibilityLabel="Tipo de queja"
        >
          <Picker.Item label="Selecciona un tipo" value="" color={colors.textMuted} />
          {types.map((type) => (
            <Picker.Item
              key={type.id}
              label={type.name}
              value={type.id}
              color={colors.textPrimary}
            />
          ))}
        </Picker>
      </View>
      {formErrors.typeId ? (
        <ErrorText message={formErrors.typeId} style={styles.fieldError} />
      ) : null}
      {typesError ? (
        <View style={styles.typesErrorBox}>
          <InlineMessage tone="error" message={typesError} />
          <Button
            title="Reintentar"
            variant="secondary"
            icon="refresh-outline"
            onPress={loadTypes}
            accessibilityLabel="Reintentar cargar tipos de queja"
            style={styles.retryButton}
          />
        </View>
      ) : null}

      <Text style={styles.label}>Ubicación</Text>
      <Button
        title="Usar mi ubicación"
        variant="secondary"
        icon="location-outline"
        onPress={handleUseMyLocation}
        loading={isLocating}
        disabled={isLocating}
        accessibilityLabel="Usar mi ubicación"
        style={styles.locationButton}
      />
      {coordinatesLabel ? (
        <View style={styles.coordinatesRow}>
          <Icon name="pin-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.coordinates}>{coordinatesLabel}</Text>
        </View>
      ) : null}
      {locationMessage ? (
        <InlineMessage
          tone="warning"
          message={locationMessage}
          style={styles.locationMessage}
        />
      ) : null}
      {formErrors.location ? (
        <ErrorText message={formErrors.location} style={styles.fieldError} />
      ) : null}

      <LocationMap
        latitude={latitude}
        longitude={longitude}
        onPick={handlePickLocation}
      />

      {submitError ? (
        <InlineMessage tone="error" message={submitError} style={styles.submitError} />
      ) : null}
    </BottomSheet>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    label: {
      color: colors.textPrimary,
      fontSize: fontSize.sm,
      fontWeight: fontWeight.medium,
      marginBottom: spacing.sm,
    },
    pickerContainer: {
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: radius.md,
      marginBottom: spacing.lg,
      backgroundColor: colors.surface,
      minHeight: controlHeight,
      justifyContent: 'center',
      overflow: 'hidden',
    },
    pickerContainerError: {
      borderWidth: 2,
      borderColor: colors.danger,
    },
    picker: {
      color: colors.textPrimary,
      minHeight: controlHeight,
      backgroundColor: 'transparent',
    },
    fieldError: {
      marginBottom: spacing.lg,
      marginTop: -spacing.sm,
    },
    typesErrorBox: {
      marginBottom: spacing.lg,
    },
    retryButton: {
      marginTop: spacing.sm,
    },
    locationButton: {
      marginBottom: spacing.md,
    },
    coordinatesRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    coordinates: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      marginLeft: spacing.xs + 2,
      fontVariant: ['tabular-nums'],
    },
    locationMessage: {
      marginBottom: spacing.md,
    },
    submitError: {
      marginTop: spacing.sm,
      marginBottom: spacing.md,
    },
    actionButton: {
      flex: 1,
    },
  });

export default ComplaintFormModal;
