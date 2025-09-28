# Arquitetura Mobile MapCloud - Sistema de Entregas

## 📱 **Plataformas Suportadas**

### **Android (Prioritário)**
- **Build Type**: AAB (Android App Bundle) para produção
- **APK**: Para desenvolvimento e testes internos
- **Target SDK**: 34 (Android 14)
- **Min SDK**: 21 (Android 5.0)
- **Arquitetura**: ARM64, ARMv7, x86_64

### **iOS (Compatível)**
- **Build Type**: IPA para App Store
- **Target**: iOS 13.0+
- **Arquitetura**: ARM64 (dispositivos físicos), x86_64 (simulador)

## 🔄 **Modo Offline Robusto**

### **Sistema de Fila Offline**
- **Armazenamento Local**: AsyncStorage para dados JSON
- **Mídias Offline**: FileSystem para fotos e assinaturas
- **Fila de Sincronização**: Sistema de prioridades (alta, normal, baixa)
- **Retry Automático**: Até 5 tentativas com delay exponencial
- **Tamanho Máximo**: 1000 itens na fila

### **Tipos de Dados Offline**
1. **Entregas**: Status, timestamps, metadados
2. **Fotos**: 2 fotos obrigatórias por entrega
3. **Assinaturas**: Dados de assinatura digital
4. **Avaliações**: Notas e observações
5. **Mídias**: Fotos e documentos

### **Estratégia de Sincronização**
- **Automática**: A cada 30 segundos quando online
- **Manual**: Pull-to-refresh na tela principal
- **Inteligente**: Baseada na qualidade da conexão
- **Priorizada**: Itens de alta prioridade primeiro

## 🌐 **API REST JSON**

### **Endpoints Principais**
```
GET    /api/v1/deliveries              # Listar entregas
PUT    /api/v1/deliveries/:id/status   # Atualizar status
POST   /api/v1/deliveries/:id/photos   # Upload de fotos
POST   /api/v1/deliveries/:id/signature # Upload de assinatura
POST   /api/v1/deliveries/:id/rating   # Enviar avaliação
POST   /api/v1/deliveries/:id/sync     # Sincronização completa
POST   /api/v1/deliveries/:id/confirm  # Confirmar recebimento
GET    /api/v1/sync/status             # Status de sincronização
GET    /api/v1/health                  # Health check
```

### **Autenticação**
- **Bearer Token**: JWT para autenticação
- **Headers**: Content-Type, Authorization, X-Platform, X-App-Version
- **Timeout**: 30 segundos por requisição
- **Retry**: 3 tentativas automáticas

### **Formato de Dados**
```json
{
  "deliveryId": "string",
  "status": "pending|in_progress|completed|failed",
  "timestamp": "ISO 8601",
  "data": {
    "photos": ["base64_or_url"],
    "signature": "base64_or_url",
    "rating": { "box": 5, "note": "string" },
    "metadata": {}
  }
}
```

## 📊 **Gerenciamento de Estado**

### **Serviços Principais**
1. **ApiService**: Comunicação com servidor REST
2. **StorageService**: Armazenamento local (AsyncStorage)
3. **OfflineQueueService**: Fila offline robusta
4. **SyncService**: Sincronização automática
5. **ConnectivityService**: Gerenciamento de conectividade

### **Fluxo de Dados**
```
Usuário → Interface → StorageService → OfflineQueueService → ApiService → Servidor
                ↓
            ConnectivityService (monitora conexão)
```

## 🔧 **Configurações de Build**

### **Android (Prioritário)**
```json
{
  "package": "com.mapcloud.deliveries",
  "versionCode": 1,
  "permissions": [
    "ACCESS_FINE_LOCATION",
    "ACCESS_COARSE_LOCATION", 
    "CAMERA",
    "READ_EXTERNAL_STORAGE",
    "WRITE_EXTERNAL_STORAGE"
  ]
}
```

### **iOS (Compatível)**
```json
{
  "bundleIdentifier": "com.mapcloud.deliveries",
  "buildNumber": "1.0.0",
  "infoPlist": {
    "NSCameraUsageDescription": "Capturar fotos das entregas",
    "NSLocationWhenInUseUsageDescription": "Navegação e rastreamento"
  }
}
```

## 📱 **Funcionalidades por Plataforma**

### **Android (Otimizado)**
- ✅ **Prioridade de Build**: AAB para Play Store
- ✅ **Permissões Nativas**: Câmera, localização, armazenamento
- ✅ **Background Sync**: Sincronização em background
- ✅ **Notificações**: Push notifications nativas
- ✅ **Performance**: Otimizado para dispositivos Android

### **iOS (Compatível)**
- ✅ **Build IPA**: Para App Store
- ✅ **Permissões**: Info.plist configurado
- ✅ **Simulador**: Suporte para desenvolvimento
- ✅ **Notificações**: Push notifications iOS
- ✅ **Performance**: Otimizado para dispositivos iOS

## 🚀 **Scripts de Build**

### **Desenvolvimento**
```bash
npm start                    # Iniciar servidor de desenvolvimento
npm run android             # Executar no Android
npm run ios                 # Executar no iOS
```

### **Build para Produção**
```bash
npm run build:android       # Build Android AAB
npm run build:ios          # Build iOS IPA
npm run build:all          # Build ambas plataformas
```

### **Deploy**
```bash
npm run submit:android      # Enviar para Play Store
npm run submit:ios         # Enviar para App Store
```

## 📈 **Monitoramento e Logs**

### **Logs de Sincronização**
- ✅ **Status da Fila**: Itens pendentes, sincronizados, falhados
- ✅ **Conectividade**: Status online/offline em tempo real
- ✅ **Performance**: Tempo de sincronização e retry
- ✅ **Erros**: Logs detalhados de falhas

### **Métricas**
- ✅ **Taxa de Sincronização**: % de sucesso
- ✅ **Tempo Offline**: Duração sem conexão
- ✅ **Dados Pendentes**: Quantidade na fila
- ✅ **Performance**: Tempo de resposta da API

## 🔒 **Segurança e Privacidade**

### **Dados Sensíveis**
- ✅ **Armazenamento Seguro**: AsyncStorage criptografado
- ✅ **Transmissão**: HTTPS obrigatório
- ✅ **Autenticação**: JWT com expiração
- ✅ **Permissões**: Mínimas necessárias

### **Conformidade**
- ✅ **LGPD**: Conformidade com lei brasileira
- ✅ **GDPR**: Conformidade europeia
- ✅ **Privacidade**: Dados locais até confirmação do servidor

## 🎯 **Próximos Passos**

### **Melhorias Planejadas**
- [ ] **Assinatura Digital**: Implementação real de assinatura
- [ ] **Mapas**: Integração com Google Maps/OpenStreetMap
- [ ] **Notificações Push**: Sistema completo de notificações
- [ ] **Analytics**: Métricas detalhadas de uso
- [ ] **Testes**: Testes automatizados E2E

### **Otimizações**
- [ ] **Cache Inteligente**: Cache de dados frequentes
- [ ] **Compressão**: Compressão de imagens
- [ ] **Batch Sync**: Sincronização em lotes
- [ ] **Background Tasks**: Tarefas em background

---

**Arquitetura implementada seguindo as melhores práticas para aplicações móveis offline-first com sincronização robusta e compatibilidade multiplataforma.**
