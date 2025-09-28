import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import Button from '../components/Button';
import DatabaseService from '../services/databaseService';

const MotoristasListScreen = ({ navigation }) => {
  const [motoristas, setMotoristas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadMotoristas();
  }, []);

  const loadMotoristas = async () => {
    try {
      const motoristasList = await DatabaseService.listarMotoristas();
      setMotoristas(motoristasList);
    } catch (error) {
      console.error('Erro ao carregar motoristas:', error);
      Alert.alert('Erro', 'Erro ao carregar lista de motoristas');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMotoristas();
    setRefreshing(false);
  };

  const handleDeleteMotorista = (motorista) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja realmente desativar o motorista ${motorista.nome}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desativar',
          style: 'destructive',
          onPress: () => deleteMotorista(motorista.id),
        },
      ]
    );
  };

  const deleteMotorista = async (id) => {
    try {
      const result = await DatabaseService.desativarMotorista(id);
      if (result.success) {
        Alert.alert('Sucesso', 'Motorista desativado com sucesso');
        loadMotoristas();
      } else {
        Alert.alert('Erro', result.message);
      }
    } catch (error) {
      console.error('Erro ao desativar motorista:', error);
      Alert.alert('Erro', 'Erro ao desativar motorista');
    }
  };

  const formatCPF = (cpf) => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const formatPlaca = (placa) => {
    return placa.toUpperCase();
  };

  const renderMotoristaItem = ({ item }) => (
    <Card style={styles.motoristaCard}>
      <View style={styles.motoristaHeader}>
        <View style={styles.motoristaInfo}>
          <Text style={styles.motoristaNome}>{item.nome}</Text>
          <Text style={styles.motoristaCPF}>CPF: {formatCPF(item.cpf)}</Text>
          <Text style={styles.motoristaPlaca}>Placa: {formatPlaca(item.placa_carro)}</Text>
          {item.telefone && (
            <Text style={styles.motoristaTelefone}>Tel: {item.telefone}</Text>
          )}
          {item.email && (
            <Text style={styles.motoristaEmail}>Email: {item.email}</Text>
          )}
        </View>
        <View style={styles.motoristaActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDeleteMotorista(item)}
          >
            <Ionicons name="trash-outline" size={20} color="#f44336" />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.motoristaFooter}>
        <Text style={styles.motoristaData}>
          Cadastrado em: {new Date(item.data_cadastro).toLocaleDateString('pt-BR')}
        </Text>
      </View>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="car-outline" size={64} color="#ccc" />
      <Text style={styles.emptyTitle}>Nenhum motorista cadastrado</Text>
      <Text style={styles.emptySubtitle}>
        Cadastre o primeiro motorista para começar
      </Text>
      <Button
        title="Cadastrar Motorista"
        onPress={() => navigation.navigate('MotoristaCadastro')}
        variant="primary"
        style={styles.emptyButton}
      />
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Carregando motoristas...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Motoristas Cadastrados</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('MotoristaCadastro')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={motoristas}
        renderItem={renderMotoristaItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#2196F3']}
          />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#2196F3',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 20,
  },
  motoristaCard: {
    marginBottom: 15,
  },
  motoristaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  motoristaInfo: {
    flex: 1,
  },
  motoristaNome: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  motoristaCPF: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  motoristaPlaca: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  motoristaTelefone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  motoristaEmail: {
    fontSize: 14,
    color: '#666',
  },
  motoristaActions: {
    marginLeft: 10,
  },
  actionButton: {
    padding: 8,
  },
  motoristaFooter: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  motoristaData: {
    fontSize: 12,
    color: '#999',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  emptyButton: {
    paddingHorizontal: 30,
  },
});

export default MotoristasListScreen;
