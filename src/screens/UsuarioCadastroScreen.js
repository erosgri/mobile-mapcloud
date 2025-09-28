import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import Card from '../components/Card';
import DatabaseService from '../services/databaseService';

const UsuarioCadastroScreen = ({ route, navigation }) => {
  const { motorista_id, motorista_nome } = route.params;
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Limpar erro do campo quando usuário começar a digitar
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validar username
    if (!formData.username.trim()) {
      newErrors.username = 'Username é obrigatório';
    } else if (formData.username.trim().length < 3) {
      newErrors.username = 'Username deve ter pelo menos 3 caracteres';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Username deve conter apenas letras, números e _';
    }

    // Validar senha
    if (!formData.password.trim()) {
      newErrors.password = 'Senha é obrigatória';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
    }

    // Validar confirmação de senha
    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Confirmação de senha é obrigatória';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Senhas não coincidem';
    }

    // Validar email (opcional, mas se preenchido deve ser válido)
    if (formData.email && !isValidEmail(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Erro', 'Por favor, corrija os erros no formulário');
      return;
    }

    setLoading(true);

    try {
      // Criar usuário para o motorista
      const result = await DatabaseService.criarUsuarioMotorista({
        username: formData.username.trim(),
        password: formData.password,
        nome: motorista_nome,
        email: formData.email || null,
        motorista_id: motorista_id,
      });
      
      if (result.success) {
        Alert.alert(
          'Sucesso', 
          'Usuário criado com sucesso!\n\nO motorista já pode fazer login no sistema.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Login')
            }
          ]
        );
      } else {
        Alert.alert('Erro', result.message);
      }
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      Alert.alert('Erro', 'Erro interno. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (field, label, placeholder, secureText = false, showToggle = false) => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputWrapper, errors[field] && styles.inputError]}>
        <TextInput
          style={styles.textInput}
          placeholder={placeholder}
          value={formData[field]}
          onChangeText={(text) => handleInputChange(field, text)}
          secureTextEntry={secureText}
          autoCapitalize={field === 'email' ? 'none' : 'default'}
          autoCorrect={false}
          editable={!loading}
        />
        {showToggle && (
          <TouchableOpacity
            onPress={() => {
              if (field === 'password') {
                setShowPassword(!showPassword);
              } else {
                setShowConfirmPassword(!showConfirmPassword);
              }
            }}
            style={styles.eyeIcon}
            disabled={loading}
          >
            <Ionicons
              name={secureText ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color="#666"
            />
          </TouchableOpacity>
        )}
      </View>
      {errors[field] && (
        <Text style={styles.errorText}>{errors[field]}</Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#2196F3" />
            </TouchableOpacity>
            <Text style={styles.title}>Criar Usuário</Text>
          </View>

          {/* Motorista Info */}
          <Card style={styles.motoristaCard}>
            <View style={styles.motoristaHeader}>
              <Ionicons name="person" size={24} color="#2196F3" />
              <Text style={styles.motoristaTitle}>Motorista</Text>
            </View>
            <Text style={styles.motoristaName}>{motorista_nome}</Text>
            <Text style={styles.motoristaSubtitle}>
              Criando usuário para login no sistema
            </Text>
          </Card>

          {/* Form */}
          <Card style={styles.formCard}>
            <Text style={styles.formTitle}>Dados de Acesso</Text>
            <Text style={styles.formSubtitle}>
              Defina username e senha para o motorista
            </Text>

            <View style={styles.form}>
              {renderInput('username', 'Username *', 'Digite o username', false, false)}
              {renderInput('password', 'Senha *', 'Digite a senha', !showPassword, true)}
              {renderInput('confirmPassword', 'Confirmar Senha *', 'Confirme a senha', !showConfirmPassword, true)}
              {renderInput('email', 'Email', 'email@exemplo.com', false, false)}
            </View>

            <View style={styles.buttonContainer}>
              <Button
                title="Criar Usuário"
                onPress={handleSubmit}
                variant="primary"
                size="large"
                loading={loading}
                disabled={loading}
                style={styles.submitButton}
              />
            </View>
          </Card>

          {/* Info */}
          <Card style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Ionicons name="information-circle" size={20} color="#2196F3" />
              <Text style={styles.infoTitle}>Informações</Text>
            </View>
            <Text style={styles.infoText}>
              • O username deve ser único no sistema{'\n'}
              • A senha deve ter pelo menos 6 caracteres{'\n'}
              • O email é opcional{'\n'}
              • Após criar o usuário, o motorista poderá fazer login
            </Text>
          </Card>
        </ScrollView>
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
  scrollContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    marginRight: 15,
    padding: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  motoristaCard: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196F3',
    marginBottom: 20,
  },
  motoristaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  motoristaTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
    marginLeft: 8,
  },
  motoristaName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  motoristaSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  formCard: {
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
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
    paddingVertical: 12,
  },
  inputError: {
    borderColor: '#f44336',
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  eyeIcon: {
    padding: 4,
  },
  errorText: {
    fontSize: 12,
    color: '#f44336',
    marginTop: 4,
  },
  buttonContainer: {
    marginTop: 20,
  },
  submitButton: {
    width: '100%',
  },
  infoCard: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e9ecef',
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default UsuarioCadastroScreen;
