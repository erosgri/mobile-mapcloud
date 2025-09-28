# 📱 Mobile MapCloud - Sistema de Gerenciamento de Entregas

## 🎯 **Visão Geral**

O **Mobile MapCloud** é um aplicativo React Native desenvolvido para gerenciamento de entregas, com arquitetura offline-first e sincronização automática. O sistema é otimizado para Android (prioritário) e compatível com iOS e Web.

## 🚀 **Tecnologias Utilizadas**

- **React Native** com Expo
- **React Navigation** para navegação
- **AsyncStorage** para persistência local
- **Expo Image Picker** para captura de fotos
- **Expo Camera** para câmera
- **Expo Location** para serviços de localização
- **@react-native-community/netinfo** para detecção de conectividade

## 📁 **Estrutura do Projeto**

```
mobile-mapcloud/
├── src/
│   ├── components/          # Componentes reutilizáveis
│   │   ├── Button.js
│   │   ├── Card.js
│   │   ├── ConnectivityStatus.js
│   │   ├── InteractiveMap.js
│   │   ├── SyncQueue.js
│   │   └── AuthChecker.js
│   ├── screens/            # Telas da aplicação
│   │   ├── LoginScreen.js
│   │   ├── DeliveriesScreen.js
│   │   ├── DeliveryDetailsScreen.js
│   │   ├── MotoristaCadastroScreen.js
│   │   ├── MotoristasListScreen.js
│   │   └── SyncQueueScreen.js
│   ├── services/           # Serviços e APIs
│   │   ├── apiService.js
│   │   ├── databaseService.js
│   │   ├── storageService.js
│   │   └── syncService.js
│   └── config/             # Configurações
│       └── dimensions.js
├── App.js                  # Componente principal
├── app.json               # Configuração do Expo
├── package.json           # Dependências
└── passo_a_passo.md       # Guia de teste
```

## 🔧 **Instalação e Execução**

### **Pré-requisitos**
- Node.js v16+
- NPM v8+
- Expo CLI

### **Instalação**
```bash
# Clonar repositório
git clone [URL_DO_REPOSITORIO]
cd mobile-mapcloud

# Instalar dependências
npm install

# Iniciar aplicação
npx expo start --web
```

### **Acesso**
- **Web:** http://localhost:8081
- **Mobile:** Escanear QR Code com Expo Go

## 📱 **Funcionalidades Implementadas**

### **1. Autenticação**
- Login com email e senha
- Persistência de sessão
- Cadastro de motoristas
- Validação de credenciais

### **2. Gestão de Entregas**
- Lista de entregas com filtros
- Busca por cliente/endereço
- Detalhes completos da entrega
- Ações rápidas (iniciar, concluir, falhar)

### **3. Conclusão de Entrega**
- **Validações obrigatórias:**
  - 2 fotos obrigatórias
  - Assinatura obrigatória
  - Avaliação obrigatória (1-5 estrelas)
- Coleta de observações
- Timeline de eventos

### **4. Eventos de Não Entrega**
- Seleção de motivo
- Observação obrigatória
- Foto opcional
- Registro na timeline

### **5. Sistema Offline-First**
- Fila de sincronização local
- Retry automático (até 3 tentativas)
- Sincronização a cada 30 segundos
- Dados só removidos após confirmação do servidor

### **6. Interface Responsiva**
- Otimizada para dispositivos móveis
- Botões com área de toque adequada (44px+)
- Fontes legíveis (13px+)
- Espaçamento consistente

## 🌐 **API Endpoints**

### **Autenticação**
- `POST /auth/login` - Login do motorista

### **Entregas**
- `GET /entregas?motorista=123` - Lista de entregas
- `POST /entregas/{id}/eventos` - Registrar evento
- `POST /entregas/{id}/concluir` - Concluir entrega
- `POST /entregas/{id}/nao-entregue` - Registrar não entrega

## 🔄 **Fluxo de Sincronização**

1. **Login** → Sincronização inicial das entregas
2. **Iniciar entrega** → Evento INICIADA para API
3. **Concluir entrega** → Validações + envio para API
4. **Não entrega** → Evento de falha para API
5. **Confirmação servidor** → Remoção de dados locais

## 📊 **Regras de Negócio**

### **Validações Obrigatórias**
- 2 fotos obrigatórias para conclusão
- Assinatura obrigatória para conclusão
- Avaliação obrigatória para conclusão
- Observação obrigatória para não entrega

### **Persistência de Dados**
- Dados só são apagados após confirmação do servidor
- Fila offline mantém dados até sincronização
- Retry automático em caso de falha

### **Offline-First**
- Funciona sem conexão
- Sincroniza automaticamente quando online
- Interface indica status de conectividade

## 🎨 **Design System**

### **Cores**
- **Primária:** #2196F3 (Azul)
- **Sucesso:** #4CAF50 (Verde)
- **Erro:** #f44336 (Vermelho)
- **Aviso:** #FF9800 (Laranja)
- **Fundo:** #f5f5f5 (Cinza claro)

### **Tipografia**
- **Títulos:** 24px, bold
- **Subtítulos:** 18px, bold
- **Corpo:** 16px, regular
- **Pequeno:** 13px, regular
- **Botões:** 14-16px, semibold

### **Espaçamento**
- **XS:** 4px
- **SM:** 8px
- **MD:** 12px
- **LG:** 16px
- **XL:** 20px
- **XXL:** 24px

## 🧪 **Testes**

### **Teste Manual**
- Seguir guia em `passo_a_passo.md`
- Testar em diferentes dispositivos
- Verificar responsividade
- Validar funcionalidades offline

### **Credenciais de Teste**
- **Email:** `eros-gri@gmail.com`
- **Senha:** `123456`

## 🚀 **Build e Deploy**

### **Desenvolvimento**
```bash
npx expo start
```

### **Web**
```bash
npx expo start --web
```

### **Android (APK)**
```bash
npx expo build:android
```

### **iOS (IPA)**
```bash
npx expo build:ios
```

## 📝 **Logs e Debug**

### **Console do Navegador**
- Pressionar F12
- Abrir aba "Console"
- Verificar erros e logs

### **Terminal**
- Logs de sincronização
- Status de conectividade
- Erros de API

## 🔧 **Configurações**

### **API Base URL**
```javascript
// src/services/apiService.js
this.baseURL = 'https://api.mapcloud.com.br';
```

### **Timeout e Retry**
```javascript
this.timeout = 30000; // 30 segundos
this.retryAttempts = 3;
this.retryDelay = 1000; // 1 segundo
```

### **Sincronização**
```javascript
// A cada 30 segundos
setInterval(() => {
  this.syncPendingItems();
}, 30000);
```

## 📞 **Suporte**

### **Problemas Comuns**
1. **Erro de instalação:** Verificar Node.js e NPM
2. **Porta ocupada:** Usar `--port 8082`
3. **Cache:** Usar `--clear`
4. **Dependências:** Reinstalar com `npm install`

### **Contato**
- Documentar problemas com screenshots
- Incluir logs do console
- Especificar sistema operacional e navegador

## 📄 **Licença**

Este projeto foi desenvolvido para fins comerciais. Todos os direitos reservados.

---

**Desenvolvido com ❤️ para Mobile MapCloud**