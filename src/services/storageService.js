import AsyncStorage from '@react-native-async-storage/async-storage';

// Serviço para gerenciar armazenamento local
class StorageService {
  // Chaves para armazenamento
  KEYS = {
    DELIVERIES: 'deliveries',
    PENDING_SYNC: 'pending_sync',
    USER_DATA: 'user_data',
    SETTINGS: 'settings',
  };

  // Salvar entregas localmente
  async saveDeliveries(deliveries) {
    try {
      await AsyncStorage.setItem(this.KEYS.DELIVERIES, JSON.stringify(deliveries));
      return true;
    } catch (error) {
      console.error('Erro ao salvar entregas:', error);
      return false;
    }
  }

  // Carregar entregas do armazenamento local
  async loadDeliveries() {
    try {
      const deliveries = await AsyncStorage.getItem(this.KEYS.DELIVERIES);
      return deliveries ? JSON.parse(deliveries) : [];
    } catch (error) {
      console.error('Erro ao carregar entregas:', error);
      return [];
    }
  }

  // Atualizar uma entrega específica
  async updateDelivery(deliveryId, updatedDelivery) {
    try {
      const deliveries = await this.loadDeliveries();
      const index = deliveries.findIndex(d => d.id === deliveryId);
      
      if (index !== -1) {
        deliveries[index] = { ...deliveries[index], ...updatedDelivery };
        await this.saveDeliveries(deliveries);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erro ao atualizar entrega:', error);
      return false;
    }
  }

  // Adicionar entrega à fila de sincronização
  async addToSyncQueue(deliveryId, syncData) {
    try {
      const pendingSync = await this.getPendingSync();
      const existingIndex = pendingSync.findIndex(item => item.deliveryId === deliveryId);
      
      const syncItem = {
        deliveryId,
        data: syncData,
        timestamp: new Date().toISOString(),
        retryCount: 0,
      };

      if (existingIndex !== -1) {
        pendingSync[existingIndex] = syncItem;
      } else {
        pendingSync.push(syncItem);
      }

      await AsyncStorage.setItem(this.KEYS.PENDING_SYNC, JSON.stringify(pendingSync));
      return true;
    } catch (error) {
      console.error('Erro ao adicionar à fila de sincronização:', error);
      return false;
    }
  }

  // Obter fila de sincronização pendente
  async getPendingSync() {
    try {
      const pendingSync = await AsyncStorage.getItem(this.KEYS.PENDING_SYNC);
      return pendingSync ? JSON.parse(pendingSync) : [];
    } catch (error) {
      console.error('Erro ao carregar fila de sincronização:', error);
      return [];
    }
  }

  // Remover item da fila de sincronização
  async removeFromSyncQueue(deliveryId) {
    try {
      const pendingSync = await this.getPendingSync();
      const filteredSync = pendingSync.filter(item => item.deliveryId !== deliveryId);
      await AsyncStorage.setItem(this.KEYS.PENDING_SYNC, JSON.stringify(filteredSync));
      return true;
    } catch (error) {
      console.error('Erro ao remover da fila de sincronização:', error);
      return false;
    }
  }

  // Marcar entrega como sincronizada
  async markDeliveryAsSynced(deliveryId) {
    try {
      const deliveries = await this.loadDeliveries();
      const index = deliveries.findIndex(d => d.id === deliveryId);
      
      if (index !== -1) {
        deliveries[index].synced = true;
        deliveries[index].syncTimestamp = new Date().toISOString();
        await this.saveDeliveries(deliveries);
        
        // Remover da fila de sincronização
        await this.removeFromSyncQueue(deliveryId);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erro ao marcar como sincronizada:', error);
      return false;
    }
  }

  // Salvar dados do usuário
  async saveUserData(userData) {
    try {
      await AsyncStorage.setItem(this.KEYS.USER_DATA, JSON.stringify(userData));
      return true;
    } catch (error) {
      console.error('Erro ao salvar dados do usuário:', error);
      return false;
    }
  }

  // Carregar dados do usuário
  async loadUserData() {
    try {
      const userData = await AsyncStorage.getItem(this.KEYS.USER_DATA);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Erro ao carregar dados do usuário:', error);
      return null;
    }
  }

  // Verificar se usuário está logado
  async isUserLoggedIn() {
    try {
      const userData = await this.loadUserData();
      return userData && userData.id;
    } catch (error) {
      console.error('Erro ao verificar login:', error);
      return false;
    }
  }

  // Fazer logout
  async logout() {
    try {
      await AsyncStorage.removeItem(this.KEYS.USER_DATA);
      return true;
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      return false;
    }
  }

  // Salvar configurações
  async saveSettings(settings) {
    try {
      await AsyncStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
      return true;
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      return false;
    }
  }

  // Carregar configurações
  async loadSettings() {
    try {
      const settings = await AsyncStorage.getItem(this.KEYS.SETTINGS);
      return settings ? JSON.parse(settings) : {};
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
      return {};
    }
  }

  // Limpar todos os dados (logout)
  async clearAllData() {
    try {
      await AsyncStorage.multiRemove([
        this.KEYS.DELIVERIES,
        this.KEYS.PENDING_SYNC,
        this.KEYS.USER_DATA,
        this.KEYS.SETTINGS,
      ]);
      return true;
    } catch (error) {
      console.error('Erro ao limpar dados:', error);
      return false;
    }
  }

  // Obter estatísticas de sincronização
  async getSyncStats() {
    try {
      const deliveries = await this.loadDeliveries();
      const pendingSync = await this.getPendingSync();
      
      const totalDeliveries = deliveries.length;
      const syncedDeliveries = deliveries.filter(d => d.synced).length;
      const pendingDeliveries = pendingSync.length;
      
      return {
        total: totalDeliveries,
        synced: syncedDeliveries,
        pending: pendingDeliveries,
        syncPercentage: totalDeliveries > 0 ? (syncedDeliveries / totalDeliveries) * 100 : 0,
      };
    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      return {
        total: 0,
        synced: 0,
        pending: 0,
        syncPercentage: 0,
      };
    }
  }

  // Verificar se há dados offline
  async hasOfflineData() {
    try {
      const deliveries = await this.loadDeliveries();
      const pendingSync = await this.getPendingSync();
      return deliveries.length > 0 || pendingSync.length > 0;
    } catch (error) {
      console.error('Erro ao verificar dados offline:', error);
      return false;
    }
  }
}

export default new StorageService();
