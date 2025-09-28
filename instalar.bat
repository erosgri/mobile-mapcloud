@echo off
echo ========================================
echo    Mobile MapCloud - Instalacao
echo ========================================
echo.

echo Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERRO: Node.js nao encontrado!
    echo Por favor, instale Node.js v16+ de https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js encontrado!
node --version

echo.
echo Verificando NPM...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERRO: NPM nao encontrado!
    pause
    exit /b 1
)

echo NPM encontrado!
npm --version

echo.
echo Instalando Expo CLI...
npm install -g @expo/cli
if %errorlevel% neq 0 (
    echo ERRO: Falha ao instalar Expo CLI!
    pause
    exit /b 1
)

echo Expo CLI instalado com sucesso!

echo.
echo Instalando dependencias do projeto...
npm install
if %errorlevel% neq 0 (
    echo ERRO: Falha ao instalar dependencias!
    pause
    exit /b 1
)

echo Dependencias instaladas com sucesso!

echo.
echo ========================================
echo    Instalacao concluida com sucesso!
echo ========================================
echo.
echo Para iniciar a aplicacao, execute:
echo   npx expo start --web
echo.
echo Acesse: http://localhost:8081
echo.
echo Credenciais de teste:
echo   Email: eros-gri@gmail.com
echo   Senha: 123456
echo.
pause
