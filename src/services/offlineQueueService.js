import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';

// Serviço para gerenciar fila offline robusta
class OfflineQueueService {
  constructor() {
    this.QUEUE_KEY = 'offline_queue';
    this.MEDIA_QUEUE_KEY = 'media_queue';
    this.SYNC_STATUS_KEY = 'sync_status';
    this.MAX_RETRY_ATTEMPTS = 5;
    this.RETRY_DELAY = 30000; // 30 segundos
    this.MAX_QUEUE_SIZE = 1000; // Máximo de itens na fila
  }

  // Adicionar item à fila offline
  async addToQueue(item) {
    try {
      const queue = await this.getQueue();
      
      // Verificar se a fila não está cheia
      if (queue.length >= this.MAX_QUEUE_SIZE) {
        throw new Error('Fila offline está cheia. Sincronize os dados antes de continuar.');
      }

      const queueItem = {
        id: this.generateId(),
        type: item.type, // 'delivery', 'photo', 'signature', 'rating'
        data: item.data,
        timestamp: new Date().toISOString(),
        retryCount: 0,
        priority: item.priority || 'normal', // 'high', 'normal', 'low'
        status: 'pending', // 'pending', 'syncing', 'synced', 'failed'
        metadata: item.metadata || {},
      };

      queue.push(queueItem);
      await this.saveQueue(queue);
      
      console.log(`Item adicionado à fila offline: ${queueItem.id}`);
      return queueItem.id;
    } catch (error) {
      console.error('Erro ao adicionar item à fila:', error);
      throw error;
    }
  }

  // Adicionar mídia à fila offline
  async addMediaToQueue(mediaItem) {
    try {
      const mediaQueue = await this.getMediaQueue();
      
      // Salvar arquivo localmente
      const localPath = await this.saveMediaLocally(mediaItem);
      
      const queueItem = {
        id: this.generateId(),
        type: 'media',
        originalPath: mediaItem.uri,
        localPath: localPath,
        fileName: mediaItem.fileName || `media_${Date.now()}.jpg`,
        mimeType: mediaItem.mimeType || 'image/jpeg',
        size: mediaItem.size || 0,
        deliveryId: mediaItem.deliveryId,
        timestamp: new Date().toISOString(),
        retryCount: 0,
        status: 'pending',
        metadata: mediaItem.metadata || {},
      };

      mediaQueue.push(queueItem);
      await this.saveMediaQueue(mediaQueue);
      
      console.log(`Mídia adicionada à fila offline: ${queueItem.id}`);
      return queueItem.id;
    } catch (error) {
      console.error('Erro ao adicionar mídia à fila:', error);
      throw error;
    }
  }

  // Salvar mídia localmente
  async saveMediaLocally(mediaItem) {
    try {
      const fileName = mediaItem.fileName || `media_${Date.now()}.jpg`;
      const localPath = `${FileSystem.documentDirectory}offline_media/${fileName}`;
      
      // Criar diretório se não existir
      const dir = `${FileSystem.documentDirectory}offline_media/`;
      const dirInfo = await FileSystem.getInfoAsync(dir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      }

      // Copiar arquivo
      await FileSystem.copyAsync({
        from: mediaItem.uri,
        to: localPath,
      });

      return localPath;
    } catch (error) {
      console.error('Erro ao salvar mídia localmente:', error);
      throw error;
    }
  }

  // Obter fila offline
  async getQueue() {
    try {
      const queue = await AsyncStorage.getItem(this.QUEUE_KEY);
      return queue ? JSON.parse(queue) : [];
    } catch (error) {
      console.error('Erro ao obter fila offline:', error);
      return [];
    }
  }

  // Obter fila de mídia
  async getMediaQueue() {
    try {
      const mediaQueue = await AsyncStorage.getItem(this.MEDIA_QUEUE_KEY);
      return mediaQueue ? JSON.parse(mediaQueue) : [];
    } catch (error) {
      console.error('Erro ao obter fila de mídia:', error);
      return [];
    }
  }

  // Salvar fila offline
  async saveQueue(queue) {
    try {
      await AsyncStorage.setItem(this.QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error('Erro ao salvar fila offline:', error);
      throw error;
    }
  }

  // Salvar fila de mídia
  async saveMediaQueue(mediaQueue) {
    try {
      await AsyncStorage.setItem(this.MEDIA_QUEUE_KEY, JSON.stringify(mediaQueue));
    } catch (error) {
      console.error('Erro ao salvar fila de mídia:', error);
      throw error;
    }
  }

  // Processar fila offline
  async processQueue(apiService) {
    try {
      const queue = await this.getQueue();
      const mediaQueue = await this.getMediaQueue();
      
      const pendingItems = queue.filter(item => item.status === 'pending');
      const pendingMedia = mediaQueue.filter(item => item.status === 'pending');

      console.log(`Processando ${pendingItems.length} itens da fila e ${pendingMedia.length} mídias`);

      // Processar itens por prioridade
      const highPriority = pendingItems.filter(item => item.priority === 'high');
      const normalPriority = pendingItems.filter(item => item.priority === 'normal');
      const lowPriority = pendingItems.filter(item => item.priority === 'low');

      const itemsToProcess = [...highPriority, ...normalPriority, ...lowPriority];

      for (const item of itemsToProcess) {
        await this.processQueueItem(item, apiService);
      }

      // Processar mídias
      for (const mediaItem of pendingMedia) {
        await this.processMediaItem(mediaItem, apiService);
      }

      return {
        success: true,
        processedItems: itemsToProcess.length,
        processedMedia: pendingMedia.length,
      };
    } catch (error) {
      console.error('Erro ao processar fila offline:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Processar item individual da fila
  async processQueueItem(item, apiService) {
    try {
      // Marcar como sincronizando
      await this.updateItemStatus(item.id, 'syncing');

      let result;
      
      switch (item.type) {
        case 'delivery':
          result = await apiService.syncDelivery(item.data.deliveryId, item.data);
          break;
        case 'delivery_status':
          result = await apiService.updateDeliveryStatus(item.data.deliveryId, item.data.status, item.data);
          break;
        case 'rating':
          result = await apiService.submitRating(item.data.deliveryId, item.data.rating);
          break;
        case 'signature':
          result = await apiService.uploadSignature(item.data.deliveryId, item.data.signature);
          break;
        default:
          throw new Error(`Tipo de item não suportado: ${item.type}`);
      }

      if (result.success) {
        // Marcar como sincronizado e remover da fila
        await this.removeFromQueue(item.id);
        console.log(`Item sincronizado com sucesso: ${item.id}`);
      } else {
        throw new Error(result.message || 'Erro na sincronização');
      }
    } catch (error) {
      console.error(`Erro ao processar item ${item.id}:`, error);
      await this.handleItemError(item, error);
    }
  }

  // Processar item de mídia
  async processMediaItem(mediaItem, apiService) {
    try {
      // Marcar como sincronizando
      await this.updateMediaItemStatus(mediaItem.id, 'syncing');

      // Preparar dados para upload
      const formData = new FormData();
      formData.append('file', {
        uri: mediaItem.localPath,
        type: mediaItem.mimeType,
        name: mediaItem.fileName,
      });
      formData.append('deliveryId', mediaItem.deliveryId);
      formData.append('metadata', JSON.stringify(mediaItem.metadata));

      const result = await apiService.uploadDeliveryPhotos(mediaItem.deliveryId, [formData]);

      if (result.success) {
        // Marcar como sincronizado e remover da fila
        await this.removeFromMediaQueue(mediaItem.id);
        // Remover arquivo local
        await this.deleteLocalMedia(mediaItem.localPath);
        console.log(`Mídia sincronizada com sucesso: ${mediaItem.id}`);
      } else {
        throw new Error(result.message || 'Erro no upload da mídia');
      }
    } catch (error) {
      console.error(`Erro ao processar mídia ${mediaItem.id}:`, error);
      await this.handleMediaItemError(mediaItem, error);
    }
  }

  // Tratar erro de item
  async handleItemError(item, error) {
    const newRetryCount = item.retryCount + 1;
    
    if (newRetryCount >= this.MAX_RETRY_ATTEMPTS) {
      // Máximo de tentativas atingido
      await this.updateItemStatus(item.id, 'failed');
      console.error(`Item ${item.id} falhou definitivamente após ${newRetryCount} tentativas`);
    } else {
      // Agendar nova tentativa
      await this.updateItemRetryCount(item.id, newRetryCount);
      console.log(`Item ${item.id} agendado para nova tentativa (${newRetryCount}/${this.MAX_RETRY_ATTEMPTS})`);
    }
  }

  // Tratar erro de mídia
  async handleMediaItemError(mediaItem, error) {
    const newRetryCount = mediaItem.retryCount + 1;
    
    if (newRetryCount >= this.MAX_RETRY_ATTEMPTS) {
      // Máximo de tentativas atingido
      await this.updateMediaItemStatus(mediaItem.id, 'failed');
      console.error(`Mídia ${mediaItem.id} falhou definitivamente após ${newRetryCount} tentativas`);
    } else {
      // Agendar nova tentativa
      await this.updateMediaItemRetryCount(mediaItem.id, newRetryCount);
      console.log(`Mídia ${mediaItem.id} agendada para nova tentativa (${newRetryCount}/${this.MAX_RETRY_ATTEMPTS})`);
    }
  }

  // Atualizar status do item
  async updateItemStatus(itemId, status) {
    try {
      const queue = await this.getQueue();
      const itemIndex = queue.findIndex(item => item.id === itemId);
      
      if (itemIndex !== -1) {
        queue[itemIndex].status = status;
        await this.saveQueue(queue);
      }
    } catch (error) {
      console.error('Erro ao atualizar status do item:', error);
    }
  }

  // Atualizar contador de tentativas
  async updateItemRetryCount(itemId, retryCount) {
    try {
      const queue = await this.getQueue();
      const itemIndex = queue.findIndex(item => item.id === itemId);
      
      if (itemIndex !== -1) {
        queue[itemIndex].retryCount = retryCount;
        queue[itemIndex].status = 'pending';
        await this.saveQueue(queue);
      }
    } catch (error) {
      console.error('Erro ao atualizar contador de tentativas:', error);
    }
  }

  // Atualizar status da mídia
  async updateMediaItemStatus(itemId, status) {
    try {
      const mediaQueue = await this.getMediaQueue();
      const itemIndex = mediaQueue.findIndex(item => item.id === itemId);
      
      if (itemIndex !== -1) {
        mediaQueue[itemIndex].status = status;
        await this.saveMediaQueue(mediaQueue);
      }
    } catch (error) {
      console.error('Erro ao atualizar status da mídia:', error);
    }
  }

  // Atualizar contador de tentativas da mídia
  async updateMediaItemRetryCount(itemId, retryCount) {
    try {
      const mediaQueue = await this.getMediaQueue();
      const itemIndex = mediaQueue.findIndex(item => item.id === itemId);
      
      if (itemIndex !== -1) {
        mediaQueue[itemIndex].retryCount = retryCount;
        mediaQueue[itemIndex].status = 'pending';
        await this.saveMediaQueue(mediaQueue);
      }
    } catch (error) {
      console.error('Erro ao atualizar contador de tentativas da mídia:', error);
    }
  }

  // Remover item da fila
  async removeFromQueue(itemId) {
    try {
      const queue = await this.getQueue();
      const filteredQueue = queue.filter(item => item.id !== itemId);
      await this.saveQueue(filteredQueue);
    } catch (error) {
      console.error('Erro ao remover item da fila:', error);
    }
  }

  // Remover mídia da fila
  async removeFromMediaQueue(itemId) {
    try {
      const mediaQueue = await this.getMediaQueue();
      const filteredQueue = mediaQueue.filter(item => item.id !== itemId);
      await this.saveMediaQueue(filteredQueue);
    } catch (error) {
      console.error('Erro ao remover mídia da fila:', error);
    }
  }

  // Deletar mídia local
  async deleteLocalMedia(localPath) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(localPath);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(localPath);
      }
    } catch (error) {
      console.error('Erro ao deletar mídia local:', error);
    }
  }

  // Obter estatísticas da fila
  async getQueueStats() {
    try {
      const queue = await this.getQueue();
      const mediaQueue = await this.getMediaQueue();
      
      const stats = {
        totalItems: queue.length,
        pendingItems: queue.filter(item => item.status === 'pending').length,
        syncingItems: queue.filter(item => item.status === 'syncing').length,
        syncedItems: queue.filter(item => item.status === 'synced').length,
        failedItems: queue.filter(item => item.status === 'failed').length,
        totalMedia: mediaQueue.length,
        pendingMedia: mediaQueue.filter(item => item.status === 'pending').length,
        syncingMedia: mediaQueue.filter(item => item.status === 'syncing').length,
        syncedMedia: mediaQueue.filter(item => item.status === 'synced').length,
        failedMedia: mediaQueue.filter(item => item.status === 'failed').length,
      };

      return stats;
    } catch (error) {
      console.error('Erro ao obter estatísticas da fila:', error);
      return {
        totalItems: 0,
        pendingItems: 0,
        syncingItems: 0,
        syncedItems: 0,
        failedItems: 0,
        totalMedia: 0,
        pendingMedia: 0,
        syncingMedia: 0,
        syncedMedia: 0,
        failedMedia: 0,
      };
    }
  }

  // Limpar fila sincronizada
  async clearSyncedItems() {
    try {
      const queue = await this.getQueue();
      const mediaQueue = await this.getMediaQueue();
      
      const pendingQueue = queue.filter(item => item.status !== 'synced');
      const pendingMediaQueue = mediaQueue.filter(item => item.status !== 'synced');
      
      await this.saveQueue(pendingQueue);
      await this.saveMediaQueue(pendingMediaQueue);
      
      const removedItems = queue.length - pendingQueue.length;
      const removedMedia = mediaQueue.length - pendingMediaQueue.length;
      
      return {
        success: true,
        removedItems,
        removedMedia,
      };
    } catch (error) {
      console.error('Erro ao limpar itens sincronizados:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Gerar ID único
  generateId() {
    return `queue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default new OfflineQueueService();
