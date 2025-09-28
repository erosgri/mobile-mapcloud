import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import StorageService from '../services/storageService';

const AuthChecker = ({ children, onAuthChange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Verificar se há sessão ativa
      const isLoggedIn = await StorageService.isUserLoggedIn();
      const userData = await StorageService.loadUserData();
      
      console.log('🔍 Verificando sessão:', { isLoggedIn, userData });
      
      const authenticated = isLoggedIn && userData && userData.id;
      setIsAuthenticated(authenticated);
      
      // Notificar o componente pai sobre o status de autenticação
      if (onAuthChange) {
        onAuthChange(authenticated);
      }
    } catch (error) {
      console.error('❌ Erro ao verificar autenticação:', error);
      setIsAuthenticated(false);
      if (onAuthChange) {
        onAuthChange(false);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return children(isAuthenticated);
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
});

export default AuthChecker;
