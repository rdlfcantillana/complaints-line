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
import * as Location from 'expo-location';
import { Picker } from '@react-native-picker/picker';
import { createComplaint, getComplaintTypes } from '../api/complaints';
import { formatCoordinates } from '../lib/format';
import { hasErrors, validateComplaintForm } from '../lib/validation';
import Button from './Button';
import ErrorText from './ErrorText';
import Input from './Input';
import LocationMap from './LocationMap';
import {
  colors,
  controlHeight,
  fontSize,
  fontWeight,
  radius,
  spacing,
} from '../theme';

const ComplaintFormModal = ({ visible, onClose, onCreated }) => {
  const [description, setDescription] = useState('');
  const [typeId, setTypeId] = useState('');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [types, setTypes] = useState([]);
  const [typesError, setTypesError] = useState('');
  const [formErrors, setFormErrors] = useState({});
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

  const setPickedLocation = (lat, lon) => {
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
      if (!coords || typeof coords.latitude !== 'number' || typeof coords.longitude !== 'number') {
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

  const handlePickLocation = ({ latitude: pickedLatitude, longitude: pickedLongitude }) => {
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
        error && error.message
          ? error.message
          : 'No pudimos enviar tu queja. Intenta de nuevo.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const coordinatesLabel = formatCoordinates(latitude, longitude);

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
              <Text style={styles.title}>Nueva queja</Text>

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
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={typeId}
                  onValueChange={(value) => {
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
                  <Picker.Item label="Selecciona un tipo" value="" />
                  {types.map((type) => (
                    <Picker.Item
                      key={type.id}
                      label={type.name}
                      value={type.id}
                    />
                  ))}
                </Picker>
              </View>
              {formErrors.typeId ? (
                <ErrorText message={formErrors.typeId} style={styles.fieldError} />
              ) : null}
              {typesError ? (
                <View style={styles.typesErrorBox}>
                  <ErrorText message={typesError} />
                  <Button
                    title="Reintentar"
                    variant="secondary"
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
                onPress={handleUseMyLocation}
                loading={isLocating}
                disabled={isLocating}
                accessibilityLabel="Usar mi ubicación"
                style={styles.locationButton}
              />
              {coordinatesLabel ? (
                <Text style={styles.coordinates}>{coordinatesLabel}</Text>
              ) : null}
              {locationMessage ? (
                <Text
                  style={styles.locationMessage}
                  accessibilityLiveRegion="polite"
                >
                  {locationMessage}
                </Text>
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
                  title="Enviar queja"
                  onPress={handleSubmit}
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  accessibilityLabel="Enviar queja"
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
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    marginBottom: spacing.xs,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
    minHeight: controlHeight,
    justifyContent: 'center',
  },
  picker: {
    color: colors.textPrimary,
    minHeight: controlHeight,
  },
  fieldError: {
    marginBottom: spacing.md,
  },
  typesErrorBox: {
    marginBottom: spacing.md,
  },
  retryButton: {
    marginTop: spacing.sm,
  },
  locationButton: {
    marginBottom: spacing.sm,
  },
  coordinates: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    marginBottom: spacing.sm,
  },
  locationMessage: {
    color: colors.warning,
    fontSize: fontSize.sm,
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

export default ComplaintFormModal;
