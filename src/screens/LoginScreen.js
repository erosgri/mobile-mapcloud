import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import Card from '../components/Card';
import StorageService from '../services/storageService';
import ApiService from '../services/apiService';

const LoginScreen = ({ navigation }) => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    // Verificar se há credenciais salvas
    loadSavedCredentials();
  }, []);

  const loadSavedCredentials = async () => {
    try {
      const savedCredentials = await StorageService.loadUserData();
      if (savedCredentials && savedCredentials.rememberMe) {
        setCredentials({
          email: savedCredentials.email || '',
          password: '',
          rememberMe: true,
        });
      }
    } catch (error) {
      console.error('Erro ao carregar credenciais salvas:', error);
    }
  };

  const handleLogin = async () => {
    if (!credentials.email.trim()) {
      if (Platform.OS === 'web') {
        window.alert('Erro: Por favor, digite seu email');
      } else {
        Alert.alert('Erro', 'Por favor, digite seu email');
      }
      return;
    }

    if (!credentials.password.trim()) {
      if (Platform.OS === 'web') {
        window.alert('Erro: Por favor, digite sua senha');
      } else {
        Alert.alert('Erro', 'Por favor, digite sua senha');
      }
      return;
    }

    setLoading(true);

    try {
      // Usar ApiService para autenticação
      const result = await ApiService.authenticateDriver({
        email: credentials.email,
        password: credentials.password,
      });
      
      if (result.success) {
        // Salvar dados do usuário
        const userData = {
          id: result.data.id,
          username: result.data.username,
          email: result.data.email,
          name: result.data.name,
          rememberMe: credentials.rememberMe,
          loginTime: new Date().toISOString(),
        };

        await StorageService.saveUserData(userData);

        // Sincronização inicial das entregas após login
        try {
          console.log('🔄 Iniciando sincronização inicial das entregas...');
          await ApiService.syncInitialDeliveries(result.data.motorista_id);
          console.log('✅ Sincronização inicial concluída');
        } catch (syncError) {
          console.warn('⚠️ Erro na sincronização inicial:', syncError);
          // Continua mesmo com erro de sincronização
        }

        // Navegar para a tela principal
        navigation.replace('Deliveries');
      } else {
        if (Platform.OS === 'web') {
          window.alert(`Erro: ${result.error || 'Email ou senha inválidos'}`);
        } else {
          Alert.alert('Erro', result.error || 'Email ou senha inválidos');
        }
      }
    } catch (error) {
      console.error('Erro no login:', error);
      if (Platform.OS === 'web') {
        window.alert('Erro: Erro de conexão. Tente novamente.');
      } else {
        Alert.alert('Erro', 'Erro de conexão. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };


  const handleInputChange = (field, value) => {
    setCredentials(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleRememberMe = () => {
    setCredentials(prev => ({
      ...prev,
      rememberMe: !prev.rememberMe,
    }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Ionicons name="car" size={60} color="#2196F3" />
            </View>
            <Text style={styles.title}>Mobile MapCloud</Text>
            <Text style={styles.subtitle}>Sistema de Entregas</Text>
          </View>

          {/* Login Form */}
          <Card style={styles.loginCard}>
            <Text style={styles.loginTitle}>Entrar</Text>
            <Text style={styles.loginSubtitle}>
              Digite suas credenciais para acessar o sistema
            </Text>

            <View style={styles.form}>
              {/* Username Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Email</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Digite seu email"
                    value={credentials.email}
                    onChangeText={(text) => handleInputChange('email', text)}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                  />
                </View>
              </View>

              {/* Password Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Senha</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    placeholder="Digite sua senha"
                    value={credentials.password}
                    onChangeText={(text) => handleInputChange('password', text)}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!loading}
                  />
                  <TouchableOpacity
                    onPress={togglePasswordVisibility}
                    style={styles.eyeIcon}
                    disabled={loading}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color="#666"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Remember Me */}
              <TouchableOpacity
                style={styles.rememberContainer}
                onPress={toggleRememberMe}
                disabled={loading}
              >
                <View style={styles.checkboxContainer}>
                  <View style={[styles.checkbox, credentials.rememberMe && styles.checkboxChecked]}>
                    {credentials.rememberMe && (
                      <Ionicons name="checkmark" size={16} color="#fff" />
                    )}
                  </View>
                  <Text style={styles.rememberText}>Lembrar sessão</Text>
                </View>
              </TouchableOpacity>

              {/* Login Button */}
              <Button
                title={loading ? 'Entrando...' : 'Entrar'}
                onPress={handleLogin}
                variant="primary"
                size="large"
                loading={loading}
                disabled={loading}
                style={styles.loginButton}
              />
            </View>
          </Card>

          {/* Demo Credentials */}
          <Card style={styles.demoCard}>
            <Text style={styles.demoTitle}>Credenciais de Demonstração</Text>
            <View style={styles.demoCredentials}>
              <View style={styles.demoItem}>
                <Text style={styles.demoLabel}>Admin:</Text>
                <Text style={styles.demoText}>admin@email.com / 123456</Text>
              </View>
              <View style={styles.demoItem}>
                <Text style={styles.demoLabel}>Entregador 1:</Text>
                <Text style={styles.demoText}>joao@email.com / 123456</Text>
              </View>
              <View style={styles.demoItem}>
                <Text style={styles.demoLabel}>Entregador 2:</Text>
                <Text style={styles.demoText}>maria@email.com / 123456</Text>
              </View>
            </View>
          </Card>

          {/* Cadastro Links */}
          <View style={styles.cadastroContainer}>
            <TouchableOpacity
              style={styles.cadastroButton}
              onPress={() => navigation.navigate('MotoristaCadastro')}
            >
              <Ionicons name="person-add-outline" size={20} color="#2196F3" />
              <Text style={styles.cadastroText}>Cadastrar Motorista</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.cadastroButton}
              onPress={() => navigation.navigate('MotoristasList')}
            >
              <Ionicons name="list-outline" size={20} color="#2196F3" />
              <Text style={styles.cadastroText}>Ver Motoristas</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  loginCard: {
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  loginSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  form: {
    gap: 20,
  },
  inputContainer: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 12,
  },
  eyeIcon: {
    padding: 4,
  },
  rememberContainer: {
    alignSelf: 'flex-start',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#ddd',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  rememberText: {
    fontSize: 14,
    color: '#666',
  },
  loginButton: {
    marginTop: 10,
  },
  demoCard: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e9ecef',
  },
  demoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  demoCredentials: {
    gap: 8,
  },
  demoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  demoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  demoText: {
    fontSize: 14,
    color: '#2196F3',
    fontFamily: 'monospace',
  },
  cadastroContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  cadastroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  cadastroText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default LoginScreen;
