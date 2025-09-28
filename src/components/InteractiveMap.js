import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

const { width } = Dimensions.get('window');

const InteractiveMap = ({ 
  deliveryAddress, 
  deliveryCity, 
  clientName, 
  onNavigatePress 
}) => {
  const [showMap, setShowMap] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [deliveryLocation, setDeliveryLocation] = useState(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: -23.5505,
    longitude: -46.6333,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });

  useEffect(() => {
    getCurrentLocation();
    geocodeAddress();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({});
      setCurrentLocation(location.coords);
      
      setMapRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (error) {
      console.error('Erro ao obter localização:', error);
    }
  };

  const geocodeAddress = async () => {
    try {
      const fullAddress = `${deliveryAddress}, ${deliveryCity}`;
      const geocoded = await Location.geocodeAsync(fullAddress);
      if (geocoded.length > 0) {
        const { latitude, longitude } = geocoded[0];
        setDeliveryLocation({ latitude, longitude });
        
        setMapRegion({
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
    } catch (error) {
      console.error('Erro ao geocodificar endereço:', error);
    }
  };


  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Localização</Text>
        <View style={styles.buttons}>
          <TouchableOpacity 
            onPress={() => setShowMap(!showMap)} 
            style={styles.toggleButton}
          >
            <Ionicons 
              name={showMap ? "eye-off-outline" : "eye-outline"} 
              size={20} 
              color="#2196F3" 
            />
            <Text style={styles.buttonText}>
              {showMap ? 'Ocultar' : 'Mostrar'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onNavigatePress} style={styles.navigateButton}>
            <Ionicons name="navigate-outline" size={20} color="#2196F3" />
            <Text style={styles.buttonText}>Navegar</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      {showMap ? (
        <View style={styles.mapContainer}>
          <View style={styles.webMapContainer}>
            <View style={styles.webMapPlaceholder}>
              <Ionicons name="map" size={64} color="#2196F3" />
              <Text style={styles.webMapTitle}>Mapa Interativo</Text>
              <Text style={styles.webMapSubtitle}>
                📍 {deliveryAddress}, {deliveryCity}
              </Text>
              {currentLocation && (
                <Text style={styles.webMapSubtitle}>
                  📍 Sua localização atual detectada
                </Text>
              )}
              <View style={styles.webMapFeatures}>
                <View style={styles.webMapFeature}>
                  <Ionicons name="location" size={16} color="#4CAF50" />
                  <Text style={styles.webMapFeatureText}>Localização em tempo real</Text>
                </View>
                <View style={styles.webMapFeature}>
                  <Ionicons name="navigate" size={16} color="#2196F3" />
                  <Text style={styles.webMapFeatureText}>Navegação integrada</Text>
                </View>
                <View style={styles.webMapFeature}>
                  <Ionicons name="pin" size={16} color="#f44336" />
                  <Text style={styles.webMapFeatureText}>Marcador de destino</Text>
                </View>
              </View>
              <TouchableOpacity 
                style={styles.webMapButton}
                onPress={onNavigatePress}
              >
                <Ionicons name="navigate-outline" size={20} color="#fff" />
                <Text style={styles.webMapButtonText}>Abrir no Google Maps</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="map-outline" size={48} color="#ccc" />
          <Text style={styles.placeholderText}>
            Toque em "Mostrar" para visualizar o mapa interativo
          </Text>
          <Text style={styles.addressText}>
            {deliveryAddress}, {deliveryCity}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  buttons: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e8f5e8',
    borderRadius: 16,
    gap: 4,
  },
  navigateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f0f8ff',
    borderRadius: 16,
    gap: 4,
  },
  buttonText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '600',
  },
  mapContainer: {
    height: 300,
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    position: 'relative',
  },
  webMapContainer: {
    flex: 1,
    position: 'relative',
  },
  webMapPlaceholder: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  webMapTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
    marginTop: 16,
    marginBottom: 8,
  },
  webMapSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  webMapFeatures: {
    marginTop: 20,
    marginBottom: 20,
    width: '100%',
  },
  webMapFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  webMapFeatureText: {
    fontSize: 14,
    color: '#555',
    marginLeft: 12,
  },
  webMapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8,
  },
  webMapButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  placeholder: {
    height: 200,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
  },
  placeholderText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  addressText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
});

export default InteractiveMap;
