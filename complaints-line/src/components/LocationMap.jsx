import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { radius, spacing } from '../theme';

const DEFAULT_LATITUDE = -17.7833;
const DEFAULT_LONGITUDE = -63.1821;
const DEFAULT_DELTA = 0.02;

const LocationMap = ({ latitude, longitude, onPick }) => {
  const mapRef = useRef(null);
  const initialRegionRef = useRef(null);

  const hasLocation =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);

  if (!initialRegionRef.current) {
    initialRegionRef.current = {
      latitude: hasLocation ? latitude : DEFAULT_LATITUDE,
      longitude: hasLocation ? longitude : DEFAULT_LONGITUDE,
      latitudeDelta: DEFAULT_DELTA,
      longitudeDelta: DEFAULT_DELTA,
    };
  }

  // Solo movemos la cámara cuando cambian las coordenadas, para no
  // devolver el mapa a su centro en cada render.
  useEffect(() => {
    if (!hasLocation) return;
    if (!mapRef.current || typeof mapRef.current.animateToRegion !== 'function') {
      return;
    }
    mapRef.current.animateToRegion(
      {
        latitude,
        longitude,
        latitudeDelta: DEFAULT_DELTA,
        longitudeDelta: DEFAULT_DELTA,
      },
      250,
    );
  }, [hasLocation, latitude, longitude]);

  const handlePress = (event) => {
    const coordinate = event && event.nativeEvent
      ? event.nativeEvent.coordinate
      : null;
    if (!coordinate) return;
    const { latitude: pickedLatitude, longitude: pickedLongitude } = coordinate;
    if (typeof onPick === 'function') {
      onPick({ latitude: pickedLatitude, longitude: pickedLongitude });
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        accessibilityLabel="Mapa para marcar la ubicación"
        initialRegion={initialRegionRef.current}
        onPress={handlePress}
      >
        {hasLocation ? (
          <Marker coordinate={{ latitude, longitude }} />
        ) : null}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.md,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  map: {
    height: 200,
  },
});

export default LocationMap;
