#!/bin/bash

echo "========================================"
echo "   Mobile MapCloud - Instalação"
echo "========================================"
echo

echo "Verificando Node.js..."
if ! command -v node &> /dev/null; then
    echo "ERRO: Node.js não encontrado!"
    echo "Por favor, instale Node.js v16+ de https://nodejs.org/"
    exit 1
fi

echo "Node.js encontrado!"
node --version

echo
echo "Verificando NPM..."
if ! command -v npm &> /dev/null; then
    echo "ERRO: NPM não encontrado!"
    exit 1
fi

echo "NPM encontrado!"
npm --version

echo
echo "Instalando Expo CLI..."
sudo npm install -g @expo/cli
if [ $? -ne 0 ]; then
    echo "ERRO: Falha ao instalar Expo CLI!"
    exit 1
fi

echo "Expo CLI instalado com sucesso!"

echo
echo "Instalando dependências do projeto..."
npm install
if [ $? -ne 0 ]; then
    echo "ERRO: Falha ao instalar dependências!"
    exit 1
fi

echo "Dependências instaladas com sucesso!"

echo
echo "========================================"
echo "   Instalação concluída com sucesso!"
echo "========================================"
echo
echo "Para iniciar a aplicação, execute:"
echo "  npx expo start --web"
echo
echo "Acesse: http://localhost:8081"
echo
echo "Credenciais de teste:"
echo "  Email: eros-gri@gmail.com"
echo "  Senha: 123456"
echo
