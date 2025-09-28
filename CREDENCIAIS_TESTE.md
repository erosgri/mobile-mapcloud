# 🔐 Credenciais de Teste - Mobile MapCloud

## 👤 **Usuário Principal**

### **Motorista Cadastrado**
- **Nome:** Eros Gri
- **Email:** `eros-gri@gmail.com`
- **Senha:** `123456`
- **CPF:** 123.456.789-00
- **Placa:** ABC-1234
- **Telefone:** (11) 99999-9999

## 📦 **Entregas de Teste**

### **Entrega 1 - João Silva**
- **Status:** Pendente
- **Prioridade:** Alta
- **Endereço:** Rua das Flores, 123 - Centro
- **Cidade:** São Paulo - SP
- **Horário:** 14:30
- **Valor:** R$ 45,50
- **Observações:** Portão azul, tocar interfone 2

### **Entrega 2 - Maria Santos**
- **Status:** Em Andamento
- **Prioridade:** Normal
- **Endereço:** Av. Paulista, 456
- **Cidade:** São Paulo - SP
- **Horário:** 15:45
- **Valor:** R$ 32,00
- **Observações:** Receber com Dona Ana

### **Entrega 3 - Pedro Costa**
- **Status:** Pendente
- **Prioridade:** Baixa
- **Endereço:** Rua da Consolação, 789
- **Cidade:** São Paulo - SP
- **Horário:** 16:15
- **Valor:** R$ 28,90
- **Observações:** Apartamento 45, bloco B

## 🧪 **Cenários de Teste**

### **1. Login**
- ✅ **Sucesso:** eros-gri@gmail.com / 123456
- ❌ **Falha:** email@errado.com / 123456
- ❌ **Falha:** eros-gri@gmail.com / senhaerrada

### **2. Busca e Filtros**
- **Buscar por:** "João" → Deve encontrar João Silva
- **Buscar por:** "Paulista" → Deve encontrar Maria Santos
- **Filtro "Pendentes":** Deve mostrar João Silva e Pedro Costa
- **Filtro "Em Andamento":** Deve mostrar Maria Santos

### **3. Ações de Entrega**
- **Iniciar:** João Silva → Status muda para "Em Andamento"
- **Concluir:** Maria Santos → Requer 2 fotos + assinatura + avaliação
- **Falhar:** Pedro Costa → Requer motivo + observação

### **4. Validações Obrigatórias**
- **Conclusão sem fotos:** ❌ Deve mostrar erro
- **Conclusão sem assinatura:** ❌ Deve mostrar erro
- **Conclusão sem avaliação:** ❌ Deve mostrar erro
- **Não entrega sem motivo:** ❌ Deve mostrar erro
- **Não entrega sem observação:** ❌ Deve mostrar erro

### **5. Fila de Sincronização**
- **Eventos INICIADA:** Aparecem na fila
- **Conclusões:** Aparecem na fila
- **Não entregas:** Aparecem na fila
- **Retry:** Botão "Tentar Novamente" funciona
- **Limpeza:** Botão "Limpar Sincronizados" funciona

## 📱 **Teste em Diferentes Dispositivos**

### **Web (Chrome/Firefox/Edge)**
- **Resolução:** 360x740px (Samsung Galaxy S8+)
- **Zoom:** 75%
- **Touch:** Simulado com mouse

### **Mobile (Expo Go)**
- **Android:** Google Play Store
- **iOS:** App Store
- **QR Code:** Escanear com app Expo Go

## 🔍 **Checklist de Teste**

### **Funcionalidades Básicas**
- [ ] Login funciona com credenciais corretas
- [ ] Login falha com credenciais incorretas
- [ ] Sessão persiste após atualizar página
- [ ] Lista de entregas carrega corretamente
- [ ] Busca por cliente funciona
- [ ] Busca por endereço funciona
- [ ] Filtros funcionam corretamente

### **Gestão de Entregas**
- [ ] Iniciar entrega gera evento INICIADA
- [ ] Detalhes da entrega carregam
- [ ] Conclusão com validações funciona
- [ ] Não entrega com validações funciona
- [ ] Timeline de eventos atualiza

### **Interface e UX**
- [ ] Botões são fáceis de tocar (44px+)
- [ ] Texto é legível (13px+)
- [ ] Layout responsivo
- [ ] Navegação fluida
- [ ] Feedback visual adequado

### **Sistema Offline**
- [ ] Funciona sem conexão
- [ ] Fila de sincronização mantém dados
- [ ] Sincroniza quando volta online
- [ ] Status de conectividade indica corretamente

## 🚨 **Problemas Conhecidos**

### **Web**
- Mapa não funciona (placeholder implementado)
- Algumas animações podem ser lentas

### **Mobile**
- Permissões de câmera precisam ser liberadas
- Localização precisa ser autorizada

## 📞 **Suporte**

### **Em caso de problemas:**
1. Verificar console do navegador (F12)
2. Verificar logs no terminal
3. Tentar recarregar a página
4. Verificar conexão com internet
5. Documentar erro com screenshot

---

**Use estas credenciais para testar todas as funcionalidades do sistema!** 🚀
