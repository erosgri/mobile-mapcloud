import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  Alert,
  TextInput,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import Button from '../components/Button';
import SyncService from '../services/syncService';
import StorageService from '../services/storageService';
import OfflineQueueService from '../services/offlineQueueService';
import ConnectivityService from '../services/connectivityService';

const DeliveriesScreen = ({ navigation }) => {
  const [deliveries, setDeliveries] = useState([]);
  const [filteredDeliveries, setFilteredDeliveries] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, pending, in_progress, completed, failed
  const [queueStats, setQueueStats] = useState({
    totalItems: 0,
    pendingItems: 0,
    syncedItems: 0,
    failedItems: 0,
  });

  // Dados mockados para demonstração
  const mockDeliveries = [
    {
      id: '1',
      clientName: 'João Silva',
      address: 'Rua das Flores, 123 - Centro',
      city: 'São Paulo - SP',
      status: 'pending', // pending, in_progress, completed, failed
      priority: 'high', // high, medium, low
      estimatedTime: '14:30',
      phone: '(11) 99999-9999',
      notes: 'Portão azul, tocar interfone 2',
      value: 45.50,
    },
    {
      id: '2',
      clientName: 'Maria Santos',
      address: 'Av. Paulista, 1000 - Bela Vista',
      city: 'São Paulo - SP',
      status: 'pending',
      priority: 'medium',
      estimatedTime: '15:00',
      phone: '(11) 88888-8888',
      notes: 'Apartamento 45, bloco B',
      value: 32.00,
    },
    {
      id: '3',
      clientName: 'Pedro Costa',
      address: 'Rua Augusta, 500 - Consolação',
      city: 'São Paulo - SP',
      status: 'in_progress',
      priority: 'low',
      estimatedTime: '16:15',
      phone: '(11) 77777-7777',
      notes: 'Receber com Dona Ana',
      value: 28.90,
    },
  ];

  useEffect(() => {
    loadDeliveries();
    loadQueueStats();
    
    // Inicializar serviços
    ConnectivityService.initialize();
    
    // Listener para mudanças de conectividade
    const removeListener = ConnectivityService.addListener((info) => {
      if (info.isOnline) {
        // Tentar sincronizar quando voltar online
        syncPendingData();
      }
    });

    return () => {
      removeListener();
    };
  }, []);

  // Filtrar entregas baseado na busca e filtro de status
  useEffect(() => {
    let filtered = deliveries;

    // Filtrar por status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(delivery => delivery.status === statusFilter);
    }

    // Filtrar por texto de busca
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      filtered = filtered.filter(delivery => 
        delivery.clientName.toLowerCase().includes(searchLower) ||
        delivery.address.toLowerCase().includes(searchLower) ||
        delivery.city.toLowerCase().includes(searchLower)
      );
    }

    setFilteredDeliveries(filtered);
  }, [deliveries, searchText, statusFilter]);

  const loadDeliveries = async () => {
    setLoading(true);
    try {
      // Carregar entregas do armazenamento local
      const localDeliveries = await StorageService.loadDeliveries();
      
      if (localDeliveries.length > 0) {
        setDeliveries(localDeliveries);
      } else {
        // Se não há dados locais, usar dados mockados
        setDeliveries(mockDeliveries);
        // Salvar dados mockados localmente
        await StorageService.saveDeliveries(mockDeliveries);
      }
    } catch (error) {
      console.error('Erro ao carregar entregas:', error);
      setDeliveries(mockDeliveries);
    } finally {
      setLoading(false);
    }
  };

  const loadQueueStats = async () => {
    try {
      const stats = SyncService.getQueueStatus();
      setQueueStats(stats);
    } catch (error) {
      console.error('Erro ao carregar estatísticas da fila:', error);
    }
  };

  const syncPendingData = async () => {
    try {
      const result = await SyncService.syncPendingItems();
      if (result.successCount > 0) {
        await loadQueueStats();
        Alert.alert('Sucesso', `${result.successCount} itens sincronizados!`);
      } else if (result.errorCount > 0) {
        Alert.alert('Aviso', `${result.errorCount} itens com erro na sincronização`);
      } else {
        Alert.alert('Info', 'Nenhum item pendente para sincronizar');
      }
    } catch (error) {
      console.error('Erro na sincronização:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      // Tentar sincronizar com o servidor
      await syncPendingData();
    } catch (error) {
      console.error('Erro na sincronização:', error);
    }
    await loadDeliveries();
    await loadQueueStats();
    setRefreshing(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#FF9800';
      case 'in_progress': return '#2196F3';
      case 'completed': return '#4CAF50';
      case 'failed': return '#f44336';
      default: return '#9E9E9E';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'in_progress': return 'Em Andamento';
      case 'completed': return 'Concluída';
      case 'failed': return 'Não Entregue';
      default: return 'Desconhecido';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#f44336';
      case 'medium': return '#FF9800';
      case 'low': return '#4CAF50';
      default: return '#9E9E9E';
    }
  };

  const getPriorityText = (priority) => {
    switch (priority) {
      case 'high': return 'Alta';
      case 'medium': return 'Média';
      case 'low': return 'Baixa';
      default: return 'Normal';
    }
  };

  const handleDeliveryPress = (delivery) => {
    navigation.navigate('DeliveryDetails', { delivery });
  };

  const handleStartDelivery = async (deliveryId) => {
    Alert.alert(
      'Iniciar Entrega',
      'Deseja iniciar esta entrega?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Iniciar', 
          onPress: async () => {
            try {
              const startTime = new Date().toISOString();
              
              // Atualizar status localmente
              const updated = await StorageService.updateDelivery(deliveryId, { 
                status: 'in_progress',
                startTime: startTime
              });
              
              if (updated) {
                setDeliveries(prev => 
                  prev.map(delivery => 
                    delivery.id === deliveryId 
                      ? { ...delivery, status: 'in_progress', startTime: startTime }
                      : delivery
                  )
                );
                
                // EVENTO INICIADA: Adicionar à fila de sincronização
                await SyncService.addToSyncQueue({
                  type: 'delivery_started',
                  data: {
                    deliveryId,
                    status: 'in_progress',
                    startTime: startTime,
                    eventType: 'INICIADA',
                    timestamp: startTime
                  }
                });
                
                console.log(`🚀 Evento INICIADA adicionado à fila para entrega ${deliveryId}`);
                
                // Atualizar estatísticas da fila
                await loadQueueStats();
                
                Alert.alert('Sucesso', 'Entrega iniciada com sucesso!');
              }
            } catch (error) {
              console.error('Erro ao iniciar entrega:', error);
              Alert.alert('Erro', 'Não foi possível iniciar a entrega');
            }
          }
        }
      ]
    );
  };

  const handleCompleteDelivery = async (deliveryId) => {
    Alert.alert(
      'Concluir Entrega',
      'Deseja marcar esta entrega como concluída?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Concluir', 
          onPress: async () => {
            try {
              // Atualizar status localmente
              const updated = await StorageService.updateDelivery(deliveryId, { 
                status: 'completed',
                completedTime: new Date().toISOString()
              });
              
              if (updated) {
                setDeliveries(prev => 
                  prev.map(delivery => 
                    delivery.id === deliveryId 
                      ? { ...delivery, status: 'completed', completedTime: new Date().toISOString() }
                      : delivery
                  )
                );
                
                // Adicionar à fila de sincronização
                await SyncService.addToSyncQueue({
                  type: 'delivery_update',
                  data: {
                    deliveryId,
                    status: 'completed',
                    completedTime: new Date().toISOString()
                  }
                });
                
                // Atualizar estatísticas da fila
                await loadQueueStats();
              }
            } catch (error) {
              console.error('Erro ao concluir entrega:', error);
              Alert.alert('Erro', 'Não foi possível concluir a entrega');
            }
          }
        }
      ]
    );
  };

  const handleFailDelivery = async (deliveryId) => {
    Alert.alert(
      'Falhar Entrega',
      'Deseja marcar esta entrega como não entregue?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Falhar', 
          onPress: async () => {
            try {
              // Atualizar status localmente
              const updated = await StorageService.updateDelivery(deliveryId, { 
                status: 'failed',
                failedTime: new Date().toISOString()
              });
              
              if (updated) {
                setDeliveries(prev => 
                  prev.map(delivery => 
                    delivery.id === deliveryId 
                      ? { ...delivery, status: 'failed', failedTime: new Date().toISOString() }
                      : delivery
                  )
                );
                
                // Adicionar à fila de sincronização
                await SyncService.addToSyncQueue({
                  type: 'delivery_update',
                  data: {
                    deliveryId,
                    status: 'failed',
                    failedTime: new Date().toISOString()
                  }
                });
                
                // Atualizar estatísticas da fila
                await loadQueueStats();
              }
            } catch (error) {
              console.error('Erro ao falhar entrega:', error);
              Alert.alert('Erro', 'Não foi possível marcar a entrega como falhada');
            }
          }
        }
      ]
    );
  };

  const renderDeliveryItem = ({ item }) => (
    <Card style={[styles.deliveryCard, { borderLeftWidth: 4, borderLeftColor: getStatusColor(item.status) }]}>
      <TouchableOpacity 
        onPress={() => handleDeliveryPress(item)}
        style={styles.deliveryContent}
      >
        <View style={styles.deliveryHeader}>
          <View style={styles.clientInfo}>
            <Text style={styles.clientName}>{item.clientName}</Text>
            <View style={styles.priorityContainer}>
              <View style={[styles.priorityDot, { backgroundColor: getPriorityColor(item.priority) }]} />
              <Text style={[styles.priorityText, { color: getPriorityColor(item.priority) }]}>
                {getPriorityText(item.priority)}
              </Text>
            </View>
          </View>
          <View style={styles.statusContainer}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
              <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.deliveryDetails}>
          <View style={styles.addressContainer}>
            <Ionicons name="location-outline" size={16} color="#666" />
            <Text style={styles.addressText}>{item.address}</Text>
          </View>
          <Text style={styles.cityText}>{item.city}</Text>
        </View>

        <View style={styles.deliveryFooter}>
          <View style={styles.timeContainer}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.timeText}>{item.estimatedTime}</Text>
          </View>
          <Text style={styles.valueText}>R$ {item.value.toFixed(2)}</Text>
        </View>

        {item.notes && (
          <View style={styles.notesContainer}>
            <Ionicons name="information-circle-outline" size={16} color="#666" />
            <Text style={styles.notesText}>{item.notes}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Ações Rápidas */}
      <View style={styles.quickActionsContainer}>
        {item.status === 'pending' && (
          <TouchableOpacity
            style={[styles.quickActionButton, styles.startButton]}
            onPress={() => handleStartDelivery(item.id)}
          >
            <Ionicons name="play-outline" size={20} color="#fff" />
            <Text style={styles.quickActionText}>Iniciar</Text>
          </TouchableOpacity>
        )}
        
        {item.status === 'in_progress' && (
          <>
            <TouchableOpacity
              style={[styles.quickActionButton, styles.completeButton]}
              onPress={() => handleCompleteDelivery(item.id)}
            >
              <Ionicons name="checkmark-outline" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Concluir</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickActionButton, styles.failButton]}
              onPress={() => handleFailDelivery(item.id)}
            >
              <Ionicons name="close-outline" size={20} color="#fff" />
              <Text style={styles.quickActionText}>Falhar</Text>
            </TouchableOpacity>
          </>
        )}
        
        <TouchableOpacity
          style={[styles.quickActionButton, styles.detailsButton]}
          onPress={() => handleDeliveryPress(item)}
        >
          <Ionicons name="eye-outline" size={20} color="#2196F3" />
          <Text style={[styles.quickActionText, { color: '#2196F3' }]}>Detalhes</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="checkmark-circle-outline" size={64} color="#4CAF50" />
      <Text style={styles.emptyTitle}>Nenhuma entrega pendente</Text>
      <Text style={styles.emptySubtitle}>
        Você concluiu todas as entregas do dia! 🎉
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Entregas do Dia</Text>
        <TouchableOpacity 
          style={styles.syncButton}
          onPress={onRefresh}
        >
          <Ionicons name="refresh-outline" size={24} color="#2196F3" />
        </TouchableOpacity>
      </View>

      {/* Barra de Busca */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search-outline" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por cliente ou endereço..."
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#999"
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filtros de Status */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
        contentContainerStyle={styles.filtersContent}
      >
        <TouchableOpacity
          style={[styles.filterButton, statusFilter === 'all' && styles.filterButtonActive]}
          onPress={() => setStatusFilter('all')}
        >
          <Text style={[styles.filterText, statusFilter === 'all' && styles.filterTextActive]}>
            Todas ({deliveries.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, statusFilter === 'pending' && styles.filterButtonActive]}
          onPress={() => setStatusFilter('pending')}
        >
          <Text style={[styles.filterText, statusFilter === 'pending' && styles.filterTextActive]}>
            Pendentes ({deliveries.filter(d => d.status === 'pending').length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, statusFilter === 'in_progress' && styles.filterButtonActive]}
          onPress={() => setStatusFilter('in_progress')}
        >
          <Text style={[styles.filterText, statusFilter === 'in_progress' && styles.filterTextActive]}>
            Em Andamento ({deliveries.filter(d => d.status === 'in_progress').length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, statusFilter === 'completed' && styles.filterButtonActive]}
          onPress={() => setStatusFilter('completed')}
        >
          <Text style={[styles.filterText, statusFilter === 'completed' && styles.filterTextActive]}>
            Concluídas ({deliveries.filter(d => d.status === 'completed').length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, statusFilter === 'failed' && styles.filterButtonActive]}
          onPress={() => setStatusFilter('failed')}
        >
          <Text style={[styles.filterText, statusFilter === 'failed' && styles.filterTextActive]}>
            Falhadas ({deliveries.filter(d => d.status === 'failed').length})
          </Text>
        </TouchableOpacity>
      </ScrollView>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{deliveries.filter(d => d.status === 'completed').length}</Text>
            <Text style={styles.statLabel}>Concluídas</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{deliveries.filter(d => d.status === 'in_progress').length}</Text>
            <Text style={styles.statLabel}>Em Andamento</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{deliveries.filter(d => d.status === 'pending').length}</Text>
            <Text style={styles.statLabel}>Pendentes</Text>
          </View>
        </View>

        {/* Indicador de fila de sincronização */}
        {queueStats.pending > 0 && (
          <View style={styles.queueIndicator}>
            <Ionicons name="cloud-upload-outline" size={20} color="#FF9800" />
            <Text style={styles.queueText}>
              {queueStats.pending} item(s) aguardando sincronização
            </Text>
            <TouchableOpacity 
              onPress={() => navigation.navigate('SyncQueue')} 
              style={styles.syncButton}
            >
              <Text style={styles.syncButtonText}>Ver Fila</Text>
            </TouchableOpacity>
          </View>
        )}

      <FlatList
        data={filteredDeliveries}
        renderItem={renderDeliveryItem}
        keyExtractor={(item) => item.id}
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
  syncButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 13, // Aumentado de 12 para 13
    color: '#666',
    marginTop: 4,
  },
  listContainer: {
    padding: 20,
  },
  deliveryCard: {
    marginBottom: 18, // Aumentado de 15 para 18
  },
  deliveryContent: {
    padding: 0,
  },
  deliveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  priorityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  priorityText: {
    fontSize: 13, // Aumentado de 12 para 13
    fontWeight: '600',
  },
  statusContainer: {
    marginLeft: 10,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 13, // Aumentado de 12 para 13
    fontWeight: '600',
  },
  deliveryDetails: {
    marginBottom: 10,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    flex: 1,
  },
  cityText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 22,
  },
  deliveryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  valueText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  notesContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  notesText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
    flex: 1,
    fontStyle: 'italic',
  },
  actionContainer: {
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  actionButton: {
    alignSelf: 'flex-start',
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
    lineHeight: 24,
  },
  queueIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    marginHorizontal: 20,
    marginTop: 10,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  queueText: {
    flex: 1,
    fontSize: 14,
    color: '#E65100',
    marginLeft: 8,
  },
  syncButton: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  syncButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  quickActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    gap: 10, // Aumentado de 8 para 10
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12, // Aumentado de 8 para 12
    borderRadius: 20,
    flex: 1,
    justifyContent: 'center',
    gap: 6, // Aumentado de 4 para 6
    minHeight: 44, // Altura mínima para touch
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  completeButton: {
    backgroundColor: '#2196F3',
  },
  failButton: {
    backgroundColor: '#f44336',
  },
  detailsButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  quickActionText: {
    color: '#fff',
    fontSize: 14, // Aumentado de 12 para 14
    fontWeight: '600',
  },
  searchContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
  },
  filtersContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filtersContent: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 10,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 12, // Aumentado de 8 para 12
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    minHeight: 44, // Altura mínima para touch
  },
  filterButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  filterText: {
    fontSize: 15, // Aumentado de 14 para 15
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default DeliveriesScreen;
