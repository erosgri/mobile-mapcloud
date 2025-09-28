import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ConnectivityStatus from './src/components/ConnectivityStatus';
import AuthChecker from './src/components/AuthChecker';

// Importar telas
import LoginScreen from './src/screens/LoginScreen';
import MotoristaCadastroScreen from './src/screens/MotoristaCadastroScreen';
import UsuarioCadastroScreen from './src/screens/UsuarioCadastroScreen';
import MotoristasListScreen from './src/screens/MotoristasListScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import DeliveriesScreen from './src/screens/DeliveriesScreen';
import DeliveryDetailsScreen from './src/screens/DeliveryDetailsScreen';
import SyncQueueScreen from './src/screens/SyncQueueScreen';

const Stack = createStackNavigator();

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleConnectivityPress = () => {
    // Navegar para a fila de sincronização
    // Esta função será chamada quando o status de conectividade for pressionado
    console.log('Navegando para fila de sincronização');
  };

  const handleAuthChange = (authenticated) => {
    console.log('🔐 Status de autenticação alterado:', authenticated);
    setIsAuthenticated(authenticated);
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <ConnectivityStatus onPress={handleConnectivityPress} />
        <AuthChecker onAuthChange={handleAuthChange}>
          {(authenticated) => (
            <Stack.Navigator
              initialRouteName={authenticated ? "Deliveries" : "Login"}
              screenOptions={{
                headerStyle: {
                  backgroundColor: '#2196F3',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            >
              <Stack.Screen 
                name="Login" 
                component={LoginScreen} 
                options={{ headerShown: false }}
              />
              <Stack.Screen 
                name="MotoristaCadastro" 
                component={MotoristaCadastroScreen} 
                options={{ title: 'Cadastro de Motorista' }}
              />
              <Stack.Screen 
                name="UsuarioCadastro" 
                component={UsuarioCadastroScreen} 
                options={{ title: 'Criar Usuário' }}
              />
              <Stack.Screen 
                name="MotoristasList" 
                component={MotoristasListScreen} 
                options={{ title: 'Motoristas' }}
              />
              <Stack.Screen 
                name="Deliveries" 
                component={DeliveriesScreen} 
                options={{ title: 'Entregas do Dia' }}
              />
              <Stack.Screen 
                name="DeliveryDetails" 
                component={DeliveryDetailsScreen} 
                options={{ title: 'Detalhes da Entrega' }}
              />
              <Stack.Screen 
                name="SyncQueue" 
                component={SyncQueueScreen} 
                options={{ title: 'Fila de Sincronização' }}
              />
              <Stack.Screen 
                name="Home" 
                component={HomeScreen} 
                options={{ title: 'Mobile MapCloud' }}
              />
              <Stack.Screen 
                name="Profile" 
                component={ProfileScreen} 
                options={{ title: 'Perfil' }}
              />
              <Stack.Screen 
                name="Settings" 
                component={SettingsScreen} 
                options={{ title: 'Configurações' }}
              />
            </Stack.Navigator>
          )}
        </AuthChecker>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}