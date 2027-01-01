import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, {
  Marker,
  type MapPressEvent,
  type Region,
} from 'react-native-maps';
import { radius, spacing } from '../theme';

const DEFAULT_LATITUDE = -17.7833;
const DEFAULT_LONGITUDE = -63.1821;
const DEFAULT_DELTA = 0.02;

export interface MapCoordinate {
  latitude: number;
  longitude: number;
}

export interface LocationMapProps {
  latitude: number | null;
  longitude: number | null;
  onPick?: (coordinate: MapCoordinate) => void;
}

const LocationMap = ({ latitude, longitude, onPick }: LocationMapProps) => {
  const mapRef = useRef<MapView>(null);
  const initialRegionRef = useRef<Region | null>(null);

  const hasLocation =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);
  const pickedLatitude = hasLocation ? (latitude as number) : null;
  const pickedLongitude = hasLocation ? (longitude as number) : null;

  if (!initialRegionRef.current) {
    initialRegionRef.current = {
      latitude: pickedLatitude ?? DEFAULT_LATITUDE,
      longitude: pickedLongitude ?? DEFAULT_LONGITUDE,
      latitudeDelta: DEFAULT_DELTA,
      longitudeDelta: DEFAULT_DELTA,
    };
  }

  // Solo movemos la cámara cuando cambian las coordenadas, para no
  // devolver el mapa a su centro en cada render.
  useEffect(() => {
    if (pickedLatitude === null || pickedLongitude === null) return;
    if (!mapRef.current || typeof mapRef.current.animateToRegion !== 'function') {
      return;
    }
    mapRef.current.animateToRegion(
      {
        latitude: pickedLatitude,
        longitude: pickedLongitude,
        latitudeDelta: DEFAULT_DELTA,
        longitudeDelta: DEFAULT_DELTA,
      },
      250,
    );
  }, [pickedLatitude, pickedLongitude]);

  const handlePress = (event: MapPressEvent) => {
    const coordinate = event && event.nativeEvent
      ? event.nativeEvent.coordinate
      : null;
    if (!coordinate) return;
    const { latitude: nextLatitude, longitude: nextLongitude } = coordinate;
    if (typeof onPick === 'function') {
      onPick({ latitude: nextLatitude, longitude: nextLongitude });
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
        {pickedLatitude !== null && pickedLongitude !== null ? (
          <Marker
            coordinate={{ latitude: pickedLatitude, longitude: pickedLongitude }}
          />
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
