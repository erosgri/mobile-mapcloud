// Serviço para comunicação com a API REST JSON do servidor
class ApiService {
  constructor() {
    this.baseURL = 'https://api.mapcloud.com.br'; // URL base da API
    this.token = null; // Token JWT para autenticação
    this.timeout = 30000; // 30 segundos
    this.retryAttempts = 3;
    this.retryDelay = 1000; // 1 segundo
  }

  // Headers padrão para todas as requisições
  getHeaders(includeContentType = true) {
    const headers = {
      'Accept': 'application/json',
      'X-Platform': 'mobile',
      'X-App-Version': '1.0.0',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    if (includeContentType) {
      headers['Content-Type'] = 'application/json';
    }

    return headers;
  }

  // Fazer requisição com retry automático
  async makeRequest(url, options = {}, attempt = 1) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return { success: true, data };

    } catch (error) {
      console.error(`Tentativa ${attempt} falhou:`, error);

      if (this.shouldRetry(error) && attempt < this.retryAttempts) {
        await this.delay(this.retryDelay * attempt);
        return this.makeRequest(url, options, attempt + 1);
      }
      
      return { success: false, error: error.message };
    }
  }

  // Verificar se deve tentar novamente
  shouldRetry(error) {
    if (error.name === 'AbortError') return true; // Timeout
    if (error.message.includes('Network')) return true; // Erro de rede
    if (error.message.includes('500')) return true; // Erro do servidor
    if (error.message.includes('502')) return true; // Bad Gateway
    if (error.message.includes('503')) return true; // Service Unavailable
    return false;
  }

  // Delay para retry
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // 1. POST /auth/login → Autenticação
  async authenticateDriver(credentials) {
    try {
      const url = `${this.baseURL}/auth/login`;
      const options = {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password
        }),
      };

      const response = await this.makeRequest(url, options);
      
      if (response.success) {
        // Salvar token para futuras requisições
        this.token = response.data.token;
        return response;
      } else {
        return response;
      }
    } catch (error) {
      console.error('Erro na autenticação:', error);
      return {
        success: false,
        error: 'Erro de conexão. Tente novamente.'
      };
    }
  }

  // 2. GET /entregas?motorista=123 → Lista de entregas
  async getDeliveries(motoristaId) {
    try {
      const url = `${this.baseURL}/entregas?motorista=${motoristaId}`;
      const options = {
        method: 'GET',
        headers: this.getHeaders(),
      };

      return await this.makeRequest(url, options);
    } catch (error) {
      console.error('Erro ao buscar entregas:', error);
      return {
        success: false,
        error: 'Erro ao carregar entregas'
      };
    }
  }

  // 3. POST /entregas/{id}/eventos → Registrar evento
  async registerEvent(deliveryId, eventData) {
    try {
      const url = `${this.baseURL}/entregas/${deliveryId}/eventos`;
      const options = {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(eventData),
      };

      return await this.makeRequest(url, options);
    } catch (error) {
      console.error('Erro ao registrar evento:', error);
      return {
        success: false,
        error: 'Erro ao registrar evento'
      };
    }
  }

  // 4. POST /entregas/{id}/concluir → Concluir entrega
  async completeDelivery(deliveryId, completionData) {
    try {
      const url = `${this.baseURL}/entregas/${deliveryId}/concluir`;
      const options = {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(completionData),
      };

      return await this.makeRequest(url, options);
    } catch (error) {
      console.error('Erro ao concluir entrega:', error);
      return {
        success: false,
        error: 'Erro ao concluir entrega'
      };
    }
  }

  // 5. POST /entregas/{id}/nao-entregue → Registrar não entrega
  async registerNonDelivery(deliveryId, failureData) {
    try {
      const url = `${this.baseURL}/entregas/${deliveryId}/nao-entregue`;
      const options = {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(failureData),
      };

      return await this.makeRequest(url, options);
    } catch (error) {
      console.error('Erro ao registrar não entrega:', error);
      return {
        success: false,
        error: 'Erro ao registrar não entrega'
      };
    }
  }

  // Sincronização inicial das entregas após login
  async syncInitialDeliveries(motoristaId) {
    try {
      console.log('📦 Sincronizando entregas iniciais...');
      
      const response = await this.getDeliveries(motoristaId);
      
      if (response.success) {
        // Salvar entregas localmente
        const StorageService = require('./storageService');
        await StorageService.saveDeliveries(response.data.entregas || []);
        
        console.log(`✅ ${response.data.entregas?.length || 0} entregas sincronizadas com sucesso`);
        return response;
      } else {
        return response;
      }
    } catch (error) {
      console.error('❌ Erro na sincronização inicial:', error);
      return {
        success: false,
        error: 'Erro ao sincronizar entregas iniciais'
      };
    }
  }

  // Verificar conectividade
  async checkConnectivity() {
    const url = `${this.baseURL}/health`;
    const options = {
      method: 'GET',
      headers: this.getHeaders(),
    };

    return this.makeRequest(url, options);
  }
}

export default new ApiService();