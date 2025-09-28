import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SyncService from '../services/syncService';

const SyncQueue = () => {
  const [queueStatus, setQueueStatus] = useState({
    total: 0,
    pending: 0,
    synced: 0,
    error: 0,
    failed: 0,
    isOnline: false,
    isSyncing: false
  });
  const [queueItems, setQueueItems] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadQueueData();
    
    // Atualizar dados a cada 5 segundos
    const interval = setInterval(loadQueueData, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadQueueData = () => {
    const status = SyncService.getQueueStatus();
    const items = SyncService.getQueueItems();
    
    setQueueStatus(status);
    setQueueItems(items);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    loadQueueData();
    setRefreshing(false);
  };

  const handleRetryFailed = async () => {
    await SyncService.retryFailedItems();
    loadQueueData();
  };

  const handleClearSynced = async () => {
    const result = await SyncService.clearSyncedItems();
    if (result.removed > 0) {
      Alert.alert(
        'Itens Removidos',
        `${result.removed} itens confirmados pelo servidor foram removidos.\n\n` +
        `${result.remaining} itens permanecem na fila.`,
        [{ text: 'OK' }]
      );
    } else {
      Alert.alert(
        'Nenhum Item para Remover',
        'Não há itens confirmados pelo servidor para remover.',
        [{ text: 'OK' }]
      );
    }
    loadQueueData();
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Ionicons name="time-outline" size={16} color="#ff9800" />;
      case 'synced':
        return <Ionicons name="checkmark-circle" size={16} color="#4caf50" />;
      case 'error':
        return <Ionicons name="alert-circle" size={16} color="#f44336" />;
      case 'failed':
        return <Ionicons name="close-circle" size={16} color="#9e9e9e" />;
      default:
        return <Ionicons name="help-circle" size={16} color="#9e9e9e" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Aguardando Sincronização';
      case 'synced':
        return 'Confirmado pelo Servidor';
      case 'error':
        return 'Erro na Sincronização';
      case 'failed':
        return 'Falhou (Removido)';
      default:
        return 'Desconhecido';
    }
  };

  const getTypeText = (type) => {
    switch (type) {
      case 'delivery_update':
        return 'Atualização de Entrega';
      case 'delivery_completion':
        return 'Conclusão de Entrega';
      case 'delivery_photo':
        return 'Foto de Entrega';
      case 'delivery_signature':
        return 'Assinatura';
      case 'delivery_rating':
        return 'Avaliação';
      case 'delivery_failure':
        return 'Falha de Entrega';
      default:
        return type;
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons 
            name={queueStatus.isOnline ? "wifi" : "wifi-off"} 
            size={20} 
            color={queueStatus.isOnline ? "#4caf50" : "#f44336"} 
          />
          <Text style={styles.headerTitle}>Fila de Sincronização</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.headerCount}>{queueStatus.total}</Text>
        </View>
      </View>

      {/* Status Cards */}
      <View style={styles.statusContainer}>
        <View style={styles.statusCard}>
          <Text style={styles.statusNumber}>{queueStatus.pending}</Text>
          <Text style={styles.statusLabel}>Pendentes</Text>
        </View>
        <View style={styles.statusCard}>
          <Text style={[styles.statusNumber, { color: '#4caf50' }]}>{queueStatus.synced}</Text>
          <Text style={styles.statusLabel}>Sincronizados</Text>
        </View>
        <View style={styles.statusCard}>
          <Text style={[styles.statusNumber, { color: '#f44336' }]}>{queueStatus.error}</Text>
          <Text style={styles.statusLabel}>Erros</Text>
        </View>
        <View style={styles.statusCard}>
          <Text style={[styles.statusNumber, { color: '#9e9e9e' }]}>{queueStatus.failed}</Text>
          <Text style={styles.statusLabel}>Falharam</Text>
        </View>
      </View>

      {/* Status da Rede */}
      <View style={styles.networkStatus}>
        <Ionicons 
          name={queueStatus.isOnline ? "checkmark-circle" : "close-circle"} 
          size={16} 
          color={queueStatus.isOnline ? "#4caf50" : "#f44336"} 
        />
        <Text style={[
          styles.networkText,
          { color: queueStatus.isOnline ? "#4caf50" : "#f44336" }
        ]}>
          {queueStatus.isOnline ? 'Conectado' : 'Desconectado'}
        </Text>
        {queueStatus.isSyncing && (
          <Text style={styles.syncingText}>Sincronizando...</Text>
        )}
      </View>

      {/* Ações */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.retryButton]}
          onPress={handleRetryFailed}
          disabled={queueStatus.error === 0}
        >
          <Ionicons name="refresh" size={16} color="#fff" />
          <Text style={styles.actionButtonText}>Tentar Novamente</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.clearButton]}
          onPress={handleClearSynced}
          disabled={queueStatus.synced === 0}
        >
          <Ionicons name="trash" size={16} color="#fff" />
          <Text style={styles.actionButtonText}>Limpar Sincronizados</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de Itens */}
      <ScrollView 
        style={styles.itemsContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {queueItems.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="checkmark-circle" size={48} color="#4caf50" />
            <Text style={styles.emptyText}>Fila vazia</Text>
            <Text style={styles.emptySubtext}>Todos os itens foram sincronizados</Text>
          </View>
        ) : (
          queueItems.map((item) => (
            <View key={item.id} style={styles.queueItem}>
              <View style={styles.itemLeft}>
                {getStatusIcon(item.status)}
                <View style={styles.itemInfo}>
                  <Text style={styles.itemType}>{getTypeText(item.type)}</Text>
                  <Text style={styles.itemTimestamp}>
                    {formatTimestamp(item.timestamp)}
                  </Text>
                  {item.retryCount > 0 && (
                    <Text style={styles.retryCount}>
                      Tentativas: {item.retryCount}
                    </Text>
                  )}
                  {item.serverId && (
                    <Text style={styles.serverId}>
                      ID Servidor: {item.serverId}
                    </Text>
                  )}
                  {item.confirmedAt && (
                    <Text style={styles.confirmedAt}>
                      Confirmado: {formatTimestamp(item.confirmedAt)}
                    </Text>
                  )}
                </View>
              </View>
              <View style={styles.itemRight}>
                <Text style={[
                  styles.statusText,
                  { color: item.status === 'synced' ? '#4caf50' : 
                           item.status === 'error' ? '#f44336' : 
                           item.status === 'failed' ? '#9e9e9e' : '#ff9800' }
                ]}>
                  {getStatusText(item.status)}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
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
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  headerRight: {
    backgroundColor: '#2196F3',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  headerCount: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  statusContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  statusCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  statusNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ff9800',
  },
  statusLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  networkStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    gap: 8,
  },
  networkText: {
    fontSize: 14,
    fontWeight: '500',
  },
  syncingText: {
    fontSize: 12,
    color: '#2196F3',
    marginLeft: 'auto',
  },
  actionsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  retryButton: {
    backgroundColor: '#ff9800',
  },
  clearButton: {
    backgroundColor: '#9e9e9e',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  itemsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4caf50',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  queueItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  itemTimestamp: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  retryCount: {
    fontSize: 11,
    color: '#f44336',
    marginTop: 2,
  },
  serverId: {
    fontSize: 10,
    color: '#4caf50',
    marginTop: 2,
    fontWeight: '600',
  },
  confirmedAt: {
    fontSize: 10,
    color: '#4caf50',
    marginTop: 2,
  },
  itemRight: {
    alignItems: 'flex-end',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default SyncQueue;
