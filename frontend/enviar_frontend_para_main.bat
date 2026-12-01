@echo off
setlocal EnableExtensions

set "REPOSITORIO=https://github.com/BrenoOF/MedScan.git"
set "ORIGEM=%~dp0."
set "TEMP_REPO=%TEMP%\medscan_main_frontend_%RANDOM%_%RANDOM%"

title MedScan - Atualizar frontend na main

echo.
echo Atualizando somente main/frontend...
echo.

where git >nul 2>&1
if errorlevel 1 (
    echo ERRO: Git nao encontrado.
    pause
    exit /b 1
)

git clone --quiet --depth 1 --single-branch --branch main "%REPOSITORIO%" "%TEMP_REPO%"
if errorlevel 1 (
    echo ERRO: Falha ao clonar a branch main.
    pause
    exit /b 1
)

echo Sincronizando apenas a pasta frontend...

robocopy "%ORIGEM%" "%TEMP_REPO%\frontend" /MIR /R:2 /W:1 ^
  /XD node_modules dist .git ^
  /XF .env *.log *.bat >nul

if errorlevel 8 (
    echo ERRO: Falha ao copiar o frontend.
    rmdir /s /q "%TEMP_REPO%"
    pause
    exit /b 1
)

cd /d "%TEMP_REPO%"

git add frontend
git diff --cached --quiet

if not errorlevel 1 (
    echo Nenhuma alteracao encontrada.
    cd /d "%ORIGEM%"
    rmdir /s /q "%TEMP_REPO%"
    pause
    exit /b 0
)

git commit -m "Atualiza frontend"
if errorlevel 1 (
    echo ERRO ao criar commit.
    cd /d "%ORIGEM%"
    rmdir /s /q "%TEMP_REPO%"
    pause
    exit /b 1
)

git push origin main
if errorlevel 1 (
    echo ERRO ao enviar para a branch main.
    cd /d "%ORIGEM%"
    rmdir /s /q "%TEMP_REPO%"
    pause
    exit /b 1
)

cd /d "%ORIGEM%"
rmdir /s /q "%TEMP_REPO%"

echo.
echo Frontend enviado com sucesso para:
echo main/frontend/
echo.
pause
