@echo off
setlocal EnableExtensions

set "REPOSITORIO=https://github.com/BrenoOF/MedScan.git"
set "BRANCH=frontend"
set "ORIGEM=%~dp0."
set "TEMP_REPO=%TEMP%\medscan_publicar_frontend_%RANDOM%_%RANDOM%"

title MedScan - Publicar frontend final

echo.
echo ==========================================
echo   Publicar somente o frontend final
echo ==========================================
echo.
echo Serao publicados somente os arquivos finais do frontend.
echo.
echo Nao serao publicados:
echo - backend
echo - arquivos .bat locais
echo - .env e logs
echo - node_modules e dist
echo - backups
echo.

choice /C SN /N /M "Continuar e publicar na branch frontend? [S/N]: "
if errorlevel 2 (
    echo Operacao cancelada.
    exit /b 0
)

where git >nul 2>&1
if errorlevel 1 (
    echo ERRO: Git nao foi encontrado.
    goto :erro
)

echo.
echo [1/5] Baixando a branch frontend atual...
echo Esta etapa pode levar alguns minutos.
git clone --progress --depth 1 --single-branch --branch "%BRANCH%" "%REPOSITORIO%" "%TEMP_REPO%"
if errorlevel 1 (
    echo ERRO: Nao foi possivel baixar a branch %BRANCH%.
    goto :erro
)

set "DESTINO=%TEMP_REPO%\frontend"
if exist "%TEMP_REPO%\package.json" set "DESTINO=%TEMP_REPO%"

echo [2/5] Copiando somente o frontend final...
echo Arquivos locais excluidos: node_modules, dist, backups, .env, logs e .bat.
robocopy "%ORIGEM%" "%DESTINO%" /MIR /R:2 /W:1 ^
  /XD "%ORIGEM%\node_modules" "%ORIGEM%\dist" "%ORIGEM%\backups" "%ORIGEM%\.git" ^
  /XF .env *.log *.bat
set "ROBOCOPY_RESULT=%ERRORLEVEL%"
if %ROBOCOPY_RESULT% GEQ 8 (
    echo ERRO: Falha ao preparar os arquivos.
    goto :erro
)

cd /d "%TEMP_REPO%"

echo [3/5] Conferindo o conteudo que sera enviado...
git add -A
git diff --cached --name-status
echo.

git diff --cached --quiet
if not errorlevel 1 (
    echo Nenhuma alteracao final encontrada.
    goto :limpar
)

echo.
echo Alteracoes encontradas. O commit ainda nao foi criado.

choice /C SN /N /M "Confirmar este conteudo e criar o commit? [S/N]: "
if errorlevel 2 (
    echo Publicacao cancelada antes do commit.
    goto :limpar
)

echo [4/5] Criando o commit final...
git commit -m "Atualiza frontend final"
if errorlevel 1 (
    echo ERRO: Nao foi possivel criar o commit.
    goto :erro
)

choice /C SN /N /M "Enviar o commit para a branch frontend? [S/N]: "
if errorlevel 2 (
    echo Commit criado localmente, mas nao enviado.
    goto :limpar
)

echo [5/5] Enviando para a branch frontend...
git push origin "%BRANCH%"
if errorlevel 1 (
    echo ERRO: O envio nao foi concluido.
    goto :erro
)

echo.
echo ==========================================
echo   Frontend final publicado com sucesso!
echo ==========================================
echo.
goto :limpar

:erro
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"
echo.
echo A operacao nao foi concluida.
pause
exit /b 1

:limpar
cd /d "%ORIGEM%"
if exist "%TEMP_REPO%" rmdir /s /q "%TEMP_REPO%"
echo.
pause
exit /b 0
