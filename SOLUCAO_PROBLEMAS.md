# 🔧 Solução de Problemas - Mobile MapCloud

## 🚨 **Problemas Comuns e Soluções**

### **1. Erro: "Command not found: expo"**

#### **Sintoma:**
```bash
expo: command not found
```

#### **Solução:**
```bash
# Instalar Expo CLI globalmente
npm install -g @expo/cli

# Verificar instalação
expo --version
```

#### **Windows:**
```cmd
# Executar como Administrador
npm install -g @expo/cli
```

#### **macOS/Linux:**
```bash
# Usar sudo se necessário
sudo npm install -g @expo/cli
```

---

### **2. Erro: "Cannot find module"**

#### **Sintoma:**
```bash
Error: Cannot find module 'expo'
```

#### **Solução:**
```bash
# Limpar cache e reinstalar
rm -rf node_modules package-lock.json
npm install

# Ou forçar reinstalação
npm install --force
```

---

### **3. Erro: "Port 8081 is already in use"**

#### **Sintoma:**
```bash
Port 8081 is already in use
```

#### **Solução:**
```bash
# Usar porta diferente
npx expo start --web --port 8082

# Ou matar processo na porta 8081
# Windows:
netstat -ano | findstr :8081
taskkill /PID [PID_NUMBER] /F

# macOS/Linux:
lsof -ti:8081 | xargs kill -9
```

---

### **4. Erro: "Web Bundling failed"**

#### **Sintoma:**
```bash
Web Bundling failed
```

#### **Solução:**
```bash
# Limpar cache do Expo
npx expo start --web --clear

# Ou limpar cache do npm
npm cache clean --force
```

---

### **5. Aplicação não carrega no navegador**

#### **Sintoma:**
- Página em branco
- Erro de conexão
- Loading infinito

#### **Soluções:**

**1. Verificar se o servidor está rodando:**
```bash
# Deve aparecer:
# Web Bundled 1234ms index.js (123 modules)
# LOG [web] Logs will appear in the browser console
```

**2. Aguardar carregamento completo:**
- Aguardar até aparecer "Web Bundled"
- Não fechar o terminal

**3. Verificar URL:**
- Usar exatamente: http://localhost:8081
- Não usar https://

**4. Verificar firewall:**
- Liberar porta 8081
- Desativar antivírus temporariamente

**5. Verificar console do navegador:**
- Pressionar F12
- Verificar erros na aba "Console"
- Verificar erros na aba "Network"

---

### **6. Erro de permissão no macOS/Linux**

#### **Sintoma:**
```bash
EACCES: permission denied
```

#### **Solução:**
```bash
# Usar sudo para instalações globais
sudo npm install -g @expo/cli

# Ou configurar npm para não usar sudo
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
source ~/.bashrc
```

---

### **7. Erro de proxy corporativo**

#### **Sintoma:**
```bash
ECONNREFUSED
ETIMEDOUT
```

#### **Solução:**
```bash
# Configurar proxy para npm
npm config set proxy http://proxy:port
npm config set https-proxy http://proxy:port

# Configurar proxy para Expo
set HTTP_PROXY=http://proxy:port
set HTTPS_PROXY=http://proxy:port
```

---

### **8. Erro de memória insuficiente**

#### **Sintoma:**
```bash
JavaScript heap out of memory
```

#### **Solução:**
```bash
# Aumentar limite de memória do Node.js
export NODE_OPTIONS="--max-old-space-size=4096"

# Ou usar flag diretamente
node --max-old-space-size=4096 node_modules/.bin/expo start --web
```

---

### **9. Erro de dependências incompatíveis**

#### **Sintoma:**
```bash
peer dependency warnings
version conflicts
```

#### **Solução:**
```bash
# Instalar com --legacy-peer-deps
npm install --legacy-peer-deps

# Ou usar yarn
npm install -g yarn
yarn install
```

---

### **10. Erro no dispositivo móvel**

#### **Sintoma:**
- QR Code não funciona
- App não carrega
- Erro de conexão

#### **Soluções:**

**1. Verificar rede:**
- Dispositivo e computador na mesma rede Wi-Fi
- Não usar dados móveis

**2. Verificar Expo Go:**
- App atualizado
- Permissões liberadas
- QR Code escaneado corretamente

**3. Usar link direto:**
- Copiar link que aparece no terminal
- Colar no navegador do dispositivo

---

## 🔍 **Diagnóstico Avançado**

### **Verificar Logs Detalhados**
```bash
# Iniciar com logs verbosos
npx expo start --web --verbose

# Verificar logs do Metro
npx expo start --web --reset-cache
```

### **Verificar Dependências**
```bash
# Listar dependências instaladas
npm list --depth=0

# Verificar versões
npm outdated

# Verificar vulnerabilidades
npm audit
```

### **Verificar Sistema**
```bash
# Verificar Node.js
node --version

# Verificar NPM
npm --version

# Verificar Expo CLI
expo --version

# Verificar espaço em disco
df -h  # Linux/macOS
dir C:\  # Windows
```

---

## 📞 **Contato para Suporte**

### **Informações Necessárias:**
1. **Sistema Operacional:** Windows/macOS/Linux + versão
2. **Node.js:** Versão instalada
3. **NPM:** Versão instalada
4. **Erro completo:** Mensagem de erro exata
5. **Passos para reproduzir:** O que estava fazendo quando deu erro
6. **Screenshot:** Se possível
7. **Logs do console:** F12 no navegador

### **Canais de Suporte:**
- **Email:** [email_do_desenvolvedor]
- **WhatsApp:** [numero_do_desenvolvedor]
- **GitHub Issues:** [link_do_repositorio]

---

## 🎯 **Prevenção de Problemas**

### **Manter Sistema Atualizado:**
```bash
# Atualizar Node.js periodicamente
# Atualizar navegadores
# Atualizar Expo CLI
npm update -g @expo/cli
```

### **Backup do Projeto:**
```bash
# Fazer backup antes de mudanças
git add .
git commit -m "Backup antes de mudanças"
```

### **Ambiente Limpo:**
```bash
# Limpar cache regularmente
npm cache clean --force
npx expo start --web --clear
```

---

**Com este guia, a maioria dos problemas pode ser resolvida rapidamente!** 🚀
