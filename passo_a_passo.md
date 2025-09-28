# 📱 Mobile MapCloud - Guia de Teste Completo

## 🎯 **Visão Geral do Projeto**

O **Mobile MapCloud** é um aplicativo React Native para gerenciamento de entregas, desenvolvido com foco em Android e compatibilidade com iOS e Web. O sistema implementa arquitetura offline-first com sincronização automática.

### **Funcionalidades Principais:**
- ✅ Login com persistência de sessão
- ✅ Lista de entregas com filtros e busca
- ✅ Detalhes completos da entrega
- ✅ Conclusão com assinatura, avaliação e 2 fotos obrigatórias
- ✅ Eventos de não entrega
- ✅ Fila de sincronização offline
- ✅ Mapa interativo (placeholder para web)

---

## 🚀 **Pré-requisitos do Sistema**

### **1. Node.js e NPM**
```bash
# Verificar se estão instalados
node --version  # Deve ser v16+ 
npm --version   # Deve ser v8+
```

**Download:** https://nodejs.org/

### **2. Expo CLI**
```bash
# Instalar globalmente
npm install -g @expo/cli

# Verificar instalação
expo --version
```

### **3. Git (Opcional)**
```bash
# Verificar se está instalado
git --version
```

**Download:** https://git-scm.com/

---

## 📥 **Instalação do Projeto**

### **1. Baixar o Projeto**
```bash
# Opção 1: Via Git (se disponível)
git clone [URL_DO_REPOSITORIO]
cd mobile-mapcloud

# Opção 2: Download ZIP
# 1. Baixar arquivo ZIP do projeto
# 2. Extrair em uma pasta
# 3. Abrir terminal na pasta extraída
```

### **2. Instalar Dependências**
```bash
# Navegar para a pasta do projeto
cd mobile-mapcloud

# Instalar dependências
npm install

# Aguardar conclusão (pode demorar alguns minutos)
```

### **3. Verificar Instalação**
```bash
# Verificar se tudo foi instalado corretamente
npm list --depth=0
```

---

## 🌐 **Teste na Web (Mais Fácil)**

### **1. Iniciar o Servidor Web**
```bash
# Na pasta do projeto
npx expo start --web

# Aguardar aparecer:
# "Web Bundled 1234ms index.js (123 modules)"
# "LOG [web] Logs will appear in the browser console"
```

### **2. Acessar no Navegador**
- **URL:** http://localhost:8081
- **Navegadores recomendados:** Chrome, Firefox, Edge
- **Resolução:** Simula Samsung Galaxy S8+ (360x740px)

### **3. Testar Funcionalidades**

#### **A. Login**
- **Email:** `eros-gri@gmail.com`
- **Senha:** `123456`
- **Lembrar sessão:** ✅ Ativado

#### **B. Lista de Entregas**
- ✅ Ver 3 entregas mockadas
- ✅ Testar busca por cliente/endereço
- ✅ Testar filtros (Todas, Pendentes, Em Andamento)
- ✅ Testar botões de ação rápida

#### **C. Detalhes da Entrega**
- ✅ Clicar em "Detalhes" em qualquer entrega
- ✅ Ver informações completas
- ✅ Testar botões de ação

#### **D. Conclusão de Entrega**
- ✅ Clicar em "Concluir"
- ✅ Testar validações (2 fotos + assinatura + avaliação obrigatórias)
- ✅ Preencher todos os campos
- ✅ Finalizar entrega

#### **E. Não Entrega**
- ✅ Clicar em "Falhar"
- ✅ Selecionar motivo
- ✅ Preencher observação
- ✅ Confirmar

#### **F. Fila de Sincronização**
- ✅ Verificar status de conectividade
- ✅ Clicar em "Ver Fila" se houver itens pendentes
- ✅ Testar botões de retry e limpeza

---

## 📱 **Teste em Dispositivo Móvel**

### **1. Instalar Expo Go**
- **Android:** Google Play Store
- **iOS:** App Store
- **Buscar:** "Expo Go"

### **2. Iniciar Servidor de Desenvolvimento**
```bash
# Na pasta do projeto
npx expo start

# Escanear QR Code com o app Expo Go
# Ou usar o link que aparece no terminal
```

### **3. Testar no Dispositivo**
- ✅ Mesmas funcionalidades da web
- ✅ Testar touch e gestos
- ✅ Testar orientação (portrait/landscape)
- ✅ Testar performance

---

## 🖥️ **Teste em Diferentes Computadores**

### **Windows**
```bash
# 1. Instalar Node.js
# 2. Abrir PowerShell como Administrador
# 3. Instalar Expo CLI
npm install -g @expo/cli

# 4. Navegar para pasta do projeto
cd C:\caminho\para\mobile-mapcloud

# 5. Instalar dependências
npm install

# 6. Iniciar aplicação
npx expo start --web
```

### **macOS**
```bash
# 1. Instalar Node.js via Homebrew
brew install node

# 2. Instalar Expo CLI
npm install -g @expo/cli

# 3. Navegar para pasta do projeto
cd /caminho/para/mobile-mapcloud

# 4. Instalar dependências
npm install

# 5. Iniciar aplicação
npx expo start --web
```

### **Linux (Ubuntu/Debian)**
```bash
# 1. Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. Instalar Expo CLI
sudo npm install -g @expo/cli

# 3. Navegar para pasta do projeto
cd /caminho/para/mobile-mapcloud

# 4. Instalar dependências
npm install

# 5. Iniciar aplicação
npx expo start --web
```

---

## 🔧 **Solução de Problemas Comuns**

### **Erro: "Command not found: expo"**
```bash
# Solução: Instalar Expo CLI globalmente
npm install -g @expo/cli
```

### **Erro: "Cannot find module"**
```bash
# Solução: Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

### **Erro: "Port 8081 is already in use"**
```bash
# Solução: Usar porta diferente
npx expo start --web --port 8082
```

### **Erro: "Web Bundling failed"**
```bash
# Solução: Limpar cache
npx expo start --web --clear
```

### **Aplicação não carrega no navegador**
1. Verificar se o terminal mostra "Web Bundled"
2. Aguardar alguns segundos
3. Atualizar a página (F5)
4. Verificar se não há erros no console do navegador

---

## 📊 **Checklist de Teste**

### **Funcionalidades Básicas**
- [ ] Login com credenciais corretas
- [ ] Login com credenciais incorretas (deve mostrar erro)
- [ ] Persistência de sessão (atualizar página)
- [ ] Lista de entregas carrega
- [ ] Busca funciona
- [ ] Filtros funcionam

### **Gestão de Entregas**
- [ ] Iniciar entrega (evento INICIADA)
- [ ] Ver detalhes da entrega
- [ ] Concluir entrega com validações
- [ ] Marcar como não entregue
- [ ] Fila de sincronização

### **Interface e UX**
- [ ] Botões são fáceis de tocar
- [ ] Texto é legível
- [ ] Layout responsivo
- [ ] Navegação fluida
- [ ] Feedback visual adequado

### **Performance**
- [ ] Aplicação carrega rapidamente
- [ ] Transições suaves
- [ ] Sem travamentos
- [ ] Uso de memória adequado

---

## 📋 **Relatório de Teste**

### **Informações do Sistema**
- **Sistema Operacional:** ___________
- **Navegador:** ___________
- **Resolução da Tela:** ___________
- **Data do Teste:** ___________

### **Resultados**
- **Instalação:** ✅ Sucesso / ❌ Falha
- **Login:** ✅ Sucesso / ❌ Falha
- **Lista de Entregas:** ✅ Sucesso / ❌ Falha
- **Detalhes da Entrega:** ✅ Sucesso / ❌ Falha
- **Conclusão de Entrega:** ✅ Sucesso / ❌ Falha
- **Não Entrega:** ✅ Sucesso / ❌ Falha
- **Fila de Sincronização:** ✅ Sucesso / ❌ Falha

### **Problemas Encontrados**
1. ________________________________
2. ________________________________
3. ________________________________

### **Sugestões de Melhoria**
1. ________________________________
2. ________________________________
3. ________________________________

---

## 📞 **Suporte Técnico**

### **Em caso de problemas:**
1. **Verificar logs** no terminal
2. **Verificar console** do navegador (F12)
3. **Tentar soluções** da seção "Solução de Problemas"
4. **Documentar erro** com screenshots
5. **Contatar desenvolvedor** com informações completas

### **Informações úteis para suporte:**
- Sistema operacional e versão
- Navegador e versão
- Mensagens de erro completas
- Screenshots do problema
- Passos para reproduzir o erro

---

## 🎉 **Conclusão**

Este guia fornece todas as instruções necessárias para testar o **Mobile MapCloud** em diferentes ambientes. O aplicativo foi desenvolvido com foco em usabilidade e compatibilidade, garantindo uma experiência consistente em diversos dispositivos e sistemas operacionais.

**Boa sorte com os testes!** 🚀
