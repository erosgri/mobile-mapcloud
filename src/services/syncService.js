import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Serviço para gerenciar sincronização de dados
class SyncService {
  constructor() {
    this.isOnline = false;
    this.syncQueue = [];
    this.isSyncing = false;
    this.syncInterval = null;
    // Inicialização será feita quando necessário
  }

  async init() {
    try {
      // Para web, assumir que está online por padrão
      if (Platform.OS === 'web') {
        this.isOnline = true;
        console.log('🌐 Modo web - assumindo conectividade');
      } else {
        // Verificar status da rede
        const netInfo = await NetInfo.fetch();
        this.isOnline = netInfo.isConnected;

        // Configurar listener de mudança de rede
        NetInfo.addEventListener(state => {
          this.handleNetworkChange(state.isConnected);
        });
      }

      // Carregar fila de sincronização do storage
      await this.loadSyncQueue();

      // Iniciar sincronização periódica
      this.startPeriodicSync();
      
      console.log('✅ SyncService inicializado com sucesso');
    } catch (error) {
      console.error('❌ Erro ao inicializar SyncService:', error);
      // Em caso de erro, assumir que está online
      this.isOnline = true;
    }
  }

  handleNetworkChange(isConnected) {
    const wasOffline = !this.isOnline;
    this.isOnline = isConnected;

    if (wasOffline && isConnected) {
      console.log('📡 Rede conectada - iniciando sincronização...');
      this.syncPendingItems();
    } else if (!isConnected) {
      console.log('📡 Rede desconectada - pausando sincronização...');
      this.stopPeriodicSync();
    }
  }

  startPeriodicSync() {
    if (this.syncInterval) return;

    this.syncInterval = setInterval(() => {
      if (this.isOnline && this.syncQueue.length > 0) {
        this.syncPendingItems();
      }
    }, 30000); // Sincronizar a cada 30 segundos
  }

  stopPeriodicSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  async loadSyncQueue() {
    try {
      const queueData = await AsyncStorage.getItem('syncQueue');
      if (queueData) {
        this.syncQueue = JSON.parse(queueData);
        console.log(`📦 Fila de sincronização carregada: ${this.syncQueue.length} itens`);
      }
    } catch (error) {
      console.error('Erro ao carregar fila de sincronização:', error);
    }
  }

  async saveSyncQueue() {
    try {
      await AsyncStorage.setItem('syncQueue', JSON.stringify(this.syncQueue));
    } catch (error) {
      console.error('Erro ao salvar fila de sincronização:', error);
    }
  }

  async addToSyncQueue(item) {
    // Inicializar se necessário
    if (this.syncQueue.length === 0) {
      await this.init();
    }

    const syncItem = {
      id: Date.now().toString(),
      type: item.type,
      data: item.data,
      timestamp: new Date().toISOString(),
      retryCount: 0,
      status: 'pending'
    };

    this.syncQueue.push(syncItem);
    await this.saveSyncQueue();

    console.log(`📝 Item adicionado à fila de sincronização: ${item.type}`);

    // Tentar sincronizar imediatamente se online
    if (this.isOnline) {
      this.syncPendingItems();
    }

    return syncItem.id;
  }

  async syncPendingItems() {
    if (this.isSyncing || !this.isOnline || this.syncQueue.length === 0) {
      return;
    }

    this.isSyncing = true;
    console.log(`🔄 Iniciando sincronização de ${this.syncQueue.length} itens...`);

    const itemsToSync = this.syncQueue.filter(item => item.status === 'pending');
    let successCount = 0;
    let errorCount = 0;

    for (const item of itemsToSync) {
      try {
        const result = await this.syncItem(item);
        
        // REGRA DE NEGÓCIO: Dados só são apagados após confirmação do servidor
        if (result.success && result.serverId) {
          // Servidor confirmou recebimento - pode marcar como sincronizado
          item.status = 'synced';
          item.serverId = result.serverId;
          item.confirmedAt = result.confirmedAt;
          successCount++;
          console.log(`✅ Item confirmado pelo servidor: ${item.type} (ID: ${result.serverId})`);
        } else if (result.success) {
          // Sincronizado mas sem confirmação explícita - manter na fila
          item.status = 'pending';
          item.lastSyncAttempt = new Date().toISOString();
          console.log(`⚠️ Item sincronizado mas aguardando confirmação: ${item.type}`);
        } else {
          throw new Error('Falha na sincronização');
        }
      } catch (error) {
        item.retryCount++;
        item.status = 'error';
        item.lastError = error.message;
        errorCount++;
        console.error(`❌ Erro ao sincronizar item ${item.type}:`, error);

        // Remover item após muitas tentativas
        if (item.retryCount >= 3) {
          item.status = 'failed';
          console.log(`💀 Item removido após 3 tentativas: ${item.type}`);
        }
      }
    }

    // REGRA DE NEGÓCIO: Só remover itens confirmados pelo servidor
    this.syncQueue = this.syncQueue.filter(item => 
      item.status === 'pending' || item.status === 'error' || item.status === 'synced'
    );

    await this.saveSyncQueue();

    this.isSyncing = false;
    console.log(`🎯 Sincronização concluída: ${successCount} sucessos, ${errorCount} erros`);

    return { successCount, errorCount };
  }

  async syncItem(item) {
    // Simular chamada para API com confirmação do servidor
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Aqui você implementaria as chamadas reais para sua API
    switch (item.type) {
      case 'delivery_update':
        return this.syncDeliveryUpdate(item.data);
      case 'delivery_started':
        return this.syncDeliveryStarted(item.data);
      case 'delivery_completion':
        return this.syncDeliveryCompletion(item.data);
      case 'delivery_photo':
        return this.syncDeliveryPhoto(item.data);
      case 'delivery_signature':
        return this.syncDeliverySignature(item.data);
      case 'delivery_rating':
        return this.syncDeliveryRating(item.data);
      case 'delivery_failure':
        return this.syncDeliveryFailure(item.data);
      default:
        throw new Error(`Tipo de item não suportado: ${item.type}`);
    }
  }

  async syncDeliveryUpdate(data) {
    // Simular API call para atualizar entrega
    console.log('📦 Sincronizando atualização de entrega:', data.deliveryId);
    return { success: true };
  }

  async syncDeliveryStarted(data) {
    // POST /entregas/{id}/eventos → Registrar evento INICIADA
    console.log('🚀 Sincronizando evento INICIADA:', data.deliveryId);
    
    const ApiService = require('./apiService').default;
    const response = await ApiService.registerEvent(data.deliveryId, {
      tipo: 'INICIADA',
      timestamp: data.timestamp,
      status: data.status,
      startTime: data.startTime
    });
    
    if (response.success) {
      return {
        success: true,
        deliveryId: data.deliveryId,
        eventType: 'INICIADA',
        serverId: response.data.id,
        confirmedAt: response.data.confirmedAt,
        message: 'Evento INICIADA confirmado pelo servidor'
      };
    } else {
      throw new Error(response.error || 'Falha ao registrar evento INICIADA');
    }
  }

  async syncDeliveryCompletion(data) {
    // POST /entregas/{id}/concluir → Concluir entrega
    console.log('✅ Sincronizando conclusão de entrega:', data.deliveryId);
    
    const ApiService = require('./apiService').default;
    const response = await ApiService.completeDelivery(data.deliveryId, {
      status: data.status,
      photos: data.photos,
      signature: data.signature,
      rating: data.rating,
      notes: data.notes,
      completedAt: data.completedAt
    });
    
    if (response.success) {
      return {
        success: true,
        deliveryId: data.deliveryId,
        serverId: response.data.id,
        confirmedAt: response.data.confirmedAt,
        message: 'Entrega confirmada pelo servidor'
      };
    } else {
      throw new Error(response.error || 'Falha ao concluir entrega');
    }
  }

  async syncDeliveryPhoto(data) {
    // Simular upload de foto
    console.log('📸 Sincronizando foto de entrega:', data.photoId);
    return { success: true };
  }

  async syncDeliverySignature(data) {
    // Simular upload de assinatura
    console.log('✍️ Sincronizando assinatura de entrega:', data.deliveryId);
    return { success: true };
  }

  async syncDeliveryRating(data) {
    // Simular envio de avaliação
    console.log('⭐ Sincronizando avaliação de entrega:', data.deliveryId);
    return { success: true };
  }

  async syncDeliveryFailure(data) {
    // POST /entregas/{id}/nao-entregue → Registrar não entrega
    console.log('❌ Sincronizando falha de entrega:', data.deliveryId);
    
    const ApiService = require('./apiService').default;
    const response = await ApiService.registerNonDelivery(data.deliveryId, {
      status: data.status,
      failureReason: data.failureReason,
      failureObservation: data.failureObservation,
      failurePhoto: data.failurePhoto,
      eventType: 'NÃO ENTREGUE',
      timestamp: data.timestamp
    });
    
    if (response.success) {
      return {
        success: true,
        deliveryId: data.deliveryId,
        eventType: 'NÃO ENTREGUE',
        serverId: response.data.id,
        confirmedAt: response.data.confirmedAt,
        message: 'Evento de não entrega confirmado pelo servidor'
      };
    } else {
      throw new Error(response.error || 'Falha ao registrar não entrega');
    }
  }

  getQueueStatus() {
    // Inicializar se necessário
    if (this.syncQueue.length === 0) {
      this.init();
    }

    const pending = this.syncQueue.filter(item => item.status === 'pending').length;
    const synced = this.syncQueue.filter(item => item.status === 'synced').length;
    const error = this.syncQueue.filter(item => item.status === 'error').length;
    const failed = this.syncQueue.filter(item => item.status === 'failed').length;

    return {
      total: this.syncQueue.length,
      pending,
      synced,
      error,
      failed,
      isOnline: this.isOnline,
      isSyncing: this.isSyncing
    };
  }

  getQueueItems() {
    return this.syncQueue;
  }

  async clearSyncedItems() {
    // REGRA DE NEGÓCIO: Só limpar itens confirmados pelo servidor
    const itemsToKeep = this.syncQueue.filter(item => item.status !== 'synced');
    const itemsToRemove = this.syncQueue.filter(item => item.status === 'synced');
    
    console.log(`🗑️ Removendo ${itemsToRemove.length} itens confirmados pelo servidor`);
    
    this.syncQueue = itemsToKeep;
    await this.saveSyncQueue();
    
    return {
      removed: itemsToRemove.length,
      remaining: itemsToKeep.length
    };
  }

  async retryFailedItems() {
    const failedItems = this.syncQueue.filter(item => item.status === 'error');
    for (const item of failedItems) {
      item.status = 'pending';
      item.retryCount = 0;
    }
    await this.saveSyncQueue();
    
    if (this.isOnline) {
      this.syncPendingItems();
    }
  }
}

export default new SyncService();