import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ConnectivityService from '../services/connectivityService';

const ConnectivityStatus = ({ onPress }) => {
  const [connectionInfo, setConnectionInfo] = useState({
    isOnline: true,
    connectionType: 'unknown',
  });
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    // Inicializar serviço de conectividade
    ConnectivityService.initialize();

    // Adicionar listener para mudanças de conectividade
    const removeListener = ConnectivityService.addListener((info) => {
      setConnectionInfo(info);
      
      // Animar mudança de status
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.delay(2000),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    });

    // Obter status inicial
    const initialInfo = ConnectivityService.getConnectionInfo();
    setConnectionInfo(initialInfo);

    return () => {
      removeListener();
    };
  }, []);

  const getStatusColor = () => {
    if (connectionInfo.isOnline) {
      switch (connectionInfo.connectionType) {
        case 'wifi':
          return '#4CAF50'; // Verde para WiFi
        case 'cellular':
          return '#FF9800'; // Laranja para celular
        case 'ethernet':
          return '#2196F3'; // Azul para ethernet
        default:
          return '#4CAF50'; // Verde padrão
      }
    }
    return '#f44336'; // Vermelho para offline
  };

  const getStatusIcon = () => {
    if (connectionInfo.isOnline) {
      switch (connectionInfo.connectionType) {
        case 'wifi':
          return 'wifi';
        case 'cellular':
          return 'cellular';
        case 'ethernet':
          return 'hardware-chip';
        default:
          return 'checkmark-circle';
      }
    }
    return 'close-circle';
  };

  const getStatusText = () => {
    if (connectionInfo.isOnline) {
      switch (connectionInfo.connectionType) {
        case 'wifi':
          return 'WiFi';
        case 'cellular':
          return 'Dados Móveis';
        case 'ethernet':
          return 'Ethernet';
        default:
          return 'Online';
      }
    }
    return 'Offline';
  };

  const getStatusMessage = () => {
    if (connectionInfo.isOnline) {
      if (connectionInfo.isLowQuality) {
        return 'Conexão lenta - sincronização limitada';
      }
      return 'Conectado - sincronização ativa';
    }
    return 'Sem conexão - modo offline';
  };

  if (!connectionInfo.isOnline) {
    return (
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.statusBar} onPress={onPress}>
          <View style={[styles.statusIndicator, { backgroundColor: getStatusColor() }]}>
            <Ionicons name={getStatusIcon()} size={16} color="#fff" />
          </View>
          <View style={styles.statusContent}>
            <Text style={styles.statusText}>{getStatusText()}</Text>
            <Text style={styles.statusMessage}>{getStatusMessage()}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#666" />
        </TouchableOpacity>
      </Animated.View>
    );
  }

  // Mostrar apenas quando há mudança de status ou em conexões de baixa qualidade
  if (connectionInfo.isLowQuality) {
    return (
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <TouchableOpacity style={styles.statusBar} onPress={onPress}>
          <View style={[styles.statusIndicator, { backgroundColor: getStatusColor() }]}>
            <Ionicons name={getStatusIcon()} size={16} color="#fff" />
          </View>
          <View style={styles.statusContent}>
            <Text style={styles.statusText}>{getStatusText()}</Text>
            <Text style={styles.statusMessage}>{getStatusMessage()}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color="#666" />
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statusIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statusContent: {
    flex: 1,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  statusMessage: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});

export default ConnectivityStatus;
