# 🌍 Configuração para Diferentes Ambientes

## 📋 **Checklist de Configuração por Ambiente**

### **🖥️ Windows**
- [ ] Node.js v16+ instalado
- [ ] PowerShell ou CMD como Administrador
- [ ] Antivírus configurado para permitir Node.js
- [ ] Porta 8081 liberada no firewall
- [ ] Navegador atualizado (Chrome/Firefox/Edge)

### **🍎 macOS**
- [ ] Node.js v16+ instalado (via Homebrew recomendado)
- [ ] Terminal configurado
- [ ] Xcode Command Line Tools (se necessário)
- [ ] Navegador Safari/Chrome atualizado

### **🐧 Linux (Ubuntu/Debian)**
- [ ] Node.js v16+ instalado
- [ ] Permissões adequadas para npm global
- [ ] Porta 8081 liberada no firewall
- [ ] Navegador Firefox/Chrome atualizado

## 🔧 **Configurações Específicas por Sistema**

### **Windows - PowerShell**
```powershell
# Verificar versões
node --version
npm --version

# Instalar Expo CLI
npm install -g @expo/cli

# Navegar para projeto
cd C:\caminho\para\mobile-mapcloud

# Instalar dependências
npm install

# Iniciar aplicação
npx expo start --web
```

### **Windows - CMD**
```cmd
# Verificar versões
node --version
npm --version

# Instalar Expo CLI
npm install -g @expo/cli

# Navegar para projeto
cd C:\caminho\para\mobile-mapcloud

# Instalar dependências
npm install

# Iniciar aplicação
npx expo start --web
```

### **macOS - Terminal**
```bash
# Verificar versões
node --version
npm --version

# Instalar Expo CLI
sudo npm install -g @expo/cli

# Navegar para projeto
cd /caminho/para/mobile-mapcloud

# Instalar dependências
npm install

# Iniciar aplicação
npx expo start --web
```

### **Linux - Terminal**
```bash
# Verificar versões
node --version
npm --version

# Instalar Expo CLI
sudo npm install -g @expo/cli

# Navegar para projeto
cd /caminho/para/mobile-mapcloud

# Instalar dependências
npm install

# Iniciar aplicação
npx expo start --web
```

## 🌐 **Configurações de Rede**

### **Firewall**
- **Windows:** Liberar porta 8081 no Firewall do Windows
- **macOS:** Liberar porta 8081 no Firewall do Sistema
- **Linux:** `sudo ufw allow 8081`

### **Proxy Corporativo**
Se estiver atrás de um proxy corporativo:
```bash
# Configurar proxy para npm
npm config set proxy http://proxy:port
npm config set https-proxy http://proxy:port

# Configurar proxy para Expo
set HTTP_PROXY=http://proxy:port
set HTTPS_PROXY=http://proxy:port
```

## 📱 **Configurações de Dispositivo Móvel**

### **Android**
- [ ] Expo Go instalado do Google Play
- [ ] Dispositivo e computador na mesma rede Wi-Fi
- [ ] QR Code escaneado corretamente
- [ ] Permissões de câmera e localização liberadas

### **iOS**
- [ ] Expo Go instalado da App Store
- [ ] Dispositivo e computador na mesma rede Wi-Fi
- [ ] QR Code escaneado corretamente
- [ ] Permissões de câmera e localização liberadas

## 🔍 **Verificação de Funcionamento**

### **Teste Básico**
1. Aplicação carrega sem erros
2. Tela de login aparece
3. Login funciona com credenciais de teste
4. Lista de entregas carrega
5. Navegação entre telas funciona

### **Teste Avançado**
1. Busca e filtros funcionam
2. Detalhes da entrega carregam
3. Validações de conclusão funcionam
4. Fila de sincronização atualiza
5. Modo offline funciona

## 🚨 **Solução de Problemas por Ambiente**

### **Windows**
- **Erro de permissão:** Executar como Administrador
- **Antivírus bloqueando:** Adicionar exceção para pasta do projeto
- **Porta ocupada:** Usar `--port 8082`
- **Node.js não encontrado:** Reinstalar Node.js

### **macOS**
- **Erro de permissão:** Usar `sudo` para instalações globais
- **Xcode não encontrado:** Instalar Xcode Command Line Tools
- **Porta ocupada:** Usar `--port 8082`
- **Node.js não encontrado:** Reinstalar via Homebrew

### **Linux**
- **Erro de permissão:** Usar `sudo` para instalações globais
- **Porta não liberada:** Configurar firewall
- **Node.js não encontrado:** Reinstalar Node.js
- **Dependências não instalam:** Verificar conexão com internet

## 📊 **Relatório de Configuração**

### **Informações do Sistema**
- **Sistema Operacional:** ___________
- **Versão:** ___________
- **Arquitetura:** ___________
- **Node.js:** ___________
- **NPM:** ___________

### **Configurações de Rede**
- **IP Local:** ___________
- **Porta:** ___________
- **Proxy:** ___________
- **Firewall:** ___________

### **Resultado do Teste**
- **Instalação:** ✅ Sucesso / ❌ Falha
- **Execução:** ✅ Sucesso / ❌ Falha
- **Funcionalidades:** ✅ Sucesso / ❌ Falha
- **Performance:** ✅ Sucesso / ❌ Falha

### **Problemas Encontrados**
1. ________________________________
2. ________________________________
3. ________________________________

### **Soluções Aplicadas**
1. ________________________________
2. ________________________________
3. ________________________________

---

**Este guia garante que o projeto funcione corretamente em qualquer ambiente!** 🚀
