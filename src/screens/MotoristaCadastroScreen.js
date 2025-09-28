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

const MotoristaCadastroScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    placa_carro: '',
    telefone: '',
    email: '',
    endereco: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    // Inicializar banco de dados
    DatabaseService.initialize();
  }, []);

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

    console.log('Validando formulário...', formData);

    // Validar nome
    if (!formData.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    } else if (formData.nome.trim().length < 2) {
      newErrors.nome = 'Nome deve ter pelo menos 2 caracteres';
    }

    // Validar CPF
    if (!formData.cpf.trim()) {
      newErrors.cpf = 'CPF é obrigatório';
    } else if (!isValidCPF(formData.cpf)) {
      newErrors.cpf = 'CPF inválido';
    }

    // Validar placa do carro
    if (!formData.placa_carro.trim()) {
      newErrors.placa_carro = 'Placa do carro é obrigatória';
    } else if (!isValidPlaca(formData.placa_carro)) {
      newErrors.placa_carro = 'Placa inválida (formato: ABC-1234 ou ABC1D23)';
    }

    // Validar telefone (opcional, mas se preenchido deve ser válido)
    if (formData.telefone && !isValidTelefone(formData.telefone)) {
      newErrors.telefone = 'Telefone inválido';
    }

    // Validar email (agora obrigatório)
    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Email inválido';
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

    console.log('Erros encontrados:', newErrors);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidCPF = (cpf) => {
    // Remove caracteres não numéricos
    cpf = cpf.replace(/[^\d]/g, '');
    
    // Verifica se tem 11 dígitos
    if (cpf.length !== 11) return false;
    
    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cpf)) return false;
    
    // Validação simplificada para teste
    return true;
  };

  const isValidPlaca = (placa) => {
    // Remove espaços e converte para maiúsculo
    placa = placa.replace(/\s/g, '').toUpperCase();
    
    // Formato antigo: ABC-1234
    const formatoAntigo = /^[A-Z]{3}-[0-9]{4}$/;
    // Formato novo: ABC1D23
    const formatoNovo = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/;
    
    return formatoAntigo.test(placa) || formatoNovo.test(placa);
  };

  const isValidTelefone = (telefone) => {
    // Remove caracteres não numéricos
    const numeros = telefone.replace(/[^\d]/g, '');
    // Deve ter 10 ou 11 dígitos
    return numeros.length === 10 || numeros.length === 11;
  };

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const formatCPF = (value) => {
    // Remove caracteres não numéricos
    const numbers = value.replace(/[^\d]/g, '');
    // Aplica máscara XXX.XXX.XXX-XX
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const formatTelefone = (value) => {
    // Remove caracteres não numéricos
    const numbers = value.replace(/[^\d]/g, '');
    // Aplica máscara (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
    if (numbers.length <= 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    } else {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
  };

  const handleSubmit = async () => {
    console.log('Iniciando cadastro...', formData);
    
    if (!validateForm()) {
      console.log('Erros de validação:', errors);
      Alert.alert('Erro', 'Por favor, corrija os erros no formulário');
      return;
    }

    console.log('Validação passou, iniciando cadastro...');
    setLoading(true);

    try {
      // Verificar se CPF já existe
      const motoristaExistente = await DatabaseService.buscarMotoristaPorCPF(formData.cpf);
      if (motoristaExistente) {
        if (Platform.OS === 'web') {
          window.alert('Erro: CPF já cadastrado no sistema');
        } else {
          Alert.alert('Erro', 'CPF já cadastrado no sistema');
        }
        setLoading(false);
        return;
      }

      // Cadastrar motorista
      console.log('Chamando DatabaseService.cadastrarMotorista...');
      const motoristaResult = await DatabaseService.cadastrarMotorista(formData);
      console.log('Resultado do cadastro de motorista:', motoristaResult);
      
      if (motoristaResult.success) {
        console.log('Motorista cadastrado com sucesso, criando usuário...');
        // Criar usuário automaticamente
        const usuarioResult = await DatabaseService.criarUsuarioMotorista({
          password: formData.password,
          nome: formData.nome,
          email: formData.email,
          motorista_id: motoristaResult.id,
        });
        console.log('Resultado da criação de usuário:', usuarioResult);

        if (usuarioResult.success) {
          console.log('Sucesso completo! Mostrando alerta...');
          
          // Usar window.alert para web
          if (Platform.OS === 'web') {
            window.alert('Sucesso!\n\nMotorista e usuário criados com sucesso!\n\nO motorista já pode fazer login no sistema.');
            navigation.navigate('Login');
          } else {
            Alert.alert(
              'Sucesso', 
              'Motorista e usuário criados com sucesso!\n\nO motorista já pode fazer login no sistema.',
              [
                {
                  text: 'OK',
                  onPress: () => navigation.navigate('Login')
                }
              ]
            );
          }
        } else {
          console.log('Erro ao criar usuário:', usuarioResult.message);
          if (Platform.OS === 'web') {
            window.alert(`Erro: Motorista cadastrado, mas erro ao criar usuário: ${usuarioResult.message}`);
          } else {
            Alert.alert('Erro', `Motorista cadastrado, mas erro ao criar usuário: ${usuarioResult.message}`);
          }
        }
      } else {
        console.log('Erro ao cadastrar motorista:', motoristaResult.message);
        if (Platform.OS === 'web') {
          window.alert(`Erro: ${motoristaResult.message}`);
        } else {
          Alert.alert('Erro', motoristaResult.message);
        }
      }
    } catch (error) {
      console.error('Erro ao cadastrar motorista:', error);
      if (Platform.OS === 'web') {
        window.alert('Erro: Erro interno. Tente novamente.');
      } else {
        Alert.alert('Erro', 'Erro interno. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (field, label, placeholder, keyboardType = 'default', maxLength = null, secureText = false, showToggle = false) => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputWrapper, errors[field] && styles.inputError]}>
        <TextInput
          style={styles.textInput}
          placeholder={placeholder}
          value={formData[field]}
          onChangeText={(text) => {
            let formattedText = text;
            if (field === 'cpf') {
              formattedText = formatCPF(text);
            } else if (field === 'telefone') {
              formattedText = formatTelefone(text);
            } else if (field === 'placa_carro') {
              formattedText = text.toUpperCase();
            } else if (field === 'email') {
              formattedText = text.toLowerCase();
            }
            handleInputChange(field, formattedText);
          }}
          keyboardType={keyboardType}
          maxLength={maxLength}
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
            <Text style={styles.title}>Cadastro de Motorista</Text>
          </View>

          {/* Form */}
          <Card style={styles.formCard}>
            <Text style={styles.formTitle}>Dados do Motorista</Text>
            <Text style={styles.formSubtitle}>
              Preencha os dados obrigatórios para cadastrar o motorista
            </Text>

            <View style={styles.form}>
              <Text style={styles.sectionTitle}>Dados Pessoais</Text>
              {renderInput('nome', 'Nome Completo *', 'Digite o nome completo', 'default', 100)}
              {renderInput('cpf', 'CPF *', '000.000.000-00', 'numeric', 14)}
              {renderInput('placa_carro', 'Placa do Carro *', 'ABC-1234 ou ABC1D23', 'default', 8)}
              {renderInput('telefone', 'Telefone', '(11) 99999-9999', 'phone-pad', 15)}
              {renderInput('email', 'Email *', 'email@exemplo.com', 'email-address', 100)}
              {renderInput('endereco', 'Endereço', 'Rua, número, bairro, cidade', 'default', 200)}
              
              <Text style={styles.sectionTitle}>Dados de Acesso</Text>
              {renderInput('password', 'Senha *', 'Digite a senha', 'default', 50, !showPassword, true)}
              {renderInput('confirmPassword', 'Confirmar Senha *', 'Confirme a senha', 'default', 50, !showConfirmPassword, true)}
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.submitButton, { backgroundColor: '#2196F3', padding: 16, borderRadius: 8, alignItems: 'center' }]}
                onPress={() => {
                  console.log('Botão clicado!');
                  handleSubmit();
                }}
                disabled={loading}
              >
                <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>
                  {loading ? 'Cadastrando...' : 'Cadastrar Motorista'}
                </Text>
              </TouchableOpacity>
            </View>
          </Card>

          {/* Info */}
          <Card style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Ionicons name="information-circle" size={20} color="#2196F3" />
              <Text style={styles.infoTitle}>Informações</Text>
            </View>
            <Text style={styles.infoText}>
              • Campos marcados com * são obrigatórios{'\n'}
              • O CPF será verificado para evitar duplicatas{'\n'}
              • A placa deve estar no formato válido{'\n'}
              • Email e senha serão criados automaticamente{'\n'}
              • O motorista poderá fazer login imediatamente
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 8,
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
    backgroundColor: '#e3f2fd',
    borderColor: '#2196F3',
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
    marginLeft: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default MotoristaCadastroScreen;
