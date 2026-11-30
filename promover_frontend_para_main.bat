@echo off
setlocal EnableExtensions

set "REPOSITORIO=https://github.com/BrenoOF/MedScan.git"
set "ORIGEM=%~dp0."
set "TEMP_REPO=%TEMP%\medscan_promover_frontend_%RANDOM%_%RANDOM%"

title MedScan - Promover frontend para main

echo.
echo ==========================================
echo   Promover branch frontend para main
echo ==========================================
echo.
echo Esta operacao substituira o conteudo da branch main
echo pelo estado atual da branch frontend.
echo O backend nao sera incluido nesta operacao.
echo.
choice /C SN /N /M "Continuar? [S/N]: "
if errorlevel 2 goto :cancelado

where git >nul 2>&1
if errorlevel 1 (
    echo ERRO: Git nao foi encontrado.
    goto :erro
)

echo [1/6] Baixando a branch frontend...
git clone --quiet --depth 1 --single-branch --branch frontend "%REPOSITORIO%" "%TEMP_REPO%"
if errorlevel 1 (
    echo ERRO: Nao foi possivel baixar a branch frontend.
    goto :erro
)

echo [2/6] Sincronizando somente o frontend local...
robocopy "%ORIGEM%" "%TEMP_REPO%\frontend" /MIR /R:2 /W:1 /XD node_modules dist .git /XF .env *.log >nul
set "ROBOCOPY_RESULT=%ERRORLEVEL%"
if %ROBOCOPY_RESULT% GEQ 8 (
    echo ERRO: Falha ao sincronizar a pasta frontend.
    goto :erro
)

cd /d "%TEMP_REPO%"
git add --all -- frontend
git commit -m "Atualiza frontend" >nul
if errorlevel 1 (
    echo Nenhuma alteracao nova na branch frontend.
)

echo [3/6] Atualizando referencias remotas...
git fetch origin main frontend
if errorlevel 1 goto :erro

echo [4/6] Promovendo frontend para main...
git push origin HEAD:main --force-with-lease
if errorlevel 1 (
    echo ERRO: Nao foi possivel atualizar a branch main.
    echo Nenhuma alteracao foi feita no backend local.
    goto :erro
)

echo [5/6] Conferindo a branch main...
git ls-remote --heads origin main

echo [6/6] Limpando arquivos temporarios...
cd /d "%ORIGEM%"
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"

echo.
echo ==========================================
echo   Frontend promovido para main com sucesso!
echo ==========================================
echo.
pause
exit /b 0

:cancelado
echo Operacao cancelada.
exit /b 0

:erro
cd /d "%ORIGEM%"
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"
echo.
echo A operacao nao foi concluida.
echo.
pause
exit /b 1
