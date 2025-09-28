import { Platform } from 'react-native';

// Serviço para gerenciar banco de dados (mock para desenvolvimento)
class DatabaseService {
  constructor() {
    // Dados mock para desenvolvimento
    this.mockData = {
      motoristas: [
        {
          id: 1,
          nome: 'João Silva',
          cpf: '123.456.789-00',
          placa_carro: 'ABC-1234',
          telefone: '(11) 99999-9999',
          email: 'joao@email.com',
          endereco: 'Rua das Flores, 123',
          data_cadastro: '2024-01-01T00:00:00.000Z',
          ativo: 1,
          created_at: '2024-01-01T00:00:00.000Z',
          updated_at: '2024-01-01T00:00:00.000Z',
        },
        {
          id: 2,
          nome: 'Maria Santos',
          cpf: '987.654.321-00',
          placa_carro: 'XYZ-5678',
          telefone: '(11) 88888-8888',
          email: 'maria@email.com',
          endereco: 'Av. Principal, 456',
          data_cadastro: '2024-01-02T00:00:00.000Z',
          ativo: 1,
          created_at: '2024-01-02T00:00:00.000Z',
          updated_at: '2024-01-02T00:00:00.000Z',
        },
        {
          id: 1759096007310,
          nome: 'eros junior',
          cpf: '442.158.728-12',
          placa_carro: 'ABC-6666',
          telefone: '(11) 99305-2580',
          email: 'eros-gri@gmail.com',
          endereco: 'rua dos jurupis 65',
          data_cadastro: '2024-01-28T10:00:00.000Z',
          ativo: 1,
          created_at: '2024-01-28T10:00:00.000Z',
          updated_at: '2024-01-28T10:00:00.000Z',
        }
      ],
      usuarios: [
        {
          id: 1,
          username: 'admin@email.com',
          password: '123456',
          nome: 'Administrador',
          email: 'admin@email.com',
          tipo: 'admin',
          motorista_id: null,
          ativo: 1,
          created_at: '2024-01-01T00:00:00.000Z',
          updated_at: '2024-01-01T00:00:00.000Z',
        },
        {
          id: 2,
          username: 'joao@email.com',
          password: '123456',
          nome: 'João Silva',
          email: 'joao@email.com',
          tipo: 'motorista',
          motorista_id: 1,
          ativo: 1,
          created_at: '2024-01-01T00:00:00.000Z',
          updated_at: '2024-01-01T00:00:00.000Z',
        },
        {
          id: 3,
          username: 'maria@email.com',
          password: '123456',
          nome: 'Maria Santos',
          email: 'maria@email.com',
          tipo: 'motorista',
          motorista_id: 2,
          ativo: 1,
          created_at: '2024-01-02T00:00:00.000Z',
          updated_at: '2024-01-02T00:00:00.000Z',
        },
        {
          id: 1759096007311,
          username: 'eros-gri@gmail.com',
          password: '123456',
          nome: 'eros junior',
          email: 'eros-gri@gmail.com',
          tipo: 'motorista',
          motorista_id: 1759096007310,
          ativo: 1,
          created_at: '2024-01-28T10:00:00.000Z',
          updated_at: '2024-01-28T10:00:00.000Z',
        }
      ],
      entregas: [],
    };
  }

  // Inicializar banco de dados (mock)
  async initialize() {
    console.log('Usando dados mock para desenvolvimento');
    return;
  }


  // ===== MÉTODOS PARA MOTORISTAS =====

  // Cadastrar novo motorista
  async cadastrarMotorista(motoristaData) {
    try {
      const { nome, cpf, placa_carro, telefone, email, endereco } = motoristaData;
      
      // Verificar se CPF já existe
      const existingMotorista = this.mockData.motoristas.find(m => m.cpf === cpf);
      if (existingMotorista) {
        return {
          success: false,
          message: 'CPF já cadastrado no sistema'
        };
      }
      
      const newMotorista = {
        id: Date.now(),
        nome,
        cpf,
        placa_carro,
        telefone: telefone || null,
        email: email || null,
        endereco: endereco || null,
        data_cadastro: new Date().toISOString(),
        ativo: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      this.mockData.motoristas.push(newMotorista);
      
      return {
        success: true,
        id: newMotorista.id,
        message: 'Motorista cadastrado com sucesso'
      };
    } catch (error) {
      console.error('Erro ao cadastrar motorista:', error);
      return {
        success: false,
        message: 'Erro ao cadastrar motorista'
      };
    }
  }

  // Listar todos os motoristas
  async listarMotoristas() {
    try {
      return this.mockData.motoristas.filter(m => m.ativo === 1);
    } catch (error) {
      console.error('Erro ao listar motoristas:', error);
      return [];
    }
  }

  // Buscar motorista por ID
  async buscarMotoristaPorId(id) {
    try {
      const motorista = await this.db.getFirstAsync(`
        SELECT * FROM motoristas 
        WHERE id = ? AND ativo = 1
      `, [id]);
      return motorista;
    } catch (error) {
      console.error('Erro ao buscar motorista:', error);
      return null;
    }
  }

  // Buscar motorista por CPF
  async buscarMotoristaPorCPF(cpf) {
    try {
      return this.mockData.motoristas.find(m => m.cpf === cpf && m.ativo === 1) || null;
    } catch (error) {
      console.error('Erro ao buscar motorista por CPF:', error);
      return null;
    }
  }

  // Atualizar motorista
  async atualizarMotorista(id, motoristaData) {
    try {
      const { nome, cpf, placa_carro, telefone, email, endereco } = motoristaData;
      
      await this.db.runAsync(`
        UPDATE motoristas 
        SET nome = ?, cpf = ?, placa_carro = ?, telefone = ?, email = ?, endereco = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [nome, cpf, placa_carro, telefone || null, email || null, endereco || null, id]);

      return {
        success: true,
        message: 'Motorista atualizado com sucesso'
      };
    } catch (error) {
      console.error('Erro ao atualizar motorista:', error);
      return {
        success: false,
        message: 'Erro ao atualizar motorista'
      };
    }
  }

  // Desativar motorista (soft delete)
  async desativarMotorista(id) {
    try {
      await this.db.runAsync(`
        UPDATE motoristas 
        SET ativo = 0, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [id]);

      return {
        success: true,
        message: 'Motorista desativado com sucesso'
      };
    } catch (error) {
      console.error('Erro ao desativar motorista:', error);
      return {
        success: false,
        message: 'Erro ao desativar motorista'
      };
    }
  }

  // ===== MÉTODOS PARA USUÁRIOS =====

  // Criar usuário para motorista
  async criarUsuarioMotorista(usuarioData) {
    try {
      const { password, nome, email, motorista_id } = usuarioData;
      
      // Verificar se email já existe
      const existingUser = this.mockData.usuarios.find(u => u.email === email);
      if (existingUser) {
        return {
          success: false,
          message: 'Email já existe no sistema'
        };
      }
      
      const newUsuario = {
        id: Date.now(),
        username: email, // Usar email como username também
        password,
        nome,
        email: email,
        tipo: 'motorista',
        motorista_id,
        ativo: 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      this.mockData.usuarios.push(newUsuario);
      
      return {
        success: true,
        id: newUsuario.id,
        message: 'Usuário criado com sucesso'
      };
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      return {
        success: false,
        message: 'Erro ao criar usuário'
      };
    }
  }

  // Autenticar usuário
  async autenticarUsuario(email, password) {
    try {
      const usuario = this.mockData.usuarios.find(u => 
        u.email === email && u.password === password && u.ativo === 1
      );
      
      if (usuario) {
        const motorista = this.mockData.motoristas.find(m => m.id === usuario.motorista_id);
        
        return {
          ...usuario,
          motorista_nome: motorista?.nome || usuario.nome,
          cpf: motorista?.cpf || null,
          placa_carro: motorista?.placa_carro || null,
        };
      }
      
      return null;
    } catch (error) {
      console.error('Erro ao autenticar usuário:', error);
      return null;
    }
  }

  // ===== MÉTODOS PARA ENTREGAS =====

  // Cadastrar entrega
  async cadastrarEntrega(entregaData) {
    try {
      const {
        motorista_id,
        cliente_nome,
        cliente_endereco,
        cliente_telefone,
        valor,
        prioridade,
        observacoes,
        data_entrega,
        hora_prevista,
        latitude,
        longitude
      } = entregaData;

      const result = await this.db.runAsync(`
        INSERT INTO entregas (
          motorista_id, cliente_nome, cliente_endereco, cliente_telefone, 
          valor, prioridade, observacoes, data_entrega, hora_prevista, 
          latitude, longitude
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        motorista_id, cliente_nome, cliente_endereco, cliente_telefone || null,
        valor || null, prioridade || 'normal', observacoes || null,
        data_entrega || null, hora_prevista || null, latitude || null, longitude || null
      ]);

      return {
        success: true,
        id: result.lastInsertRowId,
        message: 'Entrega cadastrada com sucesso'
      };
    } catch (error) {
      console.error('Erro ao cadastrar entrega:', error);
      return {
        success: false,
        message: 'Erro ao cadastrar entrega'
      };
    }
  }

  // Listar entregas por motorista
  async listarEntregasPorMotorista(motorista_id, data = null) {
    try {
      let query = `
        SELECT * FROM entregas 
        WHERE motorista_id = ?
      `;
      let params = [motorista_id];

      if (data) {
        query += ` AND date(data_entrega) = ?`;
        params.push(data);
      }

      query += ` ORDER BY data_entrega ASC, hora_prevista ASC`;

      const entregas = await this.db.getAllAsync(query, params);
      return entregas;
    } catch (error) {
      console.error('Erro ao listar entregas:', error);
      return [];
    }
  }

  // ===== MÉTODOS UTILITÁRIOS =====

  // Executar query personalizada
  async executeQuery(query, params = []) {
    try {
      const result = await this.db.getAllAsync(query, params);
      return result;
    } catch (error) {
      console.error('Erro ao executar query:', error);
      throw error;
    }
  }

  // Fechar conexão
  async close() {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
    }
  }

  // Resetar banco (apenas para desenvolvimento)
  async resetDatabase() {
    try {
      await this.db.execAsync('DROP TABLE IF EXISTS avaliacoes');
      await this.db.execAsync('DROP TABLE IF EXISTS assinaturas');
      await this.db.execAsync('DROP TABLE IF EXISTS entrega_fotos');
      await this.db.execAsync('DROP TABLE IF EXISTS entregas');
      await this.db.execAsync('DROP TABLE IF EXISTS usuarios');
      await this.db.execAsync('DROP TABLE IF EXISTS motoristas');
      
      await this.createTables();
      console.log('Banco de dados resetado');
    } catch (error) {
      console.error('Erro ao resetar banco:', error);
      throw error;
    }
  }
}

export default new DatabaseService();
