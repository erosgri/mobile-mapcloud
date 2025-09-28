import NetInfo from '@react-native-community/netinfo';
import { Platform } from 'react-native';

// Serviço para gerenciar conectividade e estado online/offline
class ConnectivityService {
  constructor() {
    this.isOnline = true;
    this.connectionType = 'unknown';
    this.listeners = [];
    this.checkInterval = null;
    this.lastCheckTime = null;
  }

  // Inicializar serviço de conectividade
  async initialize() {
    try {
      // Configurar listener de mudanças de rede
      NetInfo.addEventListener(state => {
        this.handleConnectionChange(state);
      });

      // Verificar conectividade inicial
      const state = await NetInfo.fetch();
      this.handleConnectionChange(state);

      // Iniciar verificação periódica
      this.startPeriodicCheck();

      console.log('Serviço de conectividade inicializado');
    } catch (error) {
      console.error('Erro ao inicializar serviço de conectividade:', error);
    }
  }

  // Parar serviço de conectividade
  stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.listeners = [];
  }

  // Lidar com mudanças de conectividade
  handleConnectionChange(state) {
    const wasOnline = this.isOnline;
    this.isOnline = state.isConnected && state.isInternetReachable;
    this.connectionType = state.type;
    this.lastCheckTime = new Date().toISOString();

    console.log(`Conectividade alterada: ${this.isOnline ? 'Online' : 'Offline'} (${this.connectionType})`);

    // Notificar listeners apenas se o status mudou
    if (wasOnline !== this.isOnline) {
      this.notifyListeners({
        isOnline: this.isOnline,
        connectionType: this.connectionType,
        wasOnline,
      });
    }
  }

  // Iniciar verificação periódica
  startPeriodicCheck(interval = 30000) { // 30 segundos
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }

    this.checkInterval = setInterval(async () => {
      try {
        const state = await NetInfo.fetch();
        this.handleConnectionChange(state);
      } catch (error) {
        console.error('Erro na verificação periódica de conectividade:', error);
      }
    }, interval);
  }

  // Adicionar listener de mudanças de conectividade
  addListener(callback) {
    this.listeners.push(callback);
    
    // Retornar função para remover listener
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Notificar listeners
  notifyListeners(data) {
    this.listeners.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Erro ao notificar listener de conectividade:', error);
      }
    });
  }

  // Verificar se está online
  isConnected() {
    return this.isOnline;
  }

  // Obter tipo de conexão
  getConnectionType() {
    return this.connectionType;
  }

  // Verificar se é conexão móvel
  isMobileConnection() {
    return this.connectionType === 'cellular';
  }

  // Verificar se é conexão WiFi
  isWiFiConnection() {
    return this.connectionType === 'wifi';
  }

  // Verificar se é conexão Ethernet
  isEthernetConnection() {
    return this.connectionType === 'ethernet';
  }

  // Verificar se é conexão de baixa qualidade (para otimizações)
  isLowQualityConnection() {
    return this.isMobileConnection() || this.connectionType === 'bluetooth';
  }

  // Obter informações detalhadas da conexão
  getConnectionInfo() {
    return {
      isOnline: this.isOnline,
      connectionType: this.connectionType,
      lastCheckTime: this.lastCheckTime,
      isMobile: this.isMobileConnection(),
      isWiFi: this.isWiFiConnection(),
      isEthernet: this.isEthernetConnection(),
      isLowQuality: this.isLowQualityConnection(),
    };
  }

  // Verificar conectividade com timeout
  async checkConnectivityWithTimeout(timeout = 5000) {
    return new Promise(async (resolve) => {
      const timeoutId = setTimeout(() => {
        resolve({
          isOnline: false,
          connectionType: 'timeout',
          error: 'Timeout na verificação de conectividade',
        });
      }, timeout);

      try {
        const state = await NetInfo.fetch();
        clearTimeout(timeoutId);
        
        this.handleConnectionChange(state);
        resolve({
          isOnline: this.isOnline,
          connectionType: this.connectionType,
          error: null,
        });
      } catch (error) {
        clearTimeout(timeoutId);
        resolve({
          isOnline: false,
          connectionType: 'error',
          error: error.message,
        });
      }
    });
  }

  // Aguardar conectividade
  async waitForConnectivity(timeout = 60000) { // 60 segundos
    return new Promise((resolve, reject) => {
      if (this.isOnline) {
        resolve(true);
        return;
      }

      const timeoutId = setTimeout(() => {
        reject(new Error('Timeout aguardando conectividade'));
      }, timeout);

      const removeListener = this.addListener(({ isOnline }) => {
        if (isOnline) {
          clearTimeout(timeoutId);
          removeListener();
          resolve(true);
        }
      });
    });
  }

  // Verificar se deve sincronizar (baseado na qualidade da conexão)
  shouldSync() {
    if (!this.isOnline) {
      return false;
    }

    // Em conexões de baixa qualidade, sincronizar apenas itens críticos
    if (this.isLowQualityConnection()) {
      return 'critical_only';
    }

    // Em conexões boas, sincronizar tudo
    return true;
  }

  // Obter configurações de sincronização baseadas na conexão
  getSyncSettings() {
    const connectionInfo = this.getConnectionInfo();

    if (!connectionInfo.isOnline) {
      return {
        enabled: false,
        batchSize: 0,
        delay: 0,
        retryAttempts: 0,
      };
    }

    if (connectionInfo.isLowQuality) {
      return {
        enabled: true,
        batchSize: 5, // Menos itens por vez
        delay: 10000, // 10 segundos entre tentativas
        retryAttempts: 2,
        priority: 'high', // Apenas itens de alta prioridade
      };
    }

    return {
      enabled: true,
      batchSize: 20, // Mais itens por vez
      delay: 5000, // 5 segundos entre tentativas
      retryAttempts: 3,
      priority: 'all', // Todos os itens
    };
  }
}

export default new ConnectivityService();
